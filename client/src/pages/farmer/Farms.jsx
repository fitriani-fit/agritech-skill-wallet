import { useState } from "react";
import { Button, Table, Modal, Form, Alert, Row, Col } from "react-bootstrap";
import { FaPlus, FaEdit, FaTrash, FaMapMarkerAlt } from "react-icons/fa";
import api, { errMsg } from "../../api";
import useFetch from "../../hooks/useFetch";
import { State, PageTitle, Empty } from "../../components/Ui";
import { num } from "../../utils/format";

const EMPTY = { name: "", size: "", sizeUnit: "ha", locationName: "", lat: "", lng: "", irrigation: "" };

export default function Farms() {
  const { data, loading, error, reload } = useFetch("/farms", null, []);
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const openNew = () => { setEditId(null); setForm(EMPTY); setFormError(""); setShow(true); };
  const openEdit = (f) => {
    setEditId(f._id);
    setForm({
      name: f.name, size: f.size, sizeUnit: f.sizeUnit, locationName: f.location?.name || "",
      lat: f.location?.lat ?? "", lng: f.location?.lng ?? "", irrigation: f.irrigation || "",
    });
    setFormError(""); setShow(true);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) return setFormError("Geolocation is not supported by this browser");
    navigator.geolocation.getCurrentPosition(
      (p) => setForm((f) => ({ ...f, lat: p.coords.latitude.toFixed(5), lng: p.coords.longitude.toFixed(5) })),
      () => setFormError("Could not get your location. Please allow location access.")
    );
  };

  const save = async (e) => {
    e.preventDefault();
    setFormError("");
    const payload = {
      name: form.name, size: Number(form.size), sizeUnit: form.sizeUnit, irrigation: form.irrigation,
      location: {
        name: form.locationName,
        ...(form.lat !== "" && form.lng !== "" ? { lat: Number(form.lat), lng: Number(form.lng) } : {}),
      },
    };
    try {
      if (editId) await api.put(`/farms/${editId}`, payload);
      else await api.post("/farms", payload);
      setShow(false);
      reload();
    } catch (err) {
      setFormError(errMsg(err));
    }
  };

  const remove = async (f) => {
    if (!window.confirm(`Delete "${f.name}"? Its crops and ledger entries will also be deleted.`)) return;
    try { await api.delete(`/farms/${f._id}`); reload(); } catch (err) { alert(errMsg(err)); }
  };

  return (
    <>
      <PageTitle title="My Farms" subtitle="Fields you manage">
        <Button className="btn-agri" onClick={openNew}><FaPlus className="me-1" /> Add farm</Button>
      </PageTitle>
      <State loading={loading} error={error}>
        {data.length === 0 ? <Empty text="No farms yet. Click “Add farm” to create your first one." /> : (
          <Table responsive hover className="bg-white rounded shadow-sm">
            <thead><tr><th>Name</th><th>Size</th><th>Location</th><th>Irrigation</th><th></th></tr></thead>
            <tbody>
              {data.map((f) => (
                <tr key={f._id}>
                  <td className="fw-semibold">{f.name}</td>
                  <td>{num(f.size)} {f.sizeUnit}</td>
                  <td>{f.location?.name || "-"} {f.location?.lat != null && <small className="text-muted">({f.location.lat}, {f.location.lng})</small>}</td>
                  <td>{f.irrigation || "-"}</td>
                  <td className="text-end text-nowrap">
                    <Button size="sm" variant="outline-secondary" className="me-1" onClick={() => openEdit(f)} aria-label="Edit"><FaEdit /></Button>
                    <Button size="sm" variant="outline-danger" onClick={() => remove(f)} aria-label="Delete"><FaTrash /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </State>

      <Modal show={show} onHide={() => setShow(false)} centered>
        <Form onSubmit={save}>
          <Modal.Header closeButton><Modal.Title>{editId ? "Edit farm" : "Add farm"}</Modal.Title></Modal.Header>
          <Modal.Body>
            {formError && <Alert variant="danger">{formError}</Alert>}
            <Form.Group className="mb-3"><Form.Label>Farm name</Form.Label>
              <Form.Control required value={form.name} onChange={set("name")} /></Form.Group>
            <Row className="mb-3">
              <Col><Form.Label>Size</Form.Label>
                <Form.Control type="number" step="any" min="0.01" required value={form.size} onChange={set("size")} /></Col>
              <Col><Form.Label>Unit</Form.Label>
                <Form.Select value={form.sizeUnit} onChange={set("sizeUnit")}>
                  <option value="ha">Hectare (ha)</option><option value="are">Are (100 m²)</option>
                </Form.Select></Col>
            </Row>
            <Form.Group className="mb-3"><Form.Label>Location name (village / district)</Form.Label>
              <Form.Control value={form.locationName} onChange={set("locationName")} /></Form.Group>
            <Row className="mb-2">
              <Col><Form.Label>Latitude</Form.Label><Form.Control type="number" step="any" value={form.lat} onChange={set("lat")} /></Col>
              <Col><Form.Label>Longitude</Form.Label><Form.Control type="number" step="any" value={form.lng} onChange={set("lng")} /></Col>
            </Row>
            <Button variant="link" size="sm" className="p-0 mb-3" type="button" onClick={useMyLocation}><FaMapMarkerAlt /> Use my current location</Button>
            <Form.Group><Form.Label>Irrigation method</Form.Label>
              <Form.Control placeholder="e.g. rain-fed, canal, drip" value={form.irrigation} onChange={set("irrigation")} /></Form.Group>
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
