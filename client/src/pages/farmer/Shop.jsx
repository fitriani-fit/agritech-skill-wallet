import { useState } from "react";
import { Row, Col, Card, Form, Button, Badge, Alert, ListGroup } from "react-bootstrap";
import { FaCartPlus, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import api, { errMsg } from "../../api";
import useFetch from "../../hooks/useFetch";
import { State, PageTitle, Empty } from "../../components/Ui";
import { money, label } from "../../utils/format";

const CATEGORIES = ["seed", "fertilizer", "pesticide", "equipment"];

export default function Shop() {
  const [category, setCategory] = useState("");
  const [q, setQ] = useState("");
  const params = { ...(category && { category }), ...(q && { q }) };
  const { data, loading, error, reload } = useFetch("/products", params, []);
  const [cart, setCart] = useState({}); // productId -> { product, qty }
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const add = (p) =>
    setCart((c) => {
      const qty = (c[p._id]?.qty || 0) + 1;
      return { ...c, [p._id]: { product: p, qty: Math.min(qty, p.stock) } };
    });
  const setQty = (id, qty) =>
    setCart((c) => (qty < 1 ? Object.fromEntries(Object.entries(c).filter(([k]) => k !== id)) : { ...c, [id]: { ...c[id], qty: Math.min(qty, c[id].product.stock) } }));

  const lines = Object.values(cart);
  const total = lines.reduce((s, l) => s + l.product.price * l.qty, 0);

  const placeOrder = async () => {
    setBusy(true);
    setMsg({ type: "", text: "" });
    try {
      await api.post("/orders", { items: lines.map((l) => ({ product: l.product._id, qty: l.qty })) });
      setCart({});
      navigate("/orders");
    } catch (err) {
      setMsg({ type: "danger", text: errMsg(err) });
      reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageTitle title="Shop" subtitle="Seed, fertilizer, pesticide and equipment" />
      <Row>
        <Col lg={8}>
          <div className="d-flex flex-wrap gap-2 mb-3">
            <Form.Select style={{ maxWidth: 200 }} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}
            </Form.Select>
            <Form.Control style={{ maxWidth: 260 }} placeholder="Search product..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <State loading={loading} error={error}>
            {data.length === 0 ? <Empty text="No products found." /> : (
              <Row>
                {data.map((p) => (
                  <Col sm={6} className="mb-3" key={p._id}>
                    <Card className="h-100">
                      <Card.Body>
                        <div className="d-flex justify-content-between">
                          <Card.Title className="h6">{p.name}</Card.Title>
                          <Badge bg="success">{label(p.category)}</Badge>
                        </div>
                        <Card.Text className="small text-muted">{p.description}</Card.Text>
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <div className="fw-bold">{money(p.price)} <small className="text-muted">/ {p.unit}</small></div>
                            <small className={p.stock > 0 ? "text-muted" : "text-danger"}>{p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}</small>
                          </div>
                          <Button size="sm" className="btn-agri" disabled={p.stock < 1} onClick={() => add(p)}><FaCartPlus /> Add</Button>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            )}
          </State>
        </Col>
        <Col lg={4}>
          <Card className="position-sticky" style={{ top: 12 }}>
            <Card.Body>
              <h5>Your order</h5>
              {msg.text && <Alert variant={msg.type}>{msg.text}</Alert>}
              {lines.length === 0 ? <div className="text-muted small">Your cart is empty.</div> : (
                <ListGroup variant="flush" className="mb-3">
                  {lines.map(({ product, qty }) => (
                    <ListGroup.Item key={product._id} className="px-0">
                      <div className="d-flex justify-content-between">
                        <span>{product.name}</span>
                        <span>{money(product.price * qty)}</span>
                      </div>
                      <div className="d-flex align-items-center gap-2 mt-1">
                        <Form.Control size="sm" type="number" min="1" max={product.stock} style={{ width: 80 }} value={qty} onChange={(e) => setQty(product._id, Number(e.target.value))} />
                        <small className="text-muted">{product.unit}</small>
                        <Button size="sm" variant="link" className="text-danger ms-auto" onClick={() => setQty(product._id, 0)} aria-label="Remove"><FaTrash /></Button>
                      </div>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              )}
              <div className="d-flex justify-content-between fw-bold mb-3"><span>Total</span><span>{money(total)}</span></div>
              <Button className="btn-agri w-100" disabled={lines.length === 0 || busy} onClick={placeOrder}>{busy ? "Placing..." : "Place order"}</Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
}
