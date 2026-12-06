const React = require("react");

function Login({ values, error }) {
  const v = values || {};
  return (
    <section className="auth-card" aria-labelledby="h-a">
      <h2 id="h-a">Вхід</h2>
      <form action="/login" method="post">
        <input name="login" type="text" placeholder="Ім'я або емейл..." aria-label="Ім'я або емейл" required autoComplete="username" defaultValue={v.login || ""} />
        <input name="pass" type="password" placeholder="Пароль..." aria-label="Пароль" required autoComplete="current-password" />
        {error ? <p className="form-msg" data-type="error" role="alert">{error}</p> : null}
        <div className="actions">
          <a className="btn alt" href="/">Назад</a>
          <button className="btn" type="submit">Увійти</button>
        </div>
      </form>
      <p>Немає акаунта? <a href="/register">Зареєструватися</a></p>
    </section>
  );
}

module.exports = Login;