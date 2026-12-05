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

const PER_PAGE = 3;

/* Головна */
function showHome(req, res, extra = {}, status = 200) {
  const total = db.countReviews();
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(pages, Math.max(1, parseInt(req.query.page, 10) || 1));
  const reviews = db.listReviews(PER_PAGE, (page - 1) * PER_PAGE);
  showPage(req, res, Home, "Головна",
    Object.assign({ reviews, page, pages, user: req.user }, extra),
    { status, layout: { bodyClass: "home", withAsk: true, active: "/" } });
}

app.get("/", (req, res) => showHome(req, res));

app.use((req, res) => {
  res.status(404).send('Сторінку не знайдено. <a href="/">На головну</a>');
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Помилка сервера");
});

app.listen(PORT, () => console.log(`Сервер запущено: http://localhost:${PORT}`));
