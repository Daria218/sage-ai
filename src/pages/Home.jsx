const React = require("react");

const FEATURES = [
  ["text", "Тексти", "Писати і редагувати"],
  ["answers", "Відповіді", "На будь-які питання"],
  ["translate", "Переклад", "Понад 40 мов"],
  ["analysis", "Аналіз", "Документів і файлів"],
  ["ideas", "Ідеї", "Мозковий штурм"],
  ["code", "Код і таблиці", "Допомога з формулами"]
];

function Stars({ rating }) {
  return (
    <p className="stars" aria-label={`Оцінка ${rating} з 5`}>
      {"★".repeat(rating) + "☆".repeat(5 - rating)}
    </p>
  );
}

function ReviewForm({ error, text }) {
  return (
    <form className="review-form" action="/reviews" method="post">
      <label htmlFor="rating">Оцінка</label>
      <select id="rating" name="rating" defaultValue="5">
        {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n}</option>)}
      </select>
      <label htmlFor="text">Ваш відгук</label>
      <textarea id="text" name="text" rows={3} maxLength={300} required defaultValue={text || ""} />
      {error ? <p className="form-msg" data-type="error" role="alert">{error}</p> : null}
      <button className="btn" type="submit">Надіслати відгук</button>
    </form>
  );
}

function Home({ reviews, page, pages, user, reviewError, reviewText }) {
  return (
    <>
      <section className="hero" aria-labelledby="h-hero">
        <div>
          <h1 id="h-hero">Один помічник <span className="accent">для всіх ваших задач</span></h1>
          <p>Тексти, пошук, переклад, аналіз документів і ідеї в одному місці.</p>
          <a className="btn" href="/register">Спробувати безкоштовно</a>
          <a className="btn alt" href="#demo">Дивитись демо</a>
        </div>
        <div className="map">
          <img src="/img/hero.svg" width="220" height="330" alt="Приклад чату з Sage AI" useMap="#heromap" />
          <map name="heromap">
            <area shape="rect" coords="22,268,198,306" href="/register" alt="Почати чат" />
            <area shape="rect" coords="16,108,120,212" href="/pricing.html" alt="Дивитись тарифи" />
          </map>
        </div>
      </section>

      <section id="features" aria-labelledby="h-feat">
        <h2 id="h-feat">Можливості</h2>
        <div className="grid features">
          {FEATURES.map(([icon, title, text]) => (
            <article className="card" key={icon}>
              <h3><img src={`/img/icon-${icon}.svg`} alt="" />{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="demo" className="demo" aria-labelledby="h-demo">
        <h2 id="h-demo">Запитай <strong>Sage</strong></h2>
        <div id="ask-root"></div>
      </section>

      <section id="reviews" className="reviews" aria-labelledby="h-rev">
        <h2 id="h-rev">Відгуки</h2>
        <div className="grid">
          {reviews.map(r => (
            <article className="card" key={r.id}>
              <h3>{r.author}</h3>
              <Stars rating={r.rating} />
              <p>{`«${r.text}»`}</p>
            </article>
          ))}
        </div>
                <nav className="pager" aria-label="Сторінки відгуків" data-page={page} data-pages={pages}>
          {page > 1 ? <a className="btn alt small" href={`/?page=${page - 1}#reviews`}>← Назад</a> : null}
          <span>{`Сторінка ${page} з ${pages}`}</span>
          {page < pages ? <a className="btn alt small" href={`/?page=${page + 1}#reviews`}>Далі →</a> : null}
        </nav>
        {user
          ? <ReviewForm error={reviewError} text={reviewText} />
          : <p className="review-hint"><a href="/login">Увійдіть</a>, щоб залишити відгук.</p>}
      </section>

      <section id="faq" aria-labelledby="h-faq">
        <h2 id="h-faq">FAQ</h2>
        <details><summary>Чи конфіденційні мої дані?</summary><p>Ми не передаємо дані третім особам.</p></details>
        <details><summary>Це безкоштовно?</summary><p>Так, тариф Free безкоштовний.</p></details>
        <details><summary>Які мови підтримуються?</summary><p>Українська, англійська та понад 40 інших.</p></details>
      </section>

      <section className="cta" aria-label="Заклик до дії">
        <a className="btn" href="/register">Почни працювати з Sage AI</a>
      </section>
    </>
  );
}

module.exports = Home;
