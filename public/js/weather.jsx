function describeWeather(code) {
  if (code === 0) return { icon: "☀️", text: "Ясно" };
  if (code <= 2) return { icon: "🌤️", text: "Мінлива хмарність" };
  if (code === 3) return { icon: "☁️", text: "Хмарно" };
  if (code === 45 || code === 48) return { icon: "🌫️", text: "Туман" };
  if (code >= 51 && code <= 57) return { icon: "🌦️", text: "Мряка" };
  if (code >= 61 && code <= 67) return { icon: "🌧️", text: "Дощ" };
  if (code >= 71 && code <= 77) return { icon: "❄️", text: "Сніг" };
  if (code >= 80 && code <= 82) return { icon: "🌧️", text: "Злива" };
  if (code === 85 || code === 86) return { icon: "🌨️", text: "Снігопад" };
  if (code >= 95) return { icon: "⛈️", text: "Гроза" };
  return { icon: "🌡️", text: "Невідомо" };
}

function DayCard(props) {
  const info = describeWeather(props.day.code);
  const date = new Date(props.day.date + "T12:00:00").toLocaleDateString("uk-UA", {
    weekday: "short", day: "numeric", month: "short"
  });
  return (
    <article className="day-card">
      <h3>{date}</h3>
      <p className="day-icon" aria-hidden="true">{info.icon}</p>
      <p>{info.text}</p>
      <p className="day-temp">{props.day.max}° / {props.day.min}°</p>
      <p className="day-extra">Опади: {props.day.rain} мм</p>
    </article>
  );
}

function ForecastList(props) {
  return (
    <div className="forecast" onScroll={props.onScroll} tabIndex={0} role="region" aria-label="Прогноз погоди">
      {props.days.map(day => <DayCard key={day.date} day={day} />)}
    </div>
  );
}

const KYIV = { name: "Київ", lat: 50.4501, lon: 30.5234 };
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

async function fetchJson(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`Сервер відповів помилкою (статус ${res.status}).`);
    return await res.json();
  } catch (err) {
    if (err.name === "AbortError") throw new Error("Сервер не відповів вчасно (таймаут).");
    if (err instanceof TypeError) throw new Error("Немає з'єднання з інтернетом або сервер недоступний.");
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function toDays(data) {
  if (!data || !data.daily) throw new Error("Сервер повернув некоректні дані.");
  const d = data.daily;
  return d.time.map((date, i) => ({
    date: date,
    code: d.weather_code[i],
    max: Math.round(d.temperature_2m_max[i]),
    min: Math.round(d.temperature_2m_min[i]),
    rain: d.precipitation_sum[i]
  }));
}

function Loader() {
  return (
    <div className="loader-box" role="status">
      <div className="loader" aria-hidden="true"></div>
      <p>Завантаження прогнозу...</p>
    </div>
  );
}

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";

class WeatherApp extends React.Component {
  constructor(props) {
    super(props);
    this.state = { query: "Київ", place: KYIV, days: [], visible: 7, isLoading: false, error: "" };
    this.onChange = this.onChange.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
    this.locate = this.locate.bind(this);
    this.onScroll = this.onScroll.bind(this);
  }
  componentDidMount() {
    this.loadForecast(KYIV);
  }
  onChange(e) {
    this.setState({ query: e.target.value });
  }
  onSubmit(e) {
    e.preventDefault();
    this.search();
  }
  async loadForecast(place) {
    this.setState({ isLoading: true, error: "", place: place, visible: 7 });
    try {
      const url = `${FORECAST_URL}?latitude=${place.lat}&longitude=${place.lon}`
        + "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum"
        + "&timezone=auto&forecast_days=16";
      const data = await fetchJson(url);
      this.setState({ days: toDays(data) });
    } catch (err) {
      this.setState({ days: [], error: err.message });
    } finally {
      this.setState({ isLoading: false });
    }
  }
  /* Пошук міста за назвою, а потім запит прогнозу */
  async search() {
    if (this.state.isLoading) return; 
    const name = this.state.query.trim();
    if (name.length < 2) {
      this.setState({ error: "Введіть назву міста (від 2 символів)." });
      return;
    }
    this.setState({ isLoading: true, error: "" });
    try {
      const geo = await fetchJson(
        `${GEO_URL}?name=${encodeURIComponent(name)}&count=1&language=uk&format=json`
      );
      if (!geo.results || geo.results.length === 0) {
        throw new Error(`Місто «${name}» не знайдено.`);
      }
      const r = geo.results[0];
      await this.loadForecast({ name: r.name, lat: r.latitude, lon: r.longitude });
    } catch (err) {
      this.setState({ days: [], error: err.message, isLoading: false });
    }
  }
  /* Geolocation API */
  locate() {
    if (this.state.isLoading) return;
    if (!navigator.geolocation) {
      this.setState({ error: "Ваш браузер не підтримує геолокацію." });
      return;
    }
    this.setState({ isLoading: true, error: "" });
    navigator.geolocation.getCurrentPosition(
      pos => this.loadForecast({
        name: "Ваше місцезнаходження",
        lat: pos.coords.latitude,
        lon: pos.coords.longitude
      }),
      err => this.setState({
        isLoading: false,
        error: err.code === 1 ? "Доступ до геолокації заборонено." : "Не вдалося визначити місцезнаходження."
      }),
      { timeout: 8000 }
    );
  }
  /* Підвантаження наступних днів */
  onScroll(e) {
    const el = e.currentTarget;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 40;
    if (atEnd && this.state.visible < this.state.days.length) {
      this.setState(s => ({ visible: Math.min(s.visible + 3, s.days.length) }));
    }
  }
  render() {
    const { query, place, days, visible, isLoading, error } = this.state;
    return (
      <section className="weather">
        <h1>Погода на кілька днів</h1>
        <form className="weather-form" onSubmit={this.onSubmit}>
          <input type="text" value={query} onChange={this.onChange}
                 disabled={isLoading} aria-label="Місто" placeholder="Місто..." />
          <button className="btn" type="submit" disabled={isLoading}>Показати</button>
          <button className="btn alt" type="button" onClick={this.locate} disabled={isLoading}>Моя геолокація</button>
        </form>
        {isLoading ? <Loader /> : null}
        {error ? <p className="form-msg" data-type="error" role="alert">{error}</p> : null}
        {!isLoading && days.length > 0 ? <h2>{place.name}</h2> : null}
        {!isLoading ? <ForecastList days={days.slice(0, visible)} onScroll={this.onScroll} /> : null}
      </section>
    );
  }
}

ReactDOM.createRoot(document.getElementById("root")).render(<WeatherApp />);