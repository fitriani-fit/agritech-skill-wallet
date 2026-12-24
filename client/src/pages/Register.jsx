import { useState } from "react";
import { Card, Form, Button, Alert } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errMsg } from "../api";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) return setError("Passwords do not match");
    setBusy(true);
    try {
      const { confirm, ...payload } = form; // eslint-disable-line no-unused-vars
      await register(payload);
      navigate("/home");
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="auth-card">
      <Card.Body className="p-4">
        <h4 className="page-title mb-3">Create your account</h4>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form onSubmit={submit}>
          <Form.Group className="mb-3">
            <Form.Label>Full name</Form.Label>
            <Form.Control required value={form.name} onChange={set("name")} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control type="email" required value={form.email} onChange={set("email")} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Phone (optional)</Form.Label>
            <Form.Control value={form.phone} onChange={set("phone")} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Password (min. 6 characters)</Form.Label>
            <Form.Control type="password" minLength={6} required value={form.password} onChange={set("password")} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Confirm password</Form.Label>
            <Form.Control type="password" required value={form.confirm} onChange={set("confirm")} />
          </Form.Group>
          <Button type="submit" className="btn-agri w-100" disabled={busy}>{busy ? "Creating..." : "Register"}</Button>
        </Form>
        <div className="text-center mt-3 small">
          Already registered? <Link to="/login">Login</Link>
        </div>
      </Card.Body>
    </Card>
  );
}
