const babelRegister = require("@babel/register");
(babelRegister.default || babelRegister)({
  presets: [["@babel/preset-react", { runtime: "classic" }]]
});
const path = require("path");
const express = require("express");
const { renderPage } = require("./src/render");
const Home = require("./src/pages/Home");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));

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

function showPage(req, res, Page, title, props = {}, options = {}) {
  const layout = Object.assign({ title, active: req.path, theme: req.theme, user: req.user }, options.layout);
  res.status(options.status || 200).send(renderPage(Page, layout, props));
}


const SAMPLE_REVIEWS = [
  { id: 1, author: "Марія", rating: 5, text: "Заощадила купу часу" },
  { id: 2, author: "Андрій", rating: 5, text: "Все працює бездоганно" },
  { id: 3, author: "Анна", rating: 4, text: "Хороший ШІ-помічник" }
];

app.get("/", (req, res) => {
  showPage(req, res, Home, "Головна", { reviews: SAMPLE_REVIEWS, page: 1, pages: 1 },
    { layout: { bodyClass: "home", withAsk: true, active: "/" } });
});


app.use((req, res) => {
  res.status(404).send('Сторінку не знайдено. <a href="/">На головну</a>');
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Помилка сервера");
});

app.listen(PORT, () => console.log(`Сервер запущено: http://localhost:${PORT}`));