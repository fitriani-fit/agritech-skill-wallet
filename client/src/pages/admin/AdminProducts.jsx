import { useState } from "react";
import { Button, Table, Modal, Form, Alert, Row, Col, Badge } from "react-bootstrap";
import { FaPlus, FaEdit, FaTrash } from "react-icons/fa";
import api, { errMsg } from "../../api";
import useFetch from "../../hooks/useFetch";
import { State, PageTitle, Empty } from "../../components/Ui";
import { money, label } from "../../utils/format";

const EMPTY = { name: "", category: "seed", price: "", stock: "", unit: "kg", description: "" };

export default function AdminProducts() {
  const { data, loading, error, reload } = useFetch("/products", null, []);
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const openNew = () => { setEditId(null); setForm(EMPTY); setFormError(""); setShow(true); };
  const openEdit = (p) => { setEditId(p._id); setForm({ name: p.name, category: p.category, price: p.price, stock: p.stock, unit: p.unit, description: p.description }); setFormError(""); setShow(true); };

  const save = async (e) => {
    e.preventDefault();
    setFormError("");
    const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
    try {
      if (editId) await api.put(`/products/${editId}`, payload);
      else await api.post("/products", payload);
      setShow(false); reload();
    } catch (err) { setFormError(errMsg(err)); }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try { await api.delete(`/products/${p._id}`); reload(); } catch (err) { alert(errMsg(err)); }
  };

  return (
    <>
      <PageTitle title="Products" subtitle="Manage the shop catalogue and stock">
        <Button className="btn-agri" onClick={openNew}><FaPlus className="me-1" /> Add product</Button>
      </PageTitle>
      <State loading={loading} error={error}>
        {data.length === 0 ? <Empty text="No products yet." /> : (
          <Table responsive hover className="bg-white rounded shadow-sm">
            <thead><tr><th>Name</th><th>Category</th><th className="text-end">Price</th><th className="text-end">Stock</th><th></th></tr></thead>
            <tbody>
              {data.map((p) => (
                <tr key={p._id}>
                  <td className="fw-semibold">{p.name}</td>
                  <td><Badge bg="success">{label(p.category)}</Badge></td>
                  <td className="text-end">{money(p.price)} / {p.unit}</td>
                  <td className={`text-end ${p.stock < 10 ? "text-danger fw-bold" : ""}`}>{p.stock}</td>
                  <td className="text-end text-nowrap">
                    <Button size="sm" variant="outline-secondary" className="me-1" onClick={() => openEdit(p)} aria-label="Edit"><FaEdit /></Button>
                    <Button size="sm" variant="outline-danger" onClick={() => remove(p)} aria-label="Delete"><FaTrash /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </State>

      <Modal show={show} onHide={() => setShow(false)} centered>
        <Form onSubmit={save}>
          <Modal.Header closeButton><Modal.Title>{editId ? "Edit product" : "Add product"}</Modal.Title></Modal.Header>
          <Modal.Body>
            {formError && <Alert variant="danger">{formError}</Alert>}
            <Form.Group className="mb-3"><Form.Label>Name</Form.Label><Form.Control required value={form.name} onChange={set("name")} /></Form.Group>
            <Row className="mb-3">
              <Col><Form.Label>Category</Form.Label>
                <Form.Select value={form.category} onChange={set("category")}>
                  {["seed", "fertilizer", "pesticide", "equipment"].map((c) => <option key={c} value={c}>{label(c)}</option>)}
                </Form.Select></Col>
              <Col><Form.Label>Unit</Form.Label><Form.Control value={form.unit} onChange={set("unit")} placeholder="kg, pack, pcs" /></Col>
            </Row>
            <Row className="mb-3">
              <Col><Form.Label>Price (Rp)</Form.Label><Form.Control type="number" min="0" required value={form.price} onChange={set("price")} /></Col>
              <Col><Form.Label>Stock</Form.Label><Form.Control type="number" min="0" required value={form.stock} onChange={set("stock")} /></Col>
            </Row>
            <Form.Group><Form.Label>Description</Form.Label><Form.Control as="textarea" rows={2} value={form.description} onChange={set("description")} /></Form.Group>
          </Modal.Body>
          <Modal.Footer><Button variant="light" onClick={() => setShow(false)}>Cancel</Button><Button type="submit" className="btn-agri">Save</Button></Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}
