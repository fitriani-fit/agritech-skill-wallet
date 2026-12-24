import { Row, Card, Alert, Table, ProgressBar, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaTractor, FaSeedling, FaWallet, FaHandHoldingUsd } from "react-icons/fa";
import useFetch from "../../hooks/useFetch";
import { useAuth } from "../../context/AuthContext";
import { State, PageTitle, StatCard, Empty } from "../../components/Ui";
import { money, dateText } from "../../utils/format";

export default function Home() {
  const { user } = useAuth();
  const farms = useFetch("/farms", null, []);
  const crops = useFetch("/crops", null, []);
  const ledger = useFetch("/ledger/summary", null, {});
  const debts = useFetch("/debts/summary", null, {});

  const loading = farms.loading || crops.loading || ledger.loading || debts.loading;
  const error = farms.error || crops.error || ledger.error || debts.error;
  const growing = (crops.data || []).filter((c) => c.status === "growing").sort((a, b) => new Date(a.harvestDate) - new Date(b.harvestDate));

  return (
    <>
      <PageTitle title={`Welcome, ${user.name}`} subtitle="Your farm at a glance" />
      <State loading={loading} error={error}>
        {debts.data?.overdueCount > 0 && (
          <Alert variant="warning">
            You have <strong>{debts.data.overdueCount}</strong> overdue debt(s). <Link to="/debts">Open Debt Book</Link>
          </Alert>
        )}
        <Row>
          <StatCard label="Farms" value={farms.data?.length || 0} icon={<FaTractor />} />
          <StatCard label="Crops growing" value={growing.length} icon={<FaSeedling />} />
          <StatCard
            label="Profit / loss (all time)"
            value={money(ledger.data?.profit)}
            icon={<FaWallet />}
            variant={ledger.data?.profit < 0 ? "#c62828" : undefined}
          />
          <StatCard label="I still owe" value={money(debts.data?.totalOwe)} icon={<FaHandHoldingUsd />} />
        </Row>
        <Card className="mb-3">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h5 className="mb-0">Upcoming harvests</h5>
              <Button as={Link} to="/crops" size="sm" variant="outline-agri">All crops</Button>
            </div>
            {growing.length === 0 ? (
              <Empty text="No crops growing yet. Add a farm and a crop to start." />
            ) : (
              <Table responsive hover size="sm" className="mb-0">
                <thead><tr><th>Crop</th><th>Farm</th><th>Harvest</th><th style={{ minWidth: 160 }}>Progress</th></tr></thead>
                <tbody>
                  {growing.slice(0, 5).map((c) => (
                    <tr key={c._id}>
                      <td>{c.name}</td>
                      <td>{c.farm?.name}</td>
                      <td>{dateText(c.harvestDate)} <small className="text-muted">({c.progress.daysToHarvest} days)</small></td>
                      <td><ProgressBar now={c.progress.percent} label={`${c.progress.percent}%`} /></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card.Body>
        </Card>
      </State>
    </>
  );
}
