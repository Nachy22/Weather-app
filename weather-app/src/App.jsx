import { useState } from "react";
import Chart from "./Chart";
import "./App.css";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");

  const fetchWeather = async () => {
    setError("");
    setWeather(null);
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${import.meta.env.VITE_OPENWEATHER_API_KEY}&units=metric`
      );
      const data = await res.json();
      if (data.cod !== "200") {
        setError(data.message || "City not found.");
        return;
      }
      setWeather(data);
    } catch (err) {
      setError("Failed to fetch weather.");
    }
  };

  const dailyData = weather
    ? weather.list.map((item) => ({
        date: item.dt_txt.split(" ")[0],
        temp: item.main.temp,
      }))
    : [];

  // Group data by date and collect temps, precipitation probability and conditions
  const grouped = {};
  if (weather) {
    weather.list.forEach((item) => {
      const date = item.dt_txt.split(" ")[0];
      if (!grouped[date]) grouped[date] = { temps: [], pops: [], hasRain: false };
      grouped[date].temps.push(item.main.temp);
      if (typeof item.pop === "number") grouped[date].pops.push(item.pop);
      const mainCond = (item.weather && item.weather[0] && item.weather[0].main) || "";
      if (mainCond.toLowerCase().includes("rain") || item.rain) grouped[date].hasRain = true;
      // also consider pop >= 0.6 as rain
      if (typeof item.pop === "number" && item.pop >= 0.6) grouped[date].hasRain = true;
    });
  }

  const insights = Object.entries(grouped).map(([date, info]) => {
    const min = Math.min(...info.temps);
    const max = Math.max(...info.temps);
    const avg = info.temps.reduce((a, b) => a + b, 0) / info.temps.length;
    const popMax = info.pops.length > 0 ? Math.max(...info.pops) : 0;
    return { date, min, max, avg, range: max - min, hasRain: info.hasRain, popMax };
  });

  // ensure insights are chronological
  insights.sort((a, b) => new Date(a.date) - new Date(b.date));

  // Best day to go out: choose day with lowest temperature (min)
  const bestDay = insights.length > 0 ? insights.reduce((best, current) => (current.min < best.min ? current : best)) : null;

  // Earliest day with rain (uses pop >= 0.6 or detected rain)
  const rainDay = insights.length > 0 ? insights.find((i) => i.hasRain || i.popMax >= 0.6) : null;

  // Very hot day: day with max temp >= 34°C (choose highest max)
  const hotCandidates = insights.filter((i) => i.max >= 34);
  const hotDay = hotCandidates.length > 0 ? hotCandidates.reduce((a, b) => (a.max > b.max ? a : b)) : null;

  const formatWeekday = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleDateString(undefined, { weekday: "long" });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="page">
      <div className="container">

        <div className="app-header">
          <span className="app-icon">🌤</span>
          <h1 className="app-title">Weather Trend Planner</h1>
          <p className="app-subtitle">Find the best day to go outside</p>
        </div>

        <div className="search-section">
          <label className="search-label">Enter city:</label>
          <input
            className="search-input"
            type="text"
            placeholder="e.g. Lusaka"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchWeather()}
          />
          <button className="search-btn" onClick={fetchWeather}>Search</button>
        </div>

        {error && <div className="error-box">{error}</div>}

        {weather && (
          <>
            <div className="weather-card">
              <h2 className="city-name">{weather.city.name}</h2>
              <div className="weather-row">
                <span className="temp-big">{weather.list[0].main.temp}°C</span>
                <span className="condition">{weather.list[0].weather[0].description}</span>
              </div>
            </div>

            <div className="chart-section">
              <h3 className="section-title">Temperature Trend</h3>
              <div className="chart-wrapper">
                <Chart data={dailyData} />
              </div>
            </div>

            {(bestDay || rainDay || hotDay) && (
              <div className="insight-section">
                <span className="insight-label">💡 Insights</span>
                {bestDay && (
                  <p className="insight-text">
                    Best day to go out: <strong>{formatWeekday(bestDay.date)}</strong> ({Math.round(bestDay.avg)}°C)
                  </p>
                )}
                {rainDay && (
                  <p className="insight-text">
                    Rain expected on <strong>{formatWeekday(rainDay.date)}</strong>
                  </p>
                )}
                {hotDay && (
                  <p className="insight-text">
                    Very hot day expected on <strong>{formatWeekday(hotDay.date)}</strong> ({Math.round(hotDay.max)}°C)
                  </p>
                )}
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}

export default App;