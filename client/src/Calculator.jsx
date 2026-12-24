import { useState } from "react";
import { Card, Form, Button, Alert, Row, Col, Table } from "react-bootstrap";
import api, { errMsg } from "../../api";
import useFetch from "../../hooks/useFetch";
import { PageTitle } from "../../components/Ui";
import { FaPrint } from "react-icons/fa";
import { num, dateText } from "../../utils/format";
import { useAuth } from "../../context/AuthContext";

export default function Calculator() {
  const { user } = useAuth();
  const crops = useFetch("/crops/info", null, []);
  const farms = useFetch("/farms", null, []);
  const [form, setForm] = useState({ crop: "", area: "", unit: "ha" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Fill the area from one of the user's farms
  const useFarm = (e) => {
    const f = farms.data.find((x) => x._id === e.target.value);
    if (f) setForm((c) => ({ ...c, area: f.size, unit: f.sizeUnit }));
  };

  const calculate = async (e) => {
    e.preventDefault();
    setError(""); setResult(null);
    try {
      const res = await api.post("/calculator", { crop: form.crop, area: Number(form.area), unit: form.unit });
      setResult(res.data);
    } catch (err) { setError(errMsg(err)); }
  };

  // Receipt number built from the current time, e.g. RC-20261224-2215
  const receiptNo = () => {
    const d = new Date(), p = (n) => String(n).padStart(2, "0");
    return `RC-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
  };
  const rows = result ? [
    ["Seed", result.seedKg], ["Urea (nitrogen)", result.ureaKg],
    ["SP-36 (phosphate)", result.spKg], ["KCl (potassium)", result.kclKg],
  ] : [];

  return (
    <>
      <PageTitle title="Input Calculator" subtitle="How much seed and fertilizer does your land need?" />
      <Row className="no-print">
        <Col md={5}>
          <Card className="mb-3"><Card.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form onSubmit={calculate}>
              <Form.Group className="mb-3"><Form.Label>Crop</Form.Label>
                <Form.Select required value={form.crop} onChange={set("crop")}>
                  <option value="">Select crop...</option>
                  {crops.data.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </Form.Select></Form.Group>
              {farms.data.length > 0 && (
                <Form.Group className="mb-3"><Form.Label>Use size of my farm (optional)</Form.Label>
                  <Form.Select defaultValue="" onChange={useFarm}>
                    <option value="">Choose farm...</option>
                    {farms.data.map((f) => <option key={f._id} value={f._id}>{f.name} ({num(f.size)} {f.sizeUnit})</option>)}
                  </Form.Select></Form.Group>
              )}
              <Row className="mb-3">
                <Col><Form.Label>Land area</Form.Label><Form.Control type="number" min="0.01" step="any" required value={form.area} onChange={set("area")} /></Col>
                <Col><Form.Label>Unit</Form.Label>
                  <Form.Select value={form.unit} onChange={set("unit")}>
                    <option value="ha">Hectare (ha)</option><option value="are">Are (100 m²)</option><option value="m2">Square metre (m²)</option>
                  </Form.Select></Col>
              </Row>
              <Button type="submit" className="btn-agri w-100">Calculate</Button>
            </Form>
          </Card.Body></Card>
        </Col>
        <Col md={7}>
          {result && (
            <Card><Card.Body>
              <h5>{result.crop} &mdash; {num(result.area)} {result.unit} <small className="text-muted">({num(result.areaHa, 4)} ha)</small></h5>
              <Table className="mb-2">
                <thead><tr><th>Input</th><th className="text-end">Quantity</th></tr></thead>
                <tbody>
                  <tr><td>Seed</td><td className="text-end fw-bold">{num(result.seedKg)} kg</td></tr>
                  <tr><td>Urea (nitrogen)</td><td className="text-end fw-bold">{num(result.ureaKg)} kg</td></tr>
                  <tr><td>SP-36 (phosphate)</td><td className="text-end fw-bold">{num(result.spKg)} kg</td></tr>
                  <tr><td>KCl (potassium)</td><td className="text-end fw-bold">{num(result.kclKg)} kg</td></tr>
                </tbody>
              </Table>
              <div className="small text-muted mb-3">{result.note}</div>
              <Button variant="outline-success" className="btn-outline-agri" onClick={() => window.print()}>
                <FaPrint className="me-2" />Print / Save as PDF
              </Button>
            </Card.Body></Card>
          )}
        </Col>
      </Row>
    
      {/* Receipt: hidden on screen, the only thing shown when printing or saving as PDF */}
      {result && (
        <div className="receipt" aria-hidden="true">
          <div className="receipt-head">
            <h2>AgriTech</h2>
            <div>Input Requirement Receipt</div>
          </div>
          <table className="receipt-meta">
            <tbody>
              <tr><td>Receipt no.</td><td>{receiptNo()}</td></tr>
              <tr><td>Date</td><td>{dateText(new Date())}</td></tr>
              <tr><td>Prepared for</td><td>{user?.name || "-"}</td></tr>
              <tr><td>Crop</td><td>{result.crop}</td></tr>
              <tr><td>Land area</td><td>{num(result.area)} {result.unit} ({num(result.areaHa, 4)} ha)</td></tr>
            </tbody>
          </table>
          <table className="receipt-items">
            <thead><tr><th>Input</th><th>Quantity</th></tr></thead>
            <tbody>
              {rows.map(([name, qty]) => <tr key={name}><td>{name}</td><td>{num(qty)} kg</td></tr>)}
            </tbody>
          </table>
          <p className="receipt-note">{result.note}</p>
          <p className="receipt-foot">Generated by AgriTech. Indicative estimate only, not an official recommendation.</p>
        </div>
      )}
    </>
  );
}
