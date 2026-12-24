import { useEffect, useState } from "react";
import axios from "axios";
import { Card, Form, Button, Row, Col, Alert, Spinner, InputGroup } from "react-bootstrap";
import { PageTitle } from "../../components/Ui";

const KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE = "https://api.openweathermap.org/data/2.5/weather";

export default function Weather() {
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchWeather = async (params) => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(BASE, { params: { ...params, appid: KEY, units: "metric" } });
      setWeather(res.data);
    } catch (e) {
      setWeather(null);
      if (e.response?.status === 404) setError("City not found. Please check the spelling.");
      else if (e.response?.status === 401) setError("The weather API key is invalid or not active yet.");
      else setError("Could not load the weather. Check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  // On open: detect location automatically (Geolocation API)
  useEffect(() => {
    if (!KEY) return;
    if (!navigator.geolocation) return setError("Geolocation is not supported. Search by city instead.");
    navigator.geolocation.getCurrentPosition(
      (p) => fetchWeather({ lat: p.coords.latitude, lon: p.coords.longitude }),
      () => setError("Location access denied. Search by city instead.")
    );
  }, []);

  const search = (e) => {
    e.preventDefault();
    if (city.trim()) fetchWeather({ q: city.trim() });
  };

  const w = weather;
  return (
    <>
      <PageTitle title="Weather" subtitle="Current conditions for your location" />
      {!KEY && (
        <Alert variant="warning">
          Weather API key is missing. Create <code>client/.env</code> with <code>VITE_OPENWEATHER_API_KEY=...</code> and restart <code>npm run dev</code>.
        </Alert>
      )}
      <Form onSubmit={search} className="mb-3" style={{ maxWidth: 420 }}>
        <InputGroup>
          <Form.Control placeholder="Search city, e.g. Makassar" value={city} onChange={(e) => setCity(e.target.value)} />
          <Button type="submit" className="btn-agri" disabled={!KEY}>Search</Button>
        </InputGroup>
      </Form>
      {error && <Alert variant="danger">{error}</Alert>}
      {loading && <div className="text-center py-4"><Spinner animation="border" variant="success" /></div>}
      {w && !loading && (
        <Card>
          <Card.Body>
            <div className="d-flex align-items-center mb-3">
              <img src={`https://openweathermap.org/img/wn/${w.weather[0].icon}@2x.png`} alt={w.weather[0].description} width={80} height={80} />
              <div>
                <h4 className="mb-0">{w.name}, {w.sys?.country}</h4>
                <div className="text-capitalize text-muted">{w.weather[0].description}</div>
              </div>
              <div className="ms-auto display-5 fw-bold text-success">{Math.round(w.main.temp)}°C</div>
            </div>
            <Row className="text-center">
              {[["Feels like", `${Math.round(w.main.feels_like)}°C`], ["Humidity", `${w.main.humidity}%`], ["Wind", `${w.wind.speed} m/s`], ["Pressure", `${w.main.pressure} hPa`]].map(([k, v]) => (
                <Col xs={6} md={3} className="mb-2" key={k}>
                  <div className="stat-label">{k}</div>
                  <div className="stat-value">{v}</div>
                </Col>
              ))}
            </Row>
          </Card.Body>
        </Card>
      )}
    </>
  );
}
