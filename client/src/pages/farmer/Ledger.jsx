import { useState } from "react";
import { Button, Table, Modal, Form, Alert, Row, Col, Card, Badge } from "react-bootstrap";
import { FaPlus, FaTrash } from "react-icons/fa";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import api, { errMsg } from "../../api";
import useFetch from "../../hooks/useFetch";
import { State, PageTitle, StatCard, Empty } from "../../components/Ui";
import { money, dateText, today, label, num } from "../../utils/format";
import { FaArrowUp, FaArrowDown, FaBalanceScale, FaWeightHanging } from "react-icons/fa";

const EXPENSE = ["seed", "fertilizer", "pesticide", "labor", "fuel", "equipment", "water", "transport", "other_expense"];
const INCOME = ["harvest_sale", "other_income"];
const EMPTY = { type: "expense", category: "seed", amount: "", quantityKg: "", date: today(), note: "", farm: "", crop: "" };

export default function Ledger() {
  const [farm, setFarm] = useState("");
  const [crop, setCrop] = useState("");
  const farms = useFetch("/farms", null, []);
  const crops = useFetch("/crops", farm ? { farm } : null, []);
  const filter = { ...(farm && { farm }), ...(crop && { crop }) };
  const list = useFetch("/ledger", filter, []);
  const summary = useFetch("/ledger/summary", filter, {});

  const [show, setShow] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const formCrops = crops.data.filter((c) => c.farm?._id === form.farm);

  const setType = (e) => {
    const type = e.target.value;
    setForm({ ...form, type, category: type === "income" ? "harvest_sale" : "seed" });
  };

  const reloadAll = () => { list.reload(); summary.reload(); };

  const openNew = () => { setForm({ ...EMPTY, farm: farm || farms.data[0]?._id || "", crop }); setFormError(""); setShow(true); };

  const save = async (e) => {
    e.preventDefault();
    setFormError("");
    try {
      await api.post("/ledger", {
        ...form, amount: Number(form.amount), quantityKg: Number(form.quantityKg) || 0, crop: form.crop || null,
      });
      setShow(false); reloadAll();
    } catch (err) { setFormError(errMsg(err)); }
  };

  const remove = async (t) => {
    if (!window.confirm("Delete this entry?")) return;
    try { await api.delete(`/ledger/${t._id}`); reloadAll(); } catch (err) { alert(errMsg(err)); }
  };

  const s = summary.data || {};
  const chart = Object.entries(s.byCategory?.expense || {}).map(([k, v]) => ({ name: label(k), amount: v }));

  return (
    <>
      <PageTitle title="Farm Ledger" subtitle="Income, expenses, profit and cost per kg">
        <Button className="btn-agri" onClick={openNew} disabled={farms.data.length === 0}><FaPlus className="me-1" /> Add entry</Button>
      </PageTitle>
      {farms.data.length === 0 && !farms.loading && <Alert variant="info">Add a farm first to start recording income and expenses.</Alert>}

      <div className="d-flex flex-wrap gap-2 mb-3">
        <Form.Select style={{ maxWidth: 240 }} value={farm} onChange={(e) => { setFarm(e.target.value); setCrop(""); }}>
          <option value="">All farms</option>
          {farms.data.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
        </Form.Select>
        <Form.Select style={{ maxWidth: 240 }} value={crop} onChange={(e) => setCrop(e.target.value)}>
          <option value="">All crops</option>
          {crops.data.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.farm?.name})</option>)}
        </Form.Select>
      </div>

      <State loading={summary.loading} error={summary.error}>
        <Row>
          <StatCard label="Income" value={money(s.totalIncome)} icon={<FaArrowUp />} />
          <StatCard label="Expenses" value={money(s.totalExpense)} icon={<FaArrowDown />} />
          <StatCard label={s.profit < 0 ? "Loss" : "Profit"} value={money(s.profit)} icon={<FaBalanceScale />} variant={s.profit < 0 ? "#c62828" : undefined} />
          <StatCard label="Cost per kg" value={s.costPerKg != null ? money(s.costPerKg) : "-"} icon={<FaWeightHanging />} />
        </Row>
        {s.costPerKg == null && <div className="small text-muted mb-3">Cost per kg appears when a crop is marked harvested (with its yield) or when harvest sales include kilograms.</div>}
        {chart.length > 0 && (
          <Card className="mb-3"><Card.Body>
            <h6>Expenses by category</h6>
            <div style={{ width: "100%", height: 220 }}>
              <ResponsiveContainer>
                <BarChart data={chart}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} tickFormatter={(v) => num(v, 0)} />
                  <Tooltip formatter={(v) => money(v)} /><Bar dataKey="amount" fill="#2e7d32" radius={[4, 4, 0, 0]} /></BarChart>
              </ResponsiveContainer>
            </div>
          </Card.Body></Card>
        )}
      </State>

      <State loading={list.loading} error={list.error}>
        {list.data.length === 0 ? <Empty text="No entries yet." /> : (
          <Table responsive hover className="bg-white rounded shadow-sm">
            <thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Farm / Crop</th><th className="text-end">Amount</th><th>Note</th><th></th></tr></thead>
            <tbody>
              {list.data.map((t) => (
                <tr key={t._id}>
                  <td>{dateText(t.date)}</td>
                  <td><Badge bg={t.type === "income" ? "success" : "danger"}>{t.type}</Badge></td>
                  <td>{label(t.category)}{t.quantityKg > 0 && <small className="text-muted"> ({num(t.quantityKg)} kg)</small>}</td>
                  <td>{t.farm?.name}{t.crop && <small className="text-muted"> / {t.crop.name}</small>}</td>
                  <td className="text-end fw-semibold">{money(t.amount)}</td>
                  <td className="small text-muted">{t.note}</td>
                  <td className="text-end"><Button size="sm" variant="outline-danger" onClick={() => remove(t)} aria-label="Delete"><FaTrash /></Button></td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </State>

      <Modal show={show} onHide={() => setShow(false)} centered>
        <Form onSubmit={save}>
          <Modal.Header closeButton><Modal.Title>Add ledger entry</Modal.Title></Modal.Header>
          <Modal.Body>
            {formError && <Alert variant="danger">{formError}</Alert>}
            <Row className="mb-3">
              <Col><Form.Label>Type</Form.Label>
                <Form.Select value={form.type} onChange={setType}><option value="expense">Expense</option><option value="income">Income</option></Form.Select></Col>
              <Col><Form.Label>Category</Form.Label>
                <Form.Select value={form.category} onChange={set("category")}>
                  {(form.type === "income" ? INCOME : EXPENSE).map((c) => <option key={c} value={c}>{label(c)}</option>)}
                </Form.Select></Col>
            </Row>
            <Row className="mb-3">
              <Col><Form.Label>Farm</Form.Label>
                <Form.Select required value={form.farm} onChange={(e) => setForm({ ...form, farm: e.target.value, crop: "" })}>
                  <option value="">Select...</option>{farms.data.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
                </Form.Select></Col>
              <Col><Form.Label>Crop (optional)</Form.Label>
                <Form.Select value={form.crop} onChange={set("crop")}>
                  <option value="">Whole farm</option>{formCrops.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </Form.Select></Col>
            </Row>
            <Row className="mb-3">
              <Col><Form.Label>Amount (Rp)</Form.Label><Form.Control type="number" min="1" step="any" required value={form.amount} onChange={set("amount")} /></Col>
              <Col><Form.Label>Date</Form.Label><Form.Control type="date" required value={form.date} onChange={set("date")} /></Col>
            </Row>
            {form.category === "harvest_sale" && (
              <Form.Group className="mb-3"><Form.Label>Quantity sold (kg)</Form.Label>
                <Form.Control type="number" min="0" step="any" value={form.quantityKg} onChange={set("quantityKg")} /></Form.Group>
            )}
            <Form.Group><Form.Label>Note (optional)</Form.Label><Form.Control maxLength={300} value={form.note} onChange={set("note")} /></Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShow(false)}>Cancel</Button>
            <Button type="submit" className="btn-agri">Save</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}
