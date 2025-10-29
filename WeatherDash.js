import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

function WeatherDashboard() {
  const mockWeather = {
    'New York': { temperature: '22°C', humidity: '56%', wind: '15 km/h' },
    'Los Angeles': { temperature: '27°C', humidity: '45%', wind: '10 km/h' },
    'London': { temperature: '15°C', humidity: '70%', wind: '20 km/h' },
  };

  const [query, setQuery] = useState('');
  const [weather, setWeather] = useState(null);
  const [history, setHistory] = useState([]);

  const findCity = (name) => {
    const key = Object.keys(mockWeather).find(
      k => k.toLowerCase() === name.trim().toLowerCase()
    );
    return key ? { name: key, data: mockWeather[key] } : null;
  };

  const handleSearch = () => {
    if (!query.trim()) return;
    const result = findCity(query);
    if (result) {
      setWeather({ city: result.name, ...result.data });
      setHistory(prev => prev.includes(result.name) ? prev : [...prev, result.name]);
    } else {
      setWeather({ city: query.trim(), notFound: true });
    }
  };

  const usePrevious = (city) => {
    setQuery(city);
    const result = findCity(city);
    setWeather(result ? { city: result.name, ...result.data } : { city, notFound: true });
  };

  return (
    <div style={{ fontFamily: 'sans-serif', maxWidth: 420, margin: '20px auto' }}>
      <h3>Weather Dashboard</h3>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Enter city (e.g. London)"
          style={{ flex: 1, padding: 8 }}
        />
        <button onClick={handleSearch} style={{ padding: '8px 12px' }}>Search</button>
      </div>

      <div style={{ marginTop: 16 }}>
        {weather ? (
          weather.notFound ? (
            <div>City "{weather.city}" not found.</div>
          ) : (
            <div>
              <strong>{weather.city}</strong>
              <div>Temperature: {weather.temperature}</div>
              <div>Humidity: {weather.humidity}</div>
              <div>Wind: {weather.wind}</div>
            </div>
          )
        ) : (
          <div>Search for a city to see weather.</div>
        )}
      </div>

      {history.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <div style={{ marginBottom: 6 }}>Previous searches:</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {history.map((c) => (
              <button key={c} onClick={() => usePrevious(c)} style={{ padding: '6px 8px' }}>
                {c}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<WeatherDashboard />);