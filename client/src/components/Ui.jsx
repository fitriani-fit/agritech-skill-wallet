import { Alert, Card, Col, Spinner } from "react-bootstrap";

/** Shows a spinner while loading, or an error message. Renders children when ready. */
export function State({ loading, error, children }) {
  if (loading) return <div className="text-center py-5"><Spinner animation="border" variant="success" /></div>;
  if (error) return <Alert variant="danger">{error}</Alert>;
  return children;
}

export function PageTitle({ title, subtitle, children }) {
  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
      <div>
        <h3 className="page-title mb-0">{title}</h3>
        {subtitle && <div className="text-muted small">{subtitle}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}

export function StatCard({ label, value, icon, variant }) {
  return (
    <Col xs={6} md={3} className="mb-3">
      <Card className="stat-card h-100">
        <Card.Body>
          <div className="d-flex justify-content-between">
            <div>
              <div className="stat-label">{label}</div>
              <div className="stat-value" style={variant ? { color: variant } : undefined}>{value}</div>
            </div>
            <div className="feature-icon">{icon}</div>
          </div>
        </Card.Body>
      </Card>
    </Col>
  );
}

export function Empty({ text }) {
  return <div className="text-center text-muted py-4">{text}</div>;
}
