import React, { useEffect, useState } from "react";
import { Toast } from "../../util/Toast";
import axios from "axios";
import dayjs from "dayjs";

const ROLE_LABEL = {
  host: "Host",
  agency: "Agency",
  bd: "BD",
  sub_admin: "Sub Admin",
  country_manager: "Country Manager",
};

/**
 * Audit view of every commission credit: room gift shares for the hierarchy and
 * salary payouts released from settlements.
 */
const CommissionLedger = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState("");
  const [role, setRole] = useState("");

  useEffect(() => {
    fetchRows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, role]);

  const fetchRows = async () => {
    setLoading(true);
    try {
      const params = {};
      if (source) params.source = source;
      if (role) params.role = role;
      const res = await axios.get("roleEarning/adminList", { params });
      const body = res?.data ?? res;
      if (body.status) {
        setRows(body.data || []);
      } else {
        Toast("error", body.message || "Failed to load commission ledger");
      }
    } catch (error) {
      Toast("error", error.message || "Error loading commission ledger");
    } finally {
      setLoading(false);
    }
  };

  const totalCoin = rows.reduce((sum, row) => sum + Number(row.coin || 0), 0);

  return (
    <div className="mainTable">
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
        <h4 className="mb-2">
          Commission Ledger ({rows.length}) · {totalCoin.toLocaleString()} coins
        </h4>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <select
            className="form-select form-select-sm"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            style={{ width: "auto" }}
          >
            <option value="">All Sources</option>
            <option value="GIFT">Room gift</option>
            <option value="SETTLEMENT">Salary settlement</option>
          </select>
          <select
            className="form-select form-select-sm"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{ width: "auto" }}
          >
            <option value="">All Roles</option>
            <option value="host">Host</option>
            <option value="agency">Agency</option>
            <option value="bd">BD</option>
            <option value="sub_admin">Sub Admin</option>
            <option value="country_manager">Country Manager</option>
          </select>
          <button className="btn btn-sm btn-outline-secondary" onClick={fetchRows}>
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center p-5">Loading...</div>
      ) : rows.length === 0 ? (
        <div className="text-center p-5 text-muted">
          No commission credited yet. Set the BD / Sub Admin / Country Manager percentages in
          Settings for room gifts, and the shares on each salary rule for settlement payouts.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-hover align-middle">
            <thead>
              <tr>
                <th>Earner</th>
                <th>Role</th>
                <th>Source</th>
                <th>Host</th>
                <th>Room</th>
                <th>Base</th>
                <th>Share</th>
                <th>Coins</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row._id}>
                  <td>
                    {row.account?.name || row.agency?.name || row.hostUser?.name || "-"}
                    {row.account?.profileId ? (
                      <div className="text-muted" style={{ fontSize: "11px" }}>
                        {row.account.profileId}
                      </div>
                    ) : row.agency?.agencyCode ? (
                      <div className="text-muted" style={{ fontSize: "11px" }}>
                        Code {row.agency.agencyCode}
                      </div>
                    ) : null}
                  </td>
                  <td>{ROLE_LABEL[row.role] || row.role}</td>
                  <td>{row.source === "GIFT" ? "Room gift" : "Salary"}</td>
                  <td>
                    {row.hostUser?.name || "-"}
                    {row.hostUser?.uniqueId ? (
                      <div className="text-muted" style={{ fontSize: "11px" }}>
                        {row.hostUser.uniqueId}
                      </div>
                    ) : null}
                  </td>
                  <td>{row.roomType === 1 ? "Voice" : "Live"}</td>
                  <td>{Number(row.baseAmount || 0).toLocaleString()}</td>
                  <td>{row.sharePercent ? `${row.sharePercent}%` : "-"}</td>
                  <td className="fw-bold text-success">
                    +{Number(row.coin || 0).toLocaleString()}
                  </td>
                  <td>{row.createdAt ? dayjs(row.createdAt).format("DD MMM YYYY HH:mm") : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CommissionLedger;
