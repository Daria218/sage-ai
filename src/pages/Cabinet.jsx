const React = require("react");

function Cabinet({ user, reviews, plans }) {
  return (
    <div className="cabinet cadinet">
      <section className="auth-card" aria-labelledby="h-cab">
        <h1 id="h-cab">Особистий кабінет</h1>
        <p><strong>{user.name}</strong></p>
        <p>{user.email}</p>
        <p>{`Тариф: ${plans[user.plan] || user.plan}`}</p>
        <p>{`З нами з ${String(user.created_at).slice(0, 10)}`}</p>
        <form action="/logout" method="post">
          <button className="btn" type="submit">Вийти</button>
        </form>
      </section>
      <aside className="panel" aria-labelledby="h-req">
        <h2 id="h-req">Мої відгуки</h2>
        {reviews.length > 0 ? (
          <ul>
            {reviews.map(r => <li key={r.id}>{`${"★".repeat(r.rating)} «${r.text}»`}</li>)}
          </ul>
        ) : <p>Ви ще не залишали відгуків.</p>}
        <p><a href="/#reviews">Залишити відгук</a></p>
      </aside>
    </div>
  );
}

module.exports = Cabinet;