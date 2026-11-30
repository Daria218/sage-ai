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
    <div className="forecast">
      {props.days.map(day => <DayCard key={day.date} day={day} />)}
    </div>
  );
}

const SAMPLE = [
  { date: "2026-12-01", code: 3, max: 2, min: -1, rain: 0 },
  { date: "2026-12-02", code: 61, max: 4, min: 1, rain: 3.2 },
  { date: "2026-12-03", code: 71, max: -1, min: -4, rain: 1.5 }
];

class WeatherApp extends React.Component {
  render() {
    return (
      <section className="weather">
        <h1>Погода на кілька днів</h1>
        <ForecastList days={SAMPLE} />
      </section>
    );
  }
}

ReactDOM.createRoot(document.getElementById("root")).render(<WeatherApp />);