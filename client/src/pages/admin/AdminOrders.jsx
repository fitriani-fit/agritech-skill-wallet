import { useState } from "react";
import { Table, Badge, Form } from "react-bootstrap";
import api, { errMsg } from "../../api";
import useFetch from "../../hooks/useFetch";
import { State, PageTitle, Empty } from "../../components/Ui";
import { money, dateText } from "../../utils/format";
import { STATUS_BG } from "../farmer/MyOrders";

const STATUSES = ["pending", "confirmed", "delivered", "cancelled"];

export default function AdminOrders() {
  const [status, setStatus] = useState("");
  const { data, loading, error, reload } = useFetch("/orders", status ? { status } : null, []);

  const change = async (o, next) => {
    try { await api.put(`/orders/${o._id}/status`, { status: next }); reload(); } catch (err) { alert(errMsg(err)); }
  };

  return (
    <>
      <PageTitle title="Orders" subtitle="Update order status for farmers" />
      <Form.Select className="mb-3" style={{ maxWidth: 220 }} value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        {STATUSES.map((s) => <option key={s} value={s} className="text-capitalize">{s}</option>)}
      </Form.Select>
      <State loading={loading} error={error}>
        {data.length === 0 ? <Empty text="No orders." /> : (
          <Table responsive hover className="bg-white rounded shadow-sm">
            <thead><tr><th>Date</th><th>Farmer</th><th>Items</th><th className="text-end">Total</th><th>Status</th></tr></thead>
            <tbody>
              {data.map((o) => (
                <tr key={o._id}>
                  <td>{dateText(o.orderDate)}</td>
                  <td>{o.user?.name}<div className="small text-muted">{o.user?.email}</div></td>
                  <td>{o.items.map((i) => <div key={i.product}>{i.name} &times; {i.qty}</div>)}</td>
                  <td className="text-end fw-semibold">{money(o.total)}</td>
                  <td style={{ minWidth: 160 }}>
                    {o.status === "cancelled" ? <Badge bg={STATUS_BG.cancelled}>cancelled</Badge> : (
                      <Form.Select size="sm" value={o.status} onChange={(e) => change(o, e.target.value)}>
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </Form.Select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </State>
    </>
  );
}
