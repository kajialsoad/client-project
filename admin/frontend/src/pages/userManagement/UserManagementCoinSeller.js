import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import PhoneSimulator from "../PhoneSimulator";
import { resolveMediaUrl } from "../../util/Config";
import Pagination from "../Pagination";
import {
  deleteCoinSeller,
  getCoinSeller,
} from "../../store/coinSeller/action";

const mapCoinSeller = (item) => ({
  id: item._id,
  name: item.user?.name || "-",
  profileId: String(item.uniqueId || item.user?.uniqueId || ""),
  phoneNumber: item.mobileNumber || "",
  totalCoin: Number(item.coin || 0),
  spendCoin: Number(item.spendCoin || 0),
  status: item.isActive ? "Active" : "Disabled",
  image: item.user?.image ? resolveMediaUrl(item.user.image) : null,
  role: "coinseller",
  raw: item,
});

const UserManagementCoinSeller = () => {
  const dispatch = useDispatch();
  const { coinSeller, total } = useSelector((state) => state.coinSeller);
  const [search, setSearch] = useState("");
  const [searchValue, setSearchValue] = useState("ALL");
  const [activePage, setActivePage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [viewingUser, setViewingUser] = useState(null);

  const loadSellers = useCallback(() => {
    dispatch(getCoinSeller(activePage, rowsPerPage, searchValue));
  }, [dispatch, activePage, rowsPerPage, searchValue]);

  useEffect(() => {
    loadSellers();
  }, [loadSellers]);

  const data = (coinSeller || []).map(mapCoinSeller);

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
                  Coin Seller Management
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
                      Coin Seller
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
                  <h4 className="text-light m-0">COIN SELLERS</h4>
                </div>
                <div className="col-12 col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
                  <div className="input-group border rounded-pill" style={{ maxWidth: "320px" }}>
                    <input
                      type="search"
                      placeholder="Search Coin Seller..."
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
                    <th>USER ID</th>
                    <th>PHONE</th>
                    <th>BALANCE COIN</th>
                    <th>SPEND COIN</th>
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
                          {Number(item.totalCoin || 0).toLocaleString()}
                        </td>
                        <td>{Number(item.spendCoin || 0).toLocaleString()}</td>
                        <td>
                          <span className={`badge ${item.status === "Active" ? "bg-success" : "bg-secondary"}`}>
                            {item.status}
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
                                dispatch(deleteCoinSeller(item.id));
                                setTimeout(loadSellers, 400);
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
                                  profileId: `CSL${item.profileId}`,
                                  totalSellerCoin: item.totalCoin,
                                  role: "coinseller",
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
                      <td colSpan="7" className="text-center text-muted py-5">
                        No Coin Sellers Found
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

export default UserManagementCoinSeller;
