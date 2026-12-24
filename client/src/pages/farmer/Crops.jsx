import { useState } from "react";
import { Button, Table, Modal, Form, Alert, Row, Col, ProgressBar, Badge } from "react-bootstrap";
import { FaPlus, FaEdit, FaTrash, FaCheck } from "react-icons/fa";
import api, { errMsg } from "../../api";
import useFetch from "../../hooks/useFetch";
import { State, PageTitle, Empty } from "../../components/Ui";
import { dateText, dateInput, today, num } from "../../utils/format";

const EMPTY = { farm: "", name: "", type: "", sowingDate: today(), harvestDate: "", expectedYield: "" };
const TYPES = ["cereal", "legume", "vegetable", "fruit", "plantation", "other"];

export default function Crops() {
  const [farmFilter, setFarmFilter] = useState("");
  const farms = useFetch("/farms", null, []);
  const info = useFetch("/crops/info", null, []);
  const { data, loading, error, reload } = useFetch("/crops", farmFilter ? { farm: farmFilter } : null, []);

  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState("");
  const [harvest, setHarvest] = useState(null); // crop being harvested
  const [yieldKg, setYieldKg] = useState("");

  const addDays = (iso, days) => {
    const d = new Date(iso); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10);
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Picking a known crop fills type and an estimated harvest date
  const pickName = (e) => {
    const name = e.target.value;
    const known = info.data.find((c) => c.name.toLowerCase() === name.toLowerCase());
    setForm((f) => ({
      ...f, name,
      ...(known ? { type: known.type, harvestDate: f.sowingDate ? addDays(f.sowingDate, known.durationDays) : f.harvestDate } : {}),
    }));
  };

  const openNew = () => { setEditId(null); setForm({ ...EMPTY, farm: farmFilter || farms.data[0]?._id || "" }); setFormError(""); setShow(true); };
  const openEdit = (c) => {
    setEditId(c._id);
    setForm({ farm: c.farm?._id || "", name: c.name, type: c.type, sowingDate: dateInput(c.sowingDate), harvestDate: dateInput(c.harvestDate), expectedYield: c.expectedYield || "" });
    setFormError(""); setShow(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setFormError("");
    const payload = { ...form, expectedYield: Number(form.expectedYield) || 0 };
    try {
      if (editId) { delete payload.farm; await api.put(`/crops/${editId}`, payload); }
      else await api.post("/crops", payload);
      setShow(false); reload();
    } catch (err) { setFormError(errMsg(err)); }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete crop "${c.name}"?`)) return;
    try { await api.delete(`/crops/${c._id}`); reload(); } catch (err) { alert(errMsg(err)); }
  };

  const confirmHarvest = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/crops/${harvest._id}`, { status: "harvested", actualYield: Number(yieldKg) || 0 });
      setHarvest(null); setYieldKg(""); reload();
    } catch (err) { alert(errMsg(err)); }
  };

  return (
    <>
      <PageTitle title="My Crops" subtitle="Track growth from sowing to harvest">
        <Button className="btn-agri" onClick={openNew} disabled={farms.data.length === 0}><FaPlus className="me-1" /> Add crop</Button>
      </PageTitle>
      {farms.data.length === 0 && !farms.loading && <Alert variant="info">Add a farm first, then you can add crops to it.</Alert>}
      <Form.Select className="mb-3" style={{ maxWidth: 280 }} value={farmFilter} onChange={(e) => setFarmFilter(e.target.value)}>
        <option value="">All farms</option>
        {farms.data.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
      </Form.Select>

      <State loading={loading} error={error}>
        {data.length === 0 ? <Empty text="No crops found." /> : (
          <Table responsive hover className="bg-white rounded shadow-sm">
            <thead><tr><th>Crop</th><th>Farm</th><th>Sown</th><th>Harvest</th><th style={{ minWidth: 150 }}>Progress</th><th>Yield (kg)</th><th></th></tr></thead>
            <tbody>
              {data.map((c) => (
                <tr key={c._id}>
                  <td className="fw-semibold">{c.name} <small className="text-muted">{c.type}</small></td>
                  <td>{c.farm?.name}</td>
                  <td>{dateText(c.sowingDate)}</td>
                  <td>{dateText(c.harvestDate)}</td>
                  <td>
                    {c.status === "harvested" ? <Badge bg="success">Harvested</Badge> : (
                      <>
                        <ProgressBar now={c.progress.percent} label={`${c.progress.percent}%`} />
                        <small className="text-muted">{c.progress.daysToHarvest >= 0 ? `${c.progress.daysToHarvest} days left` : `${-c.progress.daysToHarvest} days past plan`}</small>
                      </>
                    )}
                  </td>
                  <td>{c.status === "harvested" ? num(c.actualYield) : `~${num(c.expectedYield)}`}</td>
                  <td className="text-end text-nowrap">
                    {c.status === "growing" && <Button size="sm" variant="outline-success" className="me-1" onClick={() => { setHarvest(c); setYieldKg(""); }} title="Mark harvested"><FaCheck /></Button>}
                    <Button size="sm" variant="outline-secondary" className="me-1" onClick={() => openEdit(c)} aria-label="Edit"><FaEdit /></Button>
                    <Button size="sm" variant="outline-danger" onClick={() => remove(c)} aria-label="Delete"><FaTrash /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </State>

      <Modal show={show} onHide={() => setShow(false)} centered>
        <Form onSubmit={save}>
          <Modal.Header closeButton><Modal.Title>{editId ? "Edit crop" : "Add crop"}</Modal.Title></Modal.Header>
          <Modal.Body>
            {formError && <Alert variant="danger">{formError}</Alert>}
            {!editId && (
              <Form.Group className="mb-3"><Form.Label>Farm</Form.Label>
                <Form.Select required value={form.farm} onChange={set("farm")}>
                  <option value="">Select farm...</option>
                  {farms.data.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
                </Form.Select></Form.Group>
            )}
            <Form.Group className="mb-3"><Form.Label>Crop name</Form.Label>
              <Form.Control required list="crop-names" value={form.name} onChange={pickName} placeholder="Type or pick, e.g. Rice" />
              <datalist id="crop-names">{info.data.map((c) => <option key={c._id} value={c.name} />)}</datalist>
            </Form.Group>
            <Form.Group className="mb-3"><Form.Label>Type</Form.Label>
              <Form.Select value={form.type} onChange={set("type")}>
                <option value="">Select...</option>{TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </Form.Select></Form.Group>
            <Row className="mb-3">
              <Col><Form.Label>Sowing date</Form.Label><Form.Control type="date" required value={form.sowingDate} onChange={set("sowingDate")} /></Col>
              <Col><Form.Label>Harvest date</Form.Label><Form.Control type="date" required value={form.harvestDate} onChange={set("harvestDate")} /></Col>
            </Row>
            <Form.Group><Form.Label>Expected yield (kg)</Form.Label>
              <Form.Control type="number" min="0" step="any" value={form.expectedYield} onChange={set("expectedYield")} /></Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShow(false)}>Cancel</Button>
            <Button type="submit" className="btn-agri">Save</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={!!harvest} onHide={() => setHarvest(null)} centered>
        <Form onSubmit={confirmHarvest}>
          <Modal.Header closeButton><Modal.Title>Mark as harvested</Modal.Title></Modal.Header>
          <Modal.Body>
            <p>How many kilograms of <strong>{harvest?.name}</strong> did you harvest?</p>
            <Form.Control type="number" min="0" step="any" required autoFocus value={yieldKg} onChange={(e) => setYieldKg(e.target.value)} placeholder="Actual yield in kg" />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setHarvest(null)}>Cancel</Button>
            <Button type="submit" className="btn-agri">Confirm</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}
