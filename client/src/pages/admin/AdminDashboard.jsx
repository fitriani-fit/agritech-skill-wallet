import { Row, Card, Badge } from "react-bootstrap";
import { FaUsers, FaTractor, FaSeedling, FaBoxes, FaShoppingCart, FaCoins } from "react-icons/fa";
import useFetch from "../../hooks/useFetch";
import { State, PageTitle, StatCard } from "../../components/Ui";
import { money } from "../../utils/format";
import { STATUS_BG } from "../farmer/MyOrders";

export default function AdminDashboard() {
  const { data, loading, error } = useFetch("/admin/stats", null, {});
  return (
    <>
      <PageTitle title="Admin Dashboard" subtitle="System overview" />
      <State loading={loading} error={error}>
        <Row>
          <StatCard label="Farmers" value={data.farmers} icon={<FaUsers />} />
          <StatCard label="Farms" value={data.farms} icon={<FaTractor />} />
          <StatCard label="Crops" value={data.crops} icon={<FaSeedling />} />
          <StatCard label="Products" value={data.products} icon={<FaBoxes />} />
          <StatCard label="Orders" value={data.orders} icon={<FaShoppingCart />} />
          <StatCard label="Revenue (not cancelled)" value={money(data.revenue)} icon={<FaCoins />} />
        </Row>
        <Card><Card.Body>
          <h6>Orders by status</h6>
          {Object.keys(data.ordersByStatus || {}).length === 0 ? <span className="text-muted">No orders yet.</span> :
            Object.entries(data.ordersByStatus).map(([s, n]) => (
              <Badge key={s} bg={STATUS_BG[s]} className="me-2 text-capitalize">{s}: {n}</Badge>
            ))}
        </Card.Body></Card>
      </State>
    </>
  );
}
