import { Row, Col, Card, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaTractor, FaCloudSun, FaBook, FaShoppingBasket, FaSeedling, FaCalculator } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const FEATURES = [
  [FaTractor, "Farm & crop management", "Record your farms and crops, follow growth progress and harvest dates."],
  [FaCloudSun, "Weather for your location", "Current weather by GPS or city to plan irrigation, spraying and harvest."],
  [FaSeedling, "Crop information", "Planting guides, care tips and common pests for popular crops."],
  [FaShoppingBasket, "Buy resources", "Order seed, fertilizer, pesticide and tools and track your orders."],
  [FaBook, "Farm Business Book", "Ledger with profit/loss and cost per kg, plus a debt book with due dates."],
  [FaCalculator, "Input calculator", "Know how much seed and fertilizer your land needs, in ha or are."],
];

export default function Landing() {
  const { user } = useAuth();
  return (
    <>
      <div className="hero text-center mb-4">
        <h1 className="fw-bold">Empowering farmers through digital technology</h1>
        <p className="lead mb-4">
          Manage your farm, follow the weather, and finally know if your season made a profit &mdash; all in one simple app.
        </p>
        {user ? (
          <Button as={Link} to={user.role === "admin" ? "/admin" : "/home"} variant="warning" size="lg">Go to dashboard</Button>
        ) : (
          <>
            <Button as={Link} to="/register" variant="warning" size="lg" className="me-2">Get started</Button>
            <Button as={Link} to="/login" variant="outline-light" size="lg">Login</Button>
          </>
        )}
      </div>
      <Row>
        {FEATURES.map(([Icon, title, text]) => (
          <Col md={4} className="mb-3" key={title}>
            <Card className="h-100">
              <Card.Body>
                <Icon className="feature-icon mb-2" />
                <Card.Title>{title}</Card.Title>
                <Card.Text className="text-muted">{text}</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </>
  );
}
