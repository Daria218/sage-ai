const React = require("react");

/* Оболонка сторінки */
function ReviewsPage() {
  return (
    <section className="reviews-app">
      <h1>Усі відгуки</h1>
      <div id="reviews-root">
        <p>Завантаження відгуків...</p>
      </div>
      <noscript><p>Для цієї сторінки потрібен JavaScript.</p></noscript>
    </section>
  );
}

module.exports = ReviewsPage;