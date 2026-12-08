const React = require("react");

/* Картки відгуків */
function ReviewCards({ items }) {
  return (
    <>
      {items.map(r => (
        <article className="card" key={r.id}>
          <h3>{r.author}</h3>
          <p className="stars" aria-label={`Оцінка ${r.rating} з 5`}>
            {"★".repeat(r.rating) + "☆".repeat(5 - r.rating)}
          </p>
          <p>{`«${r.text}»`}</p>
        </article>
      ))}
    </>
  );
}

module.exports = ReviewCards;