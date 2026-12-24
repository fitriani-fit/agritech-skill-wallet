import { useState } from "react";
import { Button, Table, Modal, Form, Alert, Row, Col, Badge } from "react-bootstrap";
import { FaPlus, FaTrash, FaMoneyBillWave, FaHandHoldingUsd, FaHandHoldingHeart, FaExclamationTriangle } from "react-icons/fa";
import api, { errMsg } from "../../api";
import useFetch from "../../hooks/useFetch";
import { State, PageTitle, StatCard, Empty } from "../../components/Ui";
import { money, dateText, today } from "../../utils/format";

const EMPTY = { party: "", direction: "owe", amount: "", dueDate: today(), note: "" };

export default function Debts() {
  const [status, setStatus] = useState("");
  const list = useFetch("/debts", status ? { status } : null, []);
  const summary = useFetch("/debts/summary", null, {});
  const [show, setShow] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState("");
  const [payFor, setPayFor] = useState(null);
  const [payAmount, setPayAmount] = useState("");
  const [payError, setPayError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const reloadAll = () => { list.reload(); summary.reload(); };

  const save = async (e) => {
    e.preventDefault();
    setFormError("");
    try {
      await api.post("/debts", { ...form, amount: Number(form.amount) });
      setShow(false); reloadAll();
    } catch (err) { setFormError(errMsg(err)); }
  };

  const pay = async (e) => {
    e.preventDefault();
    setPayError("");
    try {
      await api.post(`/debts/${payFor._id}/pay`, { amount: Number(payAmount) });
      setPayFor(null); reloadAll();
    } catch (err) { setPayError(errMsg(err)); }
  };

  const remove = async (d) => {
    if (!window.confirm(`Delete the record with ${d.party}?`)) return;
    try { await api.delete(`/debts/${d._id}`); reloadAll(); } catch (err) { alert(errMsg(err)); }
  };

  const s = summary.data || {};
  return (
    <>
      <PageTitle title="Debt Book" subtitle="Money you owe and money owed to you">
        <Button className="btn-agri" onClick={() => { setForm(EMPTY); setFormError(""); setShow(true); }}><FaPlus className="me-1" /> Add record</Button>
      </PageTitle>
      <State loading={summary.loading} error={summary.error}>
        <Row>
          <StatCard label="I owe" value={money(s.totalOwe)} icon={<FaHandHoldingUsd />} />
          <StatCard label="Owed to me" value={money(s.totalOwed)} icon={<FaHandHoldingHeart />} />
          <StatCard label="Open records" value={s.openCount || 0} icon={<FaMoneyBillWave />} />
          <StatCard label="Overdue" value={s.overdueCount || 0} icon={<FaExclamationTriangle />} variant={s.overdueCount > 0 ? "#c62828" : undefined} />
        </Row>
      </State>
      <Form.Select className="mb-3" style={{ maxWidth: 200 }} value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All records</option><option value="open">Open</option><option value="paid">Paid</option>
      </Form.Select>

      <State loading={list.loading} error={list.error}>
        {list.data.length === 0 ? <Empty text="No debt records." /> : (
          <Table responsive hover className="bg-white rounded shadow-sm">
            <thead><tr><th>Party</th><th>Type</th><th>Due</th><th className="text-end">Amount</th><th className="text-end">Remaining</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.data.map((d) => (
                <tr key={d._id} className={d.overdue ? "table-danger" : ""}>
                  <td className="fw-semibold">{d.party}<div className="small text-muted fw-normal">{d.note}</div></td>
                  <td>{d.direction === "owe" ? <Badge bg="danger">I owe</Badge> : <Badge bg="primary">Owed to me</Badge>}</td>
                  <td>{dateText(d.dueDate)}</td>
                  <td className="text-end">{money(d.amount)}</td>
                  <td className="text-end fw-semibold">{money(d.remaining)}</td>
                  <td>{d.status === "paid" ? <Badge bg="success">Paid</Badge> : d.overdue ? <Badge bg="danger">Overdue</Badge> : <Badge bg="warning" text="dark">Open</Badge>}</td>
                  <td className="text-end text-nowrap">
                    {d.status === "open" && <Button size="sm" variant="outline-success" className="me-1" onClick={() => { setPayFor(d); setPayAmount(""); setPayError(""); }}>Record payment</Button>}
                    <Button size="sm" variant="outline-danger" onClick={() => remove(d)} aria-label="Delete"><FaTrash /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </State>

      <Modal show={show} onHide={() => setShow(false)} centered>
        <Form onSubmit={save}>
          <Modal.Header closeButton><Modal.Title>Add debt record</Modal.Title></Modal.Header>
          <Modal.Body>
            {formError && <Alert variant="danger">{formError}</Alert>}
            <Form.Group className="mb-3"><Form.Label>Type</Form.Label>
              <Form.Select value={form.direction} onChange={set("direction")}>
                <option value="owe">I owe someone (e.g. fertilizer bought on credit)</option>
                <option value="owed">Someone owes me (e.g. buyer has not paid)</option>
              </Form.Select></Form.Group>
            <Form.Group className="mb-3"><Form.Label>Person / shop</Form.Label><Form.Control required maxLength={100} value={form.party} onChange={set("party")} /></Form.Group>
            <Row className="mb-3">
              <Col><Form.Label>Amount (Rp)</Form.Label><Form.Control type="number" min="1" step="any" required value={form.amount} onChange={set("amount")} /></Col>
              <Col><Form.Label>Due date</Form.Label><Form.Control type="date" required value={form.dueDate} onChange={set("dueDate")} /></Col>
            </Row>
            <Form.Group><Form.Label>Note (optional)</Form.Label><Form.Control maxLength={300} value={form.note} onChange={set("note")} /></Form.Group>
          </Modal.Body>
          <Modal.Footer><Button variant="light" onClick={() => setShow(false)}>Cancel</Button><Button type="submit" className="btn-agri">Save</Button></Modal.Footer>
        </Form>
      </Modal>

      <Modal show={!!payFor} onHide={() => setPayFor(null)} centered>
        <Form onSubmit={pay}>
          <Modal.Header closeButton><Modal.Title>Record payment</Modal.Title></Modal.Header>
          <Modal.Body>
            {payError && <Alert variant="danger">{payError}</Alert>}
            <p>{payFor?.party} &mdash; remaining <strong>{money(payFor?.remaining)}</strong></p>
            <Form.Control type="number" min="1" step="any" required autoFocus placeholder="Payment amount (Rp)" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
          </Modal.Body>
          <Modal.Footer><Button variant="light" onClick={() => setPayFor(null)}>Cancel</Button><Button type="submit" className="btn-agri">Save payment</Button></Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}
