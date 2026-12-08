const babelRegister = require("@babel/register");
(babelRegister.default || babelRegister)({
  presets: [["@babel/preset-react", { runtime: "classic" }]]
});
const path = require("path");
const express = require("express");
const { renderPage } = require("./src/render");
const Home = require("./src/pages/Home");
const cookieParser = require("cookie-parser");
const db = require("./db");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const Register = require("./src/pages/Register");
const Login = require("./src/pages/Login");
const Cabinet = require("./src/pages/Cabinet");
const ReviewsPage = require("./src/pages/ReviewsPage");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));
app.use(cookieParser());

/* Динамічна тема */
function nightByClock() {
  const hour = new Date().getHours();
  return hour >= 21 || hour < 7;
}
app.use((req, res, next) => {
  const saved = req.cookies.theme;
  req.theme = saved === "dark" || saved === "light" ? saved : (nightByClock() ? "dark" : "light");
  next();
});

/* Повернення на сторінку, з якої натиснули */
function backPath(req) {
  try {
    const url = new URL(req.get("Referer"));
    const target = url.pathname + url.search;
    return target.startsWith("/") && !target.startsWith("//") ? target : "/";
  } catch (e) {
    return "/";
  }
}
app.get("/theme/:mode", (req, res) => {
  const mode = req.params.mode;
  if (mode === "dark" || mode === "light") {
    res.cookie("theme", mode, { maxAge: 365 * 24 * 3600 * 1000, sameSite: "lax" });
  } else {
    res.clearCookie("theme");
  }
  res.redirect(backPath(req));
});

app.use(express.urlencoded({ extended: false }));
app.use(session({
  secret: process.env.SESSION_SECRET || "dev-secret-change-me",
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", maxAge: 7 * 24 * 3600 * 1000 }
}));
app.use((req, res, next) => {
  req.user = req.session.userId ? db.getUser(req.session.userId) || null : null;
  next();
});

/* REST API */
app.use("/api", require("./api"));

const ALIASES = {
  "/main.html": "/",
  "/login.html": "/login",
  "/register.html": "/register",
  "/cadinet.html": "/cabinet"
};
app.get(Object.keys(ALIASES), (req, res) => {
  const query = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
  res.redirect(ALIASES[req.path] + query);
});

/* Відображення сторінки */
function showPage(req, res, Page, title, props = {}, options = {}) {
  const layout = Object.assign({ title, active: req.path, theme: req.theme, user: req.user }, options.layout);
  res.status(options.status || 200).send(renderPage(Page, layout, props));
}

const PLANS = { free: "Free", plus: "Plus", business: "Business" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DUMMY_HASH = bcrypt.hashSync("dummy-password", 10);

function startSession(req, res, next, userId) {
  req.session.regenerate(err => {
    if (err) return next(err);
    req.session.userId = userId;
    req.session.save(err2 => (err2 ? next(err2) : res.redirect("/cabinet")));
  });
}

app.get("/register", (req, res) => {
  if (req.user) return res.redirect("/cabinet");
  showPage(req, res, Register, "Реєстрація", { plan: req.query.plan, values: {} });
});

app.post("/register", (req, res, next) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const pass = String(req.body.pass || "");
  const pass2 = String(req.body.pass2 || "");
  const plan = PLANS[req.body.plan] ? req.body.plan : "free";
  const fail = message => showPage(req, res, Register, "Реєстрація",
    { plan: req.body.plan, values: { name, email }, error: message }, { status: 400 });

  if (name.length < 2) return fail("Ім'я має містити щонайменше 2 символи.");
  if (!EMAIL_RE.test(email)) return fail("Вкажіть коректний емейл.");
  if (pass.length < 8) return fail("Пароль має містити щонайменше 8 символів.");
  if (pass !== pass2) return fail("Паролі не збігаються.");
  if (db.nameOrEmailTaken(name, email)) return fail("Користувач із таким іменем або емейлом уже існує.");

  const id = db.createUser(name, email, bcrypt.hashSync(pass, 10), plan); 
  startSession(req, res, next, id);
});

app.get("/login", (req, res) => {
  if (req.user) return res.redirect("/cabinet");
  showPage(req, res, Login, "Вхід", { values: {} });
});

app.post("/login", (req, res, next) => {
  const login = String(req.body.login || "").trim();
  const pass = String(req.body.pass || "");
  const user = login ? db.findByLogin(login) : null;
  const ok = bcrypt.compareSync(pass, user ? user.pass_hash : DUMMY_HASH);
  if (!user || !ok) {
    return showPage(req, res, Login, "Вхід",
      { values: { login }, error: "Неправильний логін або пароль." }, { status: 401 });
  }
  startSession(req, res, next, user.id);
});

app.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.redirect("/");
  });
});

function requireAuth(req, res, next) {
  if (!req.user) return res.redirect("/login");
  next();
}

/* Кабінет */
app.get("/cabinet", requireAuth, (req, res) => {
  showPage(req, res, Cabinet, "Кабінет",
    { user: req.user, reviews: db.reviewsOfUser(req.user.id), plans: PLANS });
});

app.post("/reviews", requireAuth, (req, res) => {
  const text = String(req.body.text || "").trim();
  const rating = parseInt(req.body.rating, 10);
  if (text.length < 5 || text.length > 300 || !(rating >= 1 && rating <= 5)) {
    return showHome(req, res,
      { reviewError: "Відгук має містити від 5 до 300 символів і оцінку від 1 до 5.", reviewText: text }, 400);
  }
  db.addReview(req.user, rating, text);
  res.redirect("/?page=1#reviews");
});

const PER_PAGE = 3;

/* Скрипти для сторінки з React Router */
const ROUTER_SCRIPTS = [
  { src: "https://unpkg.com/react@18/umd/react.development.js", cross: true },
  { src: "https://unpkg.com/react-dom@18/umd/react-dom.development.js", cross: true },
  { src: "https://unpkg.com/@remix-run/router@1.23.3/dist/router.umd.min.js", cross: true },
  { src: "https://unpkg.com/react-router@6.30.5/dist/umd/react-router.production.min.js", cross: true },
  { src: "https://unpkg.com/react-router-dom@6.30.5/dist/umd/react-router-dom.production.min.js", cross: true },
  { src: "https://unpkg.com/@babel/standalone/babel.min.js" },
  { src: "/js/reviews-app.jsx", babel: true }
];

/* Головна */
function showHome(req, res, extra = {}, status = 200) {
  const total = db.countReviews();
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(pages, Math.max(1, parseInt(req.query.page, 10) || 1));
  const reviews = db.listReviews(PER_PAGE, (page - 1) * PER_PAGE);
  showPage(req, res, Home, "Головна",
    Object.assign({ reviews, page, pages, user: req.user }, extra),
        { status, layout: { bodyClass: "home", withAsk: true, withMore: true, active: "/" } });
}

app.get("/", (req, res) => showHome(req, res));
app.get(["/reviews", "/reviews/*splat"], (req, res) => {
  showPage(req, res, ReviewsPage, "Усі відгуки", {},
    { layout: { active: "/reviews", scripts: ROUTER_SCRIPTS } });
});

app.use((req, res) => {
  res.status(404).send('Сторінку не знайдено. <a href="/">На головну</a>');
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Помилка сервера");
});

app.listen(PORT, () => console.log(`Сервер запущено: http://localhost:${PORT}`));
