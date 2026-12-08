const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

fs.mkdirSync(path.join(__dirname, "data"), { recursive: true });
const db = new Database(path.join(__dirname, "data", "sage.db"));
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  pass_hash TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  author TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`);

/* Початкові відгуки */
if (db.prepare("SELECT COUNT(*) AS n FROM reviews").get().n === 0) {
  const seed = db.prepare("INSERT INTO reviews (author, rating, text) VALUES (?, ?, ?)");
  [
    ["Марія", 5, "Заощадила купу часу"],
    ["Андрій", 5, "Все працює бездоганно"],
    ["Анна", 4, "Хороший ШІ-помічник"],
    ["Олег", 4, "Зручно шукати відповіді на питання"],
    ["Софія", 5, "Допомогла з есе та перекладом"],
    ["Іван", 3, "Добре, але хочеться більше можливостей"],
    ["Наталя", 5, "Дуже проста у користуванні"]
  ].forEach(r => seed.run(...r));
}

module.exports = {
  createUser(name, email, passHash, plan) {
    const info = db
      .prepare("INSERT INTO users (name, email, pass_hash, plan) VALUES (?, ?, ?, ?)")
      .run(name, email, passHash, plan);
    return info.lastInsertRowid;
  },
  getUser(id) {
    return db.prepare("SELECT id, name, email, plan, created_at FROM users WHERE id = ?").get(id);
  },
  findByLogin(login) {
    return db.prepare("SELECT * FROM users WHERE email = ? OR name = ?").get(login.toLowerCase(), login);
  },
  nameOrEmailTaken(name, email) {
    return !!db.prepare("SELECT 1 FROM users WHERE name = ? OR email = ?").get(name, email);
  },
  countReviews() {
    return db.prepare("SELECT COUNT(*) AS n FROM reviews").get().n;
  },
  listReviews(limit, offset) {
    return db
      .prepare(`SELECT id, user_id AS userId, author, rating, text, created_at AS createdAt
                FROM reviews ORDER BY id DESC LIMIT ? OFFSET ?`)
      .all(limit, offset);
  },
  getReview(id) {
    return db
      .prepare(`SELECT id, user_id AS userId, author, rating, text, created_at AS createdAt
                FROM reviews WHERE id = ?`)
      .get(id);
  },
  /* Додає відгук і повертає його */
  addReview(user, rating, text) {
    const info = db
      .prepare("INSERT INTO reviews (user_id, author, rating, text) VALUES (?, ?, ?, ?)")
      .run(user.id, user.name, rating, text);
    return this.getReview(info.lastInsertRowid);
  },
  deleteReview(id) {
    return db.prepare("DELETE FROM reviews WHERE id = ?").run(id).changes;
  },
  stats() {
    const users = db.prepare("SELECT COUNT(*) AS n FROM users").get().n;
    const r = db.prepare("SELECT COUNT(*) AS n, AVG(rating) AS avg FROM reviews").get();
    return { users, reviews: r.n, averageRating: r.avg ? Math.round(r.avg * 10) / 10 : 0 };
  },
  reviewsOfUser(userId) {
    return db
      .prepare("SELECT id, rating, text, created_at FROM reviews WHERE user_id = ? ORDER BY id DESC")
      .all(userId);
  }
};