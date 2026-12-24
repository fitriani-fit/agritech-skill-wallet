import { Navbar, Nav, Container, Button } from "react-bootstrap";
import { NavLink, useNavigate } from "react-router-dom";
import { FaSeedling } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const FARMER_LINKS = [
  ["/home", "Dashboard"],
  ["/farms", "Farms"],
  ["/crops", "Crops"],
  ["/crop-info", "Crop Info"],
  ["/weather", "Weather"],
  ["/shop", "Shop"],
  ["/orders", "My Orders"],
  ["/ledger", "Ledger"],
  ["/debts", "Debts"],
  ["/calculator", "Calculator"],
];
const ADMIN_LINKS = [
  ["/admin", "Dashboard"],
  ["/admin/users", "Users"],
  ["/admin/products", "Products"],
  ["/admin/orders", "Orders"],
];

export default function AppNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === "admin" ? ADMIN_LINKS : user ? FARMER_LINKS : [];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <Navbar expand="lg" className="navbar-agri" variant="dark" collapseOnSelect>
      <Container>
        <Navbar.Brand as={NavLink} to={user ? (user.role === "admin" ? "/admin" : "/home") : "/"}>
          <FaSeedling className="me-2" />
          AgriTech
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto">
            {links.map(([to, text]) => (
              <Nav.Link as={NavLink} key={to} to={to} end={to === "/admin"}>
                {text}
              </Nav.Link>
            ))}
          </Nav>
          <Nav className="align-items-lg-center">
            {user ? (
              <>
                <span className="text-light me-3 small">
                  {user.name} ({user.role})
                </span>
                <Button size="sm" variant="outline-light" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login">Login</Nav.Link>
                <Button as={NavLink} to="/register" size="sm" variant="warning" className="ms-lg-2">
                  Register
                </Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
