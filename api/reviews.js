const express = require("express");
const db = require("../db");

const router = express.Router();
const MAX_LIMIT = 20;

function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Потрібно увійти в акаунт." });
  next();
}

router.get("/", (req, res) => {
  const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(req.query.limit, 10) || 3));
  const total = db.countReviews();
  const pages = Math.max(1, Math.ceil(total / limit));
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const items = page > pages ? [] : db.listReviews(limit, (page - 1) * limit);
  res.json({ items, page, pages, total, hasMore: page < pages });
});

router.get("/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const review = Number.isInteger(id) ? db.getReview(id) : undefined;
  if (!review) return res.status(404).json({ error: "Відгук не знайдено." });
  res.json(review);
});

router.post("/", requireAuth, (req, res) => {
  const body = req.body || {};
  const text = String(body.text || "").trim();
  const rating = parseInt(body.rating, 10);
  if (text.length < 5 || text.length > 300) {
    return res.status(400).json({ error: "Текст відгуку має містити від 5 до 300 символів." });
  }
  if (!(rating >= 1 && rating <= 5)) {
    return res.status(400).json({ error: "Оцінка має бути від 1 до 5." });
  }
  const review = db.addReview(req.user, rating, text);
  res.status(201).location(`/api/reviews/${review.id}`).json(review);
});

router.delete("/:id", requireAuth, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const review = Number.isInteger(id) ? db.getReview(id) : undefined;
  if (!review) return res.status(404).json({ error: "Відгук не знайдено." });
  if (review.userId !== req.user.id) {
    return res.status(403).json({ error: "Можна видаляти лише власні відгуки." });
  }
  db.deleteReview(id);
  res.status(204).end();
});

module.exports = router;