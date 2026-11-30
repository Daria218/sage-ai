const SUMMARY_URL = "https://uk.wikipedia.org/api/rest_v1/page/summary/";

async function fetchJson(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      const error = new Error(`Сервер відповів помилкою (статус ${res.status}).`);
      error.status = res.status;
      throw error;
    }
    return await res.json();
  } catch (err) {
    if (err.name === "AbortError") throw new Error("Сервер не відповів вчасно (таймаут).");
    if (err instanceof TypeError) throw new Error("Немає з'єднання з інтернетом або сервер недоступний.");
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/* Короткий опис статті Вікіпедії за її назвою */
async function getSummary(title) {
  const data = await fetchJson(SUMMARY_URL + encodeURIComponent(title.replace(/ /g, "_")));
  if (!data.extract) throw new Error("Для цієї теми немає короткого опису.");
  return {
    title: data.title,
    description: data.description || "",
    text: data.extract,
    image: data.thumbnail ? data.thumbnail.source : null,
    url: data.content_urls ? data.content_urls.desktop.page : null
  };
}

const SEARCH_URL = "https://uk.wikipedia.org/w/api.php";

/* Пошук статей за запитом */
async function findTopics(query) {
  const url = `${SEARCH_URL}?action=query&list=search&srsearch=${encodeURIComponent(query)}`
    + "&srlimit=5&format=json&origin=*";
  const data = await fetchJson(url);
  if (!data.query || !data.query.search) throw new Error("Сервер повернув некоректні дані.");
  return data.query.search.map(item => item.title);
}

function Loader() {
  return (
    <div className="loader-box" role="status">
      <div className="loader" aria-hidden="true"></div>
      <p>Sage шукає відповідь...</p>
    </div>
  );
}

function AnswerCard(props) {
  const a = props.answer;
  return (
    <article className="result answer">
      {a.image
        ? <img className="thumb" src={a.image} alt={a.title} />
        : <div className="ph" aria-hidden="true">Фото</div>}
      <div>
        <h3>{a.title}</h3>
        {a.description ? <p className="answer-desc">{a.description}</p> : null}
        <p>{a.text}</p>
        {a.url ? <a href={a.url} target="_blank" rel="noopener noreferrer">Читати у Вікіпедії</a> : null}
      </div>
    </article>
  );
}

/* Список схожих тем */
function RelatedTopics(props) {
  return (
    <div className="related">
      <p>Схожі теми:</p>
      <ul>
        {props.topics.map(topic => (
          <li key={topic}>
            <button type="button" className="chip" disabled={props.disabled}
                    onClick={() => props.onPick(topic)}>{topic}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

class AskWidget extends React.Component {
  constructor(props) {
    super(props);
    this.state = { query: "", answer: null, related: [], isLoading: false, error: "" };
    this.onChange = this.onChange.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
    this.pickTopic = this.pickTopic.bind(this);
  }
  onChange(e) {
    this.setState({ query: e.target.value });
  }
  onSubmit(e) {
    e.preventDefault();
    this.ask();
  }
  /* Показує статтю за назвою; список схожих тем */
  async show(title, related) {
    this.setState({ isLoading: true, error: "" });
    try {
      const answer = await getSummary(title);
      this.setState({ answer: answer, related: related, query: title });
    } catch (err) {
      this.setState({
        answer: null,
        related: [],
        error: err.status === 404 ? `Статтю «${title}» не знайдено.` : err.message
      });
    } finally {
      this.setState({ isLoading: false });
    }
  }
  /* Спочатку шукаємо статті за запитом, потім показуємо найкращу */
  async ask() {
    if (this.state.isLoading) return;
    const topic = this.state.query.trim();
    if (topic.length < 2) {
      this.setState({ error: "Введіть тему (від 2 символів)." });
      return;
    }
    this.setState({ isLoading: true, error: "" });
    try {
      const titles = await findTopics(topic);
      if (titles.length === 0) throw new Error(`За запитом «${topic}» нічого не знайдено.`);
      await this.show(titles[0], titles.slice(1));
    } catch (err) {
      this.setState({ answer: null, related: [], error: err.message, isLoading: false });
    }
  }

  pickTopic(title) {
    if (this.state.isLoading) return;
    const previous = this.state.answer ? [this.state.answer.title] : [];
    const rest = this.state.related.filter(t => t !== title);
    this.show(title, previous.concat(rest));
  }
  render() {
    const { query, answer, related, isLoading, error } = this.state;
    return (
      <div className="ask-widget">
        <form className="ask" onSubmit={this.onSubmit}>
          <input type="search" value={query} onChange={this.onChange} disabled={isLoading}
                 placeholder="Введи тему, наприклад «фотосинтез»..." aria-label="Тема запиту" />
          <button className="btn" type="submit" disabled={isLoading}>Запитати</button>
        </form>
        {isLoading ? <Loader /> : null}
        {error ? <p className="form-msg" data-type="error" role="alert">{error}</p> : null}
        {!isLoading && answer ? <AnswerCard answer={answer} /> : null}
        {!isLoading && related.length > 0
          ? <RelatedTopics topics={related} disabled={isLoading} onPick={this.pickTopic} />
          : null}
      </div>
    );
  }
}

ReactDOM.createRoot(document.getElementById("ask-root")).render(<AskWidget />);