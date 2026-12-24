import { Table, Badge, Button } from "react-bootstrap";
import api, { errMsg } from "../../api";
import useFetch from "../../hooks/useFetch";
import { State, PageTitle, Empty } from "../../components/Ui";
import { money, dateText } from "../../utils/format";

export const STATUS_BG = { pending: "warning", confirmed: "info", delivered: "success", cancelled: "secondary" };

export default function MyOrders() {
  const { data, loading, error, reload } = useFetch("/orders/my", null, []);

  const cancel = async (o) => {
    if (!window.confirm("Cancel this order?")) return;
    try { await api.put(`/orders/${o._id}/cancel`); reload(); } catch (err) { alert(errMsg(err)); }
  };

  return (
    <>
      <PageTitle title="My Orders" subtitle="History and status of your purchases" />
      <State loading={loading} error={error}>
        {data.length === 0 ? <Empty text="You have not placed any orders yet." /> : (
          <Table responsive hover className="bg-white rounded shadow-sm">
            <thead><tr><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {data.map((o) => (
                <tr key={o._id}>
                  <td>{dateText(o.orderDate)}</td>
                  <td>{o.items.map((i) => <div key={i.product}>{i.name} &times; {i.qty}</div>)}</td>
                  <td className="fw-semibold">{money(o.total)}</td>
                  <td><Badge bg={STATUS_BG[o.status]} className="text-capitalize">{o.status}</Badge></td>
                  <td className="text-end">{o.status === "pending" && <Button size="sm" variant="outline-danger" onClick={() => cancel(o)}>Cancel</Button>}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </State>
    </>
  );
}
