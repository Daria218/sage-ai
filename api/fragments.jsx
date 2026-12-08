const React = require("react");
const express = require("express");
const { renderToStaticMarkup } = require("react-dom/server");
const db = require("../db");
const ReviewCards = require("../src/components/ReviewCards");

const router = express.Router();
const PER_PAGE = 3;

router.get("/reviews", (req, res) => {
  const total = db.countReviews();
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const items = page > pages ? [] : db.listReviews(PER_PAGE, (page - 1) * PER_PAGE);
  res.set("X-Total-Pages", String(pages));
  res.type("html").send(renderToStaticMarkup(<ReviewCards items={items} />));
});

module.exports = router;