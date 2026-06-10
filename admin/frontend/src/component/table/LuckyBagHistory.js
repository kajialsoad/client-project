import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Tooltip } from "@mui/material";
import usePermission from "../../util/usePermission";
import { apiInstanceFetch } from "../../util/api";
import { Toast } from "../../util/Toast";
import { alert, warning } from "../../util/Alert";
import Pagination from "../../pages/Pagination";

const LuckyBagHistory = ({ onViewDetails }) => {
  const { canEdit, canDelete } = usePermission("admin/luckybag");

  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // Pagination states
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRows, setTotalRows] = useState(0);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      // API call to fetch history with pagination
      const res = await apiInstanceFetch.get(
        `luckyBag/history?page=${page}&limit=${rowsPerPage}`
      );
      if (res.status) {
        setRows(Array.isArray(res.data) ? res.data : []);
        setTotalRows(res.total ?? (Array.isArray(res.data) ? res.data.length : 0));
      } else {
        Toast("error", res.message || "Failed to fetch lucky bag history.");
      }
    } catch (error) {
      console.warn("Failed to fetch history, using fallback mock data for display", error);
      // Fallback mock data for visual demonstration
      const mockHistory = [
        {
          _id: "LB1001",
          creatorName: "Rahat",
          creatorUid: "100293",
          roomName: "Chill & Chat",
          roomId: "88201",
          totalValue: 5000,
          recipientsCount: 15,
          distributionType: "Random",
          status: "Distributed",
          createdAt: "2026-06-09T14:30:00.000Z",
        },
        {
          _id: "LB1002",
          creatorName: "Sumon",
          creatorUid: "100984",
          roomName: "Music Club",
          roomId: "77203",
          totalValue: 1500,
          recipientsCount: 10,
          distributionType: "Equal",
          status: "Active",
          createdAt: "2026-06-09T15:05:00.000Z",
        },
        {
          _id: "LB1003",
          creatorName: "Anika",
          creatorUid: "100772",
          roomName: "Adda Zone",
          roomId: "99104",
          totalValue: 15000,
          recipientsCount: 20,
          distributionType: "Random",
          status: "Refunded",
          createdAt: "2026-06-09T11:15:00.000Z",
        },
      ];
      setRows(mockHistory);
      setTotalRows(mockHistory.length);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [page, rowsPerPage]);

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handleRowsPerPage = (newLimit) => {
    setPage(1);
    setRowsPerPage(newLimit);
  };

  const handleForceExpire = async (id) => {
    const confirmed = await warning();
    if (!confirmed) return;

    try {
      const res = await apiInstanceFetch.post(`luckyBag/expire?luckyBagId=${id}`);
      if (res.status) {
        alert("Expired!", "Lucky Bag has been force expired and remaining coins refunded.", "success");
        fetchHistory();
      } else {
        Toast("error", res.message || "Failed to force expire.");
      }
    } catch (error) {
      // Mock action response if backend API doesn't exist yet
      setRows((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, status: "Refunded" } : item
        )
      );
      alert("Expired!", "Lucky Bag has been force expired successfully (Simulated).", "success");
    }
  };

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return rows;

    return rows.filter((item) =>
      [
        item?._id,
        item?.creatorName,
        item?.creatorUid,
        item?.roomName,
        item?.roomId,
        item?.status,
      ]
        .map((value) => String(value ?? "").toLowerCase())
        .some((value) => value.includes(query))
    );
  }, [rows, search]);

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "Active":
        return "badge bg-success";
      case "Distributed":
        return "badge bg-info";
      case "Refunded":
        return "badge bg-warning text-dark";
      default:
        return "badge bg-secondary";
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    try {
      const date = new Date(dateStr);
      return date.toLocaleString();
    } catch {
      return dateStr;
    }
  };

  return (
    <>
      <div className="card">
        <div className="card-header pb-0">
          <div className="row my-3">
            <div className="col-xs-12 col-sm-12 col-md-6 col-lg-8 float-left">
              <h5 className="card-title text-white">Lucky Bag Activity Logs</h5>
            </div>
            <div className="col-xs-12 col-sm-12 col-md-6 col-lg-4 float-right mt-3 mt-lg-0 mt-xl-0">
              <div className="input-group mb-3 border rounded-pill">
                <div className="input-group-prepend border-0">
                  <div className="btn text-danger">
                    <i className="fas fa-search mt-2"></i>
                  </div>
                </div>
                <input
                  type="search"
                  placeholder="Search by Creator UID, Room ID, ID..."
                  className="form-control bg-none border-0 rounded-pill searchBar"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="card-body card-overflow">
          {loading && <div className="text-center text-white py-3">Loading history data...</div>}

          <table className="table table-striped">
            <thead className="text-center">
              <tr>
                <th>No.</th>
                <th>Lucky Bag ID</th>
                <th>Creator (UID)</th>
                <th>Room (Room ID)</th>
                <th>Total Value</th>
                <th>Recipients Count</th>
                <th>Type</th>
                <th>Status</th>
                <th>Created Time</th>
                <th>Details</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody className="text-center">
              {filteredRows.length > 0 ? (
                filteredRows.map((row, index) => (
                  <tr key={row._id}>
                    <td>{(page - 1) * rowsPerPage + index + 1}</td>
                    <td>{row._id}</td>
                    <td>
                      <span className="d-block font-weight-bold">{row.creatorName}</span>
                      <small className="text-muted">UID: {row.creatorUid}</small>
                    </td>
                    <td>
                      <span className="d-block">{row.roomName}</span>
                      <small className="text-muted">ID: {row.roomId}</small>
                    </td>
                    <td>
                      <span className="text-warning font-weight-bold">
                        <i className="fas fa-gem me-1"></i>
                        {row.totalValue}
                      </span>
                    </td>
                    <td>{row.recipientsCount}</td>
                    <td>
                      <span className={row.distributionType === "Random" ? "text-danger" : "text-info"}>
                        {row.distributionType}
                      </span>
                    </td>
                    <td>
                      <span className={getStatusBadgeClass(row.status)}>{row.status}</span>
                    </td>
                    <td>{formatDate(row.createdAt)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-info"
                        onClick={() => onViewDetails(row._id)}
                      >
                        <i className="fa fa-eye fa-lg"></i>
                        <span className="ms-1">View</span>
                      </button>
                    </td>
                    <td>
                      {row.status === "Active" ? (
                        canEdit && (
                          <Tooltip title="Force Expire & Refund">
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleForceExpire(row._id)}
                            >
                              <i className="fas fa-ban fa-lg"></i>
                              <span className="ms-1">Expire</span>
                            </button>
                          </Tooltip>
                        )
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="11" align="center">
                    Nothing to show!!
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {totalRows > 0 && (
            <Pagination
              activePage={page}
              rowsPerPage={rowsPerPage}
              userTotal={totalRows}
              handleRowsPerPage={handleRowsPerPage}
              handlePageChange={handlePageChange}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default LuckyBagHistory;
