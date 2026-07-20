import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import PhoneSimulator from "../PhoneSimulator";
import Pagination from "../Pagination";
import { getAgency, enableDisableAgency } from "../../store/agency/action";

const mapAgency = (agency, rCoinRate = 20) => {
  const totalHostCoin = Number(
    agency.roomType === 1
      ? agency.currentVoiceHostCoin || agency.currentHostCoin || 0
      : agency.currentLiveHostCoin || agency.currentHostCoin || agency.rCoin || 0
  );
  return {
    id: agency._id,
    name: agency.name || "-",
    profileId: String(agency.agencyCode || agency.uniqueId || ""),
    bdName: agency.bd?.name || "—",
    bdId: agency.bd?.profileId || "—",
    phoneNumber: agency.mobile || "",
    totalHost: Number(agency.totalHost || 0),
    totalHostCoin,
    roomType: agency.roomType ?? 0,
    dollar: Number((totalHostCoin / (rCoinRate || 20)).toFixed(2)),
    joinedDate: agency.createdAt
      ? new Date(agency.createdAt).toISOString().split("T")[0]
      : "—",
    image: agency.image || agency.user?.image || null,
    isActive: agency.isActive !== false,
    role: "agency",
    raw: agency,
  };
};

const UserManagementAgency = () => {
  const dispatch = useDispatch();
  const { agency, total } = useSelector((state) => state.agency);
  const setting = useSelector((state) => state.setting?.setting);
  const rCoinRate = Number(setting?.rCoinForCashOut || 20);

  const [search, setSearch] = useState("");
  const [searchValue, setSearchValue] = useState("ALL");
  const [activePage, setActivePage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [viewingUser, setViewingUser] = useState(null);
  const [roomTab, setRoomTab] = useState("live");

  const roomType = roomTab === "live" ? 0 : 1;

  const loadAgencies = useCallback(() => {
    dispatch(getAgency(activePage, rowsPerPage, searchValue, roomType));
  }, [dispatch, activePage, rowsPerPage, searchValue, roomType]);

  useEffect(() => {
    loadAgencies();
  }, [loadAgencies]);

  const data = (agency || []).map((item) => mapAgency(item, rCoinRate));

  if (viewingUser) {
    return (
      <PhoneSimulator
        user={viewingUser}
        onBack={() => setViewingUser(null)}
        onUpdateUser={(updatedUser) => setViewingUser(updatedUser)}
      />
    );
  }

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3 className="mb-3 text-light" style={{ color: "#e4eeff" }}>
                  Agency Management
                </h3>
              </div>
              <div className="col-12 col-md-6 order-md-2 order-first">
                <nav aria-label="breadcrumb" className="breadcrumb-header float-start float-lg-end">
                  <ol className="breadcrumb">
                    <li className="breadcrumb-item">
                      <Link to="/admin/dashboard" className="text-danger">
                        Dashboard
                      </Link>
                    </li>
                    <li className="breadcrumb-item active" aria-current="page">
                      Agency
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          <div className="card" id="card">
            <div className="card-header pb-0">
              <div className="row my-3 align-items-center">
                <div className="col-12 col-md-4">
                  <h4 className="text-light m-0">AGENCIES</h4>
                  <div className="btn-group mt-2">
                    <button
                      className={`btn btn-sm ${roomTab === "live" ? "btn-primary" : "btn-outline-primary"}`}
                      onClick={() => {
                        setActivePage(1);
                        setRoomTab("live");
                      }}
                    >
                      Live
                    </button>
                    <button
                      className={`btn btn-sm ${roomTab === "voice" ? "btn-primary" : "btn-outline-primary"}`}
                      onClick={() => {
                        setActivePage(1);
                        setRoomTab("voice");
                      }}
                    >
                      Voice
                    </button>
                  </div>
                </div>
                <div className="col-12 col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
                  <div className="input-group border rounded-pill" style={{ maxWidth: "320px" }}>
                    <input
                      type="search"
                      placeholder="Search Agency..."
                      className="form-control bg-none border-0 rounded-pill searchBar text-white"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          setActivePage(1);
                          setSearchValue(search.trim() || "ALL");
                        }
                      }}
                    />
                    <div className="input-group-prepend border-0">
                      <div
                        className="btn text-danger"
                        onClick={() => {
                          setActivePage(1);
                          setSearchValue(search.trim() || "ALL");
                        }}
                      >
                        <i className="fas fa-search mt-1"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card-body card-overflow pt-0">
              <table className="table table-striped mt-2 text-center align-middle">
                <thead>
                  <tr>
                    <th>NAME</th>
                    <th>AGENCY CODE</th>
                    <th>PHONE</th>
                    <th>HOST COIN</th>
                    <th>DOLLAR</th>
                    <th>JOINED DATE</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {data.length > 0 ? (
                    data.map((item) => (
                      <tr key={item.id}>
                        <td style={{ fontWeight: "700" }}>{item.name}</td>
                        <td style={{ color: "#3867d6", fontWeight: "700" }}>{item.profileId}</td>
                        <td>{item.phoneNumber || "—"}</td>
                        <td className="text-danger" style={{ fontWeight: "600" }}>
                          {Number(item.totalHostCoin || 0).toLocaleString()}
                        </td>
                        <td className="text-success" style={{ fontWeight: "600" }}>
                          ${Number(item.dollar || 0).toFixed(2)}
                        </td>
                        <td>{item.joinedDate}</td>
                        <td>
                          <span className={`badge ${item.isActive ? "bg-success" : "bg-secondary"}`}>
                            {item.isActive ? "Active" : "Disabled"}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex justify-content-center gap-1">
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{
                                backgroundColor: "#ffa801",
                                color: "#fff",
                                width: "32px",
                                height: "32px",
                                borderRadius: "4px",
                              }}
                              title="Enable / Disable"
                              onClick={() => {
                                dispatch(enableDisableAgency(item.id));
                                setTimeout(loadAgencies, 400);
                              }}
                            >
                              <i className="fas fa-power-off"></i>
                            </button>
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{
                                backgroundColor: "#06d6a0",
                                color: "#fff",
                                width: "32px",
                                height: "32px",
                                borderRadius: "4px",
                              }}
                              onClick={() =>
                                setViewingUser({
                                  ...item,
                                  profileId: `AGE${item.profileId}`,
                                  role: "agency",
                                })
                              }
                            >
                              <i className="fas fa-eye"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className="text-center text-muted py-5">
                        No Agencies Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <Pagination
                activePage={activePage}
                rowsPerPage={rowsPerPage}
                userTotal={total || 0}
                handlePageChange={setActivePage}
                handleRowsPerPage={(value) => {
                  setActivePage(1);
                  setRowsPerPage(value);
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserManagementAgency;
