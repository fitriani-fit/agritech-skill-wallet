import { useState } from "react";
import { Row, Col, Card, Form, Modal, Badge, Button } from "react-bootstrap";
import useFetch from "../../hooks/useFetch";
import { State, PageTitle, Empty } from "../../components/Ui";

export default function CropInfo() {
  const [q, setQ] = useState("");
  const { data, loading, error } = useFetch("/crops/info", q ? { q } : null, []);
  const [sel, setSel] = useState(null);

  return (
    <>
      <PageTitle title="Crop Information" subtitle="Planting guides, care and common pests" />
      <Form.Control className="mb-3" style={{ maxWidth: 320 }} placeholder="Search crop..." value={q} onChange={(e) => setQ(e.target.value)} />
      <State loading={loading} error={error}>
        {data.length === 0 ? <Empty text="No crops match your search." /> : (
          <Row>
            {data.map((c) => (
              <Col md={4} sm={6} className="mb-3" key={c._id}>
                <Card className="h-100">
                  <Card.Body>
                    <Card.Title>{c.name}</Card.Title>
                    <Badge bg="success" className="me-1">{c.type}</Badge>
                    <Badge bg="secondary">{c.durationDays} days</Badge>
                    <Card.Text className="mt-2 text-muted small">{c.plantingGuide.slice(0, 110)}...</Card.Text>
                    <Button size="sm" variant="outline-agri" onClick={() => setSel(c)}>View details</Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </State>

      <Modal show={!!sel} onHide={() => setSel(null)} centered>
        {sel && (
          <>
            <Modal.Header closeButton><Modal.Title>{sel.name}</Modal.Title></Modal.Header>
            <Modal.Body>
              <p><strong>Type:</strong> {sel.type} &nbsp; <strong>Duration:</strong> {sel.durationDays} days</p>
              <h6>Planting guide</h6><p>{sel.plantingGuide}</p>
              <h6>Care</h6><p>{sel.care}</p>
              <h6>Common pests &amp; diseases</h6>
              <p>{sel.pests.map((p) => <Badge bg="warning" text="dark" className="me-1" key={p}>{p}</Badge>)}</p>
            </Modal.Body>
          </>
        )}
      </Modal>
    </>
  );
}
