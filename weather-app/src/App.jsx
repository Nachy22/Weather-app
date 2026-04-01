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
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=1095b81f4da04f554375886e24240111&units=metric`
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

  const bestDay =
    dailyData.length > 0
      ? dailyData.reduce((best, current) =>
          current.temp < best.temp ? current : best
        )
      : null;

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

            {bestDay && (
              <div className="insight-section">
                <span className="insight-label">💡 Insight</span>
                <p className="insight-text">
                  Best day to go out: <strong>{bestDay.date}</strong> ({bestDay.temp}°C)
                </p>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}

export default App;