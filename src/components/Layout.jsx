const React = require("react");

const NAV = [
  ["/", "Головна"],
  ["/#features", "Можливості"],
  ["/#demo", "Демо"],
  ["/pricing.html", "Тарифи"],
  ["/weather.html", "Погода"],
  ["/#reviews", "Відгуки"],
  ["/reviews", "Усі відгуки"]
];

/* Спільна оболонка сторінки */
function Layout({ title, bodyClass, theme, user, active, withAsk, withMore, scripts, children }) {
  const classes = [bodyClass, theme === "dark" ? "night" : ""].filter(Boolean).join(" ");
  return (
    <html lang="uk">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{`${title} | Sage AI`}</title>
        <link rel="stylesheet" href="/style.css" />
      </head>
      <body className={classes || undefined}>
        <header id="top">
          <nav aria-label="Основна навігація">
            <a className="logo" href="/"><img src="/img/logo.svg" alt="Логотип Sage AI" />Sage AI</a>
            {NAV.map(([href, label]) => (
              <a key={href} href={href} aria-current={href === active ? "page" : undefined}>{label}</a>
            ))}
            {user ? (
              <>
                <span className="hello">{`Привіт, ${user.name}!`}</span>
                <a href="/cabinet" aria-current={active === "/cabinet" ? "page" : undefined}>Кабінет</a>
                <form className="inline-form" action="/logout" method="post">
                  <button className="btn alt small" type="submit">Вийти</button>
                </form>
              </>
            ) : (
              <>
                <a className="btn alt small" href="/login">Увійти</a>
                <a className="btn small" href="/register">Спробувати</a>
              </>
            )}
            <a className="theme-toggle" href={`/theme/${theme === "dark" ? "light" : "dark"}`}
               title="Змінити тему" aria-label="Змінити тему">{theme === "dark" ? "☀️" : "🌙"}</a>
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <span className="lang">UA / EN</span>
          <p>&copy; 2026 Sage AI. Навчальний проєкт.</p>
        </footer>
        <a className="up" href="#top" aria-label="Нагору">&uarr;</a>
        {withAsk ? (
          <>
            <script src="https://unpkg.com/react@18/umd/react.development.js" crossOrigin="anonymous"></script>
            <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossOrigin="anonymous"></script>
            <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
            <script type="text/babel" src="/js/ask.jsx"></script>
          </>
        ) : null}
                {withMore ? <script src="/js/more-reviews.js" defer></script> : null}
        {(scripts || []).map(s => (
          <script key={s.src} src={s.src} type={s.babel ? "text/babel" : undefined}
                  crossOrigin={s.cross ? "anonymous" : undefined}></script>
        ))}
      </body>
    </html>
  );
}

module.exports = Layout;
