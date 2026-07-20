import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PhoneSimulator from "../PhoneSimulator";
import Pagination from "../Pagination";
import {
  backfillHostProfiles,
  getHostProfiles,
} from "../../store/managementAccount/action";
import { handleBlockUnblockSwitch } from "../../store/user/action";
import { useDispatch, useSelector } from "react-redux";

const mapProfile = (profile, rCoinRate = 20) => {
  const user = profile.user || {};
  const agency = profile.agency || {};
  const hostCoin = Number(user.rCoin || user.currentCoin || 0);
  return {
    id: user._id || profile._id,
    profileId: String(user.uniqueId || ""),
    name: user.name || user.username || "-",
    agencyName: agency.name || "—",
    agencyId: String(agency.agencyCode || "—"),
    hostDollar: Number((hostCoin / (rCoinRate || 20)).toFixed(2)),
    hostCoin,
    roomType: profile.roomType,
    joinedDate: profile.joinedAt || profile.createdAt
      ? new Date(profile.joinedAt || profile.createdAt).toISOString().split("T")[0]
      : "—",
    image: user.image || null,
    role: "host",
    raw: profile,
  };
};

const UserManagementHost = () => {
  const dispatch = useDispatch();
  const setting = useSelector((state) => state.setting?.setting);
  const rCoinRate = Number(setting?.rCoinForCashOut || 20);

  const [search, setSearch] = useState("");
  const [searchValue, setSearchValue] = useState("ALL");
  const [activePage, setActivePage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [viewingUser, setViewingUser] = useState(null);
  const [roomTab, setRoomTab] = useState("live");
  const [hosts, setHosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const roomType = roomTab === "live" ? 0 : 1;

  const loadHosts = useCallback(async () => {
    setLoading(true);
    const result = await getHostProfiles({
      roomType,
      search: searchValue,
      page: activePage,
      limit: rowsPerPage,
    });
    if (!(result.data || []).length && activePage === 1) {
      await backfillHostProfiles();
      const again = await getHostProfiles({
        roomType,
        search: searchValue,
        page: activePage,
        limit: rowsPerPage,
      });
      setHosts(again.data || []);
      setTotal(again.total || 0);
    } else {
      setHosts(result.data || []);
      setTotal(result.total || 0);
    }
    setLoading(false);
  }, [roomType, searchValue, activePage, rowsPerPage]);

  useEffect(() => {
    loadHosts();
  }, [loadHosts]);

  const data = hosts.map((h) => mapProfile(h, rCoinRate));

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
                  Host Management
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
                      Host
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
                  <h4 className="text-light m-0">HOST USERS</h4>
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
                      placeholder="Search Host..."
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
              {loading ? (
                <div className="text-center text-muted py-5">Loading...</div>
              ) : (
                <table className="table table-striped mt-2 text-center align-middle">
                  <thead>
                    <tr>
                      <th>NAME</th>
                      <th>PROFILE ID</th>
                      <th>AGENCY</th>
                      <th>AGENCY CODE</th>
                      <th>HOST COIN</th>
                      <th>DOLLAR</th>
                      <th>JOINED</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.length ? (
                      data.map((item) => (
                        <tr key={`${item.id}-${item.roomType}`}>
                          <td>{item.name}</td>
                          <td style={{ fontWeight: 700, color: "#3867d6" }}>{item.profileId}</td>
                          <td>{item.agencyName}</td>
                          <td>{item.agencyId}</td>
                          <td className="text-danger" style={{ fontWeight: 600 }}>
                            {item.hostCoin.toLocaleString()}
                          </td>
                          <td className="text-success">${item.hostDollar.toFixed(2)}</td>
                          <td>{item.joinedDate}</td>
                          <td>
                            <div className="d-flex justify-content-center gap-1">
                              <button
                                className="btn btn-sm"
                                style={{ backgroundColor: "#06d6a0", color: "#fff", width: 32, height: 32 }}
                                onClick={() => setViewingUser(item)}
                              >
                                <i className="fas fa-eye"></i>
                              </button>
                              <button
                                className="btn btn-sm"
                                style={{ backgroundColor: "#ff4d4d", color: "#fff", width: 32, height: 32 }}
                                onClick={() => dispatch(handleBlockUnblockSwitch(item.id))}
                              >
                                <i className="fas fa-ban"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8" className="text-center text-muted py-5">
                          No Hosts Found for {roomTab === "live" ? "Live" : "Voice"}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              <Pagination
                activePage={activePage}
                rowsPerPage={rowsPerPage}
                userTotal={total}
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

export default UserManagementHost;
