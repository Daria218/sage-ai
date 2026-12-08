const express = require("express");
const db = require("../db");

const router = express.Router();

router.get("/stats", (req, res) => {
  res.json(db.stats());
});

router.get("/stats.xml", (req, res) => {
  const s = db.stats();
  res.type("application/xml").send(
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<stats><users>${s.users}</users><reviews>${s.reviews}</reviews>` +
    `<averageRating>${s.averageRating}</averageRating></stats>`
  );
});

router.get("/health", (req, res) => {
  res.type("text/plain").send(`OK ${new Date().toISOString()}`);
});

module.exports = router;