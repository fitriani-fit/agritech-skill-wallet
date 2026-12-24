import { Table, Badge, Button } from "react-bootstrap";
import { FaTrash } from "react-icons/fa";
import api, { errMsg } from "../../api";
import useFetch from "../../hooks/useFetch";
import { useAuth } from "../../context/AuthContext";
import { State, PageTitle, Empty } from "../../components/Ui";
import { dateText } from "../../utils/format";

export default function AdminUsers() {
  const { user: me } = useAuth();
  const { data, loading, error, reload } = useFetch("/admin/users", null, []);

  const toggle = async (u) => {
    try {
      await api.put(`/admin/users/${u._id}/status`, { status: u.status === "active" ? "disabled" : "active" });
      reload();
    } catch (err) { alert(errMsg(err)); }
  };
  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name} and all of their farms, crops, ledger and debts?`)) return;
    try { await api.delete(`/admin/users/${u._id}`); reload(); } catch (err) { alert(errMsg(err)); }
  };

  return (
    <>
      <PageTitle title="Users" subtitle="Enable, disable or remove accounts" />
      <State loading={loading} error={error}>
        {data.length === 0 ? <Empty text="No users." /> : (
          <Table responsive hover className="bg-white rounded shadow-sm">
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {data.map((u) => (
                <tr key={u._id}>
                  <td className="fw-semibold">{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || "-"}</td>
                  <td><Badge bg={u.role === "admin" ? "dark" : "success"}>{u.role}</Badge></td>
                  <td>{dateText(u.createdAt)}</td>
                  <td><Badge bg={u.status === "active" ? "success" : "secondary"}>{u.status}</Badge></td>
                  <td className="text-end text-nowrap">
                    {u._id !== me._id && (
                      <>
                        <Button size="sm" variant="outline-secondary" className="me-1" onClick={() => toggle(u)}>{u.status === "active" ? "Disable" : "Enable"}</Button>
                        <Button size="sm" variant="outline-danger" onClick={() => remove(u)} aria-label="Delete"><FaTrash /></Button>
                      </>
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
