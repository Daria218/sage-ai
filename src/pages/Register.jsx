const React = require("react");

const PLAN_NAMES = { free: "Free", plus: "Plus", business: "Business" };

function Register({ plan, values, error }) {
  const v = values || {};
  return (
    <section className="auth-card" aria-labelledby="h-a">
      <h2 id="h-a">Реєстрація</h2>
      <form action="/register" method="post">
        {PLAN_NAMES[plan] ? <p className="form-msg" data-type="success">{`Обраний тариф: ${PLAN_NAMES[plan]}`}</p> : null}
        <input type="hidden" name="plan" value={PLAN_NAMES[plan] ? plan : ""} />
        <input name="name" type="text" placeholder="Ім'я..." aria-label="Ім'я" required autoComplete="name" defaultValue={v.name || ""} />
        <input name="email" type="email" placeholder="Емейл..." aria-label="Емейл" required autoComplete="email" defaultValue={v.email || ""} />
        <input name="pass" type="password" placeholder="Пароль..." aria-label="Пароль" required autoComplete="new-password" />
        <input name="pass2" type="password" placeholder="Повторити пароль..." aria-label="Повторити пароль" required autoComplete="new-password" />
        {error ? <p className="form-msg" data-type="error" role="alert">{error}</p> : null}
        <div className="actions">
          <a className="btn alt" href="/">Назад</a>
          <button className="btn" type="submit">Зареєструватися</button>
        </div>
      </form>
    </section>
  );
}

module.exports = Register;