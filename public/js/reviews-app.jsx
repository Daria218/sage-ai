const { BrowserRouter, Routes, Route, Link, NavLink, Navigate, useNavigate, useParams } = ReactRouterDOM;
const { useState, useEffect } = React;

async function api(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
    if (res.status === 204) return null;
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const error = new Error((data && data.error) || `Сервер відповів помилкою (статус ${res.status}).`);
      error.status = res.status;
      throw error;
    }
    return data;
  } catch (err) {
    if (err.name === "AbortError") throw new Error("Сервер не відповів вчасно (таймаут).");
    if (err instanceof TypeError) throw new Error("Немає з'єднання із сервером.");
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function Loader() {
  return (
    <div className="loader-box" role="status">
      <div className="loader" aria-hidden="true"></div>
      <p>Завантаження...</p>
    </div>
  );
}

function ErrorMessage({ text }) {
  return text ? <p className="form-msg" data-type="error" role="alert">{text}</p> : null;
}

function Stars({ rating }) {
  return (
    <p className="stars" aria-label={`Оцінка ${rating} з 5`}>
      {"★".repeat(rating) + "☆".repeat(5 - rating)}
    </p>
  );
}

function Stats() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    api("/api/stats").then(setStats).catch(() => setStats(null));
  }, []);
  if (!stats) return null;
  return (
    <p className="stats-line">
      {`Відгуків: ${stats.reviews} · середня оцінка: ${stats.averageRating} · користувачів: ${stats.users}`}
    </p>
  );
}

function ReviewCard({ review }) {
  return (
    <article className="card">
      <h3>{review.author}</h3>
      <Stars rating={review.rating} />
      <p>{`«${review.text}»`}</p>
      <Link to={`/${review.id}`}>Відкрити</Link>
    </article>
  );
}

function ReviewsList() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadNext() {
    if (isLoading) return; 
    setIsLoading(true);
    setError("");
    try {
      const data = await api(`/api/reviews?page=${page + 1}&limit=3`);
      setItems(prev => prev.concat(data.items));
      setPage(data.page);
      setHasMore(data.hasMore);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => { loadNext(); }, []);

  return (
    <div>
      <div className="grid">
        {items.map(review => <ReviewCard key={review.id} review={review} />)}
      </div>
      {isLoading ? <Loader /> : null}
      <ErrorMessage text={error} />
      <p className="load-more">
        {hasMore && !isLoading
          ? <button className="btn alt" type="button" onClick={loadNext}>Показати ще</button>
          : null}
        {!hasMore ? "Показано всі відгуки" : null}
      </p>
    </div>
  );
}

function ReviewDetail({ me }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [review, setReview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setIsLoading(true);
    setError("");
    api(`/api/reviews/${id}`)
      .then(setReview)
      .catch(err => { setReview(null); setError(err.message); })
      .finally(() => setIsLoading(false));
  }, [id]);

  async function remove() {
    if (isLoading) return;
    setIsLoading(true);
    try {
      await api(`/api/reviews/${id}`, { method: "DELETE" });
      navigate("/"); 
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  }

  if (isLoading) return <Loader />;
  return (
    <div className="detail">
      <ErrorMessage text={error} />
      {review ? (
        <article className="card">
          <h3>{review.author}</h3>
          <Stars rating={review.rating} />
          <p>{`«${review.text}»`}</p>
          <p className="muted">{review.createdAt}</p>
          {me && me.id === review.userId
            ? <button className="btn alt" type="button" onClick={remove}>Видалити відгук</button>
            : null}
        </article>
      ) : null}
      <p><Link to="/">← До списку</Link></p>
    </div>
  );
}

function NewReview({ me }) {
  const navigate = useNavigate();
  const [rating, setRating] = useState("5");
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    setError("");
    try {
      const created = await api("/api/reviews", {
        method: "POST",
        body: JSON.stringify({ rating: Number(rating), text: text })
      });
      navigate(`/${created.id}`); 
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  }

  if (me === undefined) return <Loader />;
  if (me === null) {
    return <p className="review-hint"><a href="/login">Увійдіть</a>, щоб додати відгук.</p>;
  }
  return (
    <form className="review-form" onSubmit={submit}>
      <label htmlFor="rating">Оцінка</label>
      <select id="rating" value={rating} onChange={e => setRating(e.target.value)} disabled={isLoading}>
        {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n}</option>)}
      </select>
      <label htmlFor="text">Ваш відгук</label>
      <textarea id="text" rows={3} maxLength={300} value={text} disabled={isLoading}
                onChange={e => setText(e.target.value)} />
      <ErrorMessage text={error} />
      <button className="btn" type="submit" disabled={isLoading}>
        {isLoading ? "Надсилання..." : "Надіслати відгук"}
      </button>
    </form>
  );
}

function NotFound() {
  return <p className="review-hint">Такої сторінки немає. <Link to="/">До списку відгуків</Link></p>;
}

function App() {
  const [me, setMe] = useState(undefined); 
  useEffect(() => {
    api("/api/me").then(setMe).catch(() => setMe(null));
  }, []);

  return (
    <BrowserRouter basename="/reviews">
      <nav className="subnav" aria-label="Розділи відгуків">
        <NavLink to="/" end>Усі відгуки</NavLink>
        <NavLink to="/new">Додати відгук</NavLink>
      </nav>
      <Stats />
      <Routes>
        <Route path="/" element={<ReviewsList />} />
        <Route path="/new" element={<NewReview me={me} />} />
        <Route path="/old" element={<Navigate to="/" replace />} />
        <Route path="/:id" element={<ReviewDetail me={me} />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById("reviews-root")).render(<App />);