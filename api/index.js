const express = require("express");

const router = express.Router();

router.use(express.json({ limit: "10kb" }));
router.get("/me", (req, res) => {
  res.set("Cache-Control", "no-store");
  if (!req.user) return res.status(401).json({ error: "Потрібно увійти в акаунт." });
  const { id, name, email, plan } = req.user;
  res.json({ id, name, email, plan });
});

router.use("/reviews", require("./reviews"));
router.use("/", require("./stats"));
router.use("/fragments", require("./fragments"));
router.use((req, res) => {
  res.status(404).json({ error: "Невідомий ендпоїнт API." });
});

/* Помилки API */
router.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status === 400 ? "Некоректний JSON у запиті." : "Помилка сервера." });
});

module.exports = router;