import React, { useState, useEffect } from "react";
import { useDispatch, useSelector, connect } from "react-redux";
import { Link } from "react-router-dom";
import { TablePagination, Tooltip } from "@mui/material";
import dayjs from "dayjs";
import { baseURL } from "../../../util/Config";
import noImage from "../../../assets/images/noImage.png";
import { getComplain, solvedComplain } from "../../../store/complain/action";
import { OPEN_COMPLAIN_DIALOG } from "../../../store/complain/types";
import ComplainDetails from "../../dialog/ComplainDetails";

import Male from "../../../assets/images/male.png"

const TablePaginationActions = React.lazy(() => import("../TablePagination"));

const ComplainRequest = (props) => {
  const dispatch = useDispatch();

  const [type, setType] = useState(() => {
    return localStorage.getItem('complainRequestTab') || "Pending"
  });
  const [data, setData] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleTabChange = (newType) => {
    setType(newType);
    localStorage.setItem('complainRequestTab', newType);
  };

  useEffect(() => {
    dispatch(getComplain(type.toLowerCase()));
  }, [dispatch, type]);

  const complain = useSelector((state) => state.complain.complain);


  useEffect(() => {
    setData(complain);
  }, [complain]);

  // ... rest of the handlers (handleChangePage, handleChangeRowsPerPage, handleSearch, etc.)

  const handleSolvedComplain = (id) => {

    props.solvedComplain(id);
  };

  const handleViewComplainDetail = (data) => {
    dispatch({ type: OPEN_COMPLAIN_DIALOG, payload: data });
  };

  return (
    <>
      <div className="page-title">
        <div className="row">
          <div className="col-12 col-md-6 order-md-1 order-last">
            <h3 className="mb-3 text-white">Complain Request</h3>
          </div>
          <div className="col-12 col-md-6 order-md-2 order-first">
            <nav aria-label="breadcrumb" className="breadcrumb-header float-start float-lg-end">
              <ol className="breadcrumb">
                <li className="breadcrumb-item">
                  <Link to="/admin/dashboard" className="text-danger">Dashboard</Link>
                </li>
                <li className="breadcrumb-item active" aria-current="page">Complain Request</li>
              </ol>
            </nav>
          </div>
        </div>
      </div>
      <div className="row">
        <div className="col-12">
          <div className="my-2">
            <button
              type="button"
              className={`btn btn-sm ${type === "Pending" ? "btn-info" : "disabledBtn"}`}
              onClick={() => handleTabChange("Pending")}
            >
              <span className="">Pending</span>
            </button>
            <button
              type="button"
              className={`btn btn-sm ${type === "Solved" ? "btn-danger" : "disabledBtn"} ms-3`}
              onClick={() => handleTabChange("Solved")}
            >
              <span className="">Solved</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="card-body card-overflow">
        {/* <div className="d-sm-flex align-items-center justify-content-between mb-4"></div> */}

        <table className="table table-striped table-hover align-middle">
          <thead>
            <tr>
              <th>No.</th>
              <th>Buyer</th>
              <th>Target Seller</th>
              <th>Dispute / TrxID</th>
              <th>Buyer Proof</th>
              <th>Seller Status & Proof</th>
              <th>CreatedAt</th>
              <th>Solved</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? (
              (rowsPerPage > 0
                ? data.slice(
                  page * rowsPerPage,
                  page * rowsPerPage + rowsPerPage
                )
                : data
              ).map((data, index) => {
                const isSolved = data.solved || data.status === "RESOLVED";
                const isSellerReplied = data.status === "SELLER_REPLIED";
                const buyerImg = data?.image ? (data.image.startsWith("http") ? data.image : baseURL + (data.image.startsWith("/") ? data.image : "/" + data.image)) : null;
                const sellerProofImg = data?.sellerProofImage ? (data.sellerProofImage.startsWith("http") ? data.sellerProofImage : baseURL + (data.sellerProofImage.startsWith("/") ? data.sellerProofImage : "/" + data.sellerProofImage)) : null;

                return (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>
                      <div className="d-flex align-items-center">
                        <img
                          height="42px"
                          width="42px"
                          alt="buyer"
                          src={data?.userId?.image ? data?.userId?.image : Male}
                          style={{
                            boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                            border: "1.5px solid #0d6efd",
                            borderRadius: "50%",
                            objectFit: "cover",
                          }}
                        />
                        <div className="ms-2">
                          <div className="fw-bold" style={{ fontSize: "12px" }}>{data?.userId?.name || "User"}</div>
                          <div className="text-muted" style={{ fontSize: "10.5px" }}>ID: {data?.userId?.uniqueId || "N/A"}</div>
                        </div>
                      </div>
                    </td>

                    <td>
                      {data?.sellerUser ? (
                        <div>
                          <div className="fw-bold text-dark" style={{ fontSize: "12px" }}>
                            {data.sellerUser.name || "Seller"}
                          </div>
                          <span className="badge bg-secondary" style={{ fontSize: "9px" }}>
                            {data.sellerRole === "direct_seller" ? "Direct Seller" : "Coin Seller"}
                          </span>
                          <div className="text-muted" style={{ fontSize: "10px" }}>ID: {data.sellerUser.uniqueId || data.sellerId || "N/A"}</div>
                        </div>
                      ) : data?.sellerId ? (
                        <div>
                          <span className="badge bg-warning text-dark" style={{ fontSize: "10px" }}>
                            Seller ID: {data.sellerId}
                          </span>
                        </div>
                      ) : (
                        <span className="badge bg-light text-muted" style={{ fontSize: "10px" }}>General Support</span>
                      )}
                    </td>

                    <td style={{ maxWidth: "220px" }}>
                      <div className="fw-semibold text-danger" style={{ fontSize: "11.5px" }}>
                        {data?.reason || data?.message || "-"}
                      </div>
                      {data?.trxId && (
                        <div className="text-primary font-monospace fw-bold" style={{ fontSize: "10.5px" }}>
                          Trx: {data.trxId} {data.amount ? `(৳${data.amount})` : ""}
                        </div>
                      )}
                      {data?.contact && (
                        <div className="text-muted" style={{ fontSize: "10px" }}>Contact: {data.contact}</div>
                      )}
                    </td>

                    <td>
                      {buyerImg ? (
                        <a href={buyerImg} target="_blank" rel="noreferrer" title="Click to view full screenshot">
                          <img
                            height="42px"
                            width="42px"
                            alt="buyer proof"
                            src={buyerImg}
                            style={{
                              borderRadius: "6px",
                              border: "1.5px solid #0d6efd",
                              objectFit: "cover",
                            }}
                          />
                        </a>
                      ) : (
                        <span className="text-muted" style={{ fontSize: "11px" }}>None</span>
                      )}
                    </td>

                    <td>
                      {isSolved ? (
                        <span className="badge bg-success" style={{ fontSize: "10px" }}>Solved ✅</span>
                      ) : isSellerReplied ? (
                        <div>
                          <span className="badge bg-info text-dark" style={{ fontSize: "10px" }}>
                            Replied with Proof 📸
                          </span>
                          {sellerProofImg && (
                            <div className="mt-1">
                              <a href={sellerProofImg} target="_blank" rel="noreferrer">
                                <img
                                  height="36px"
                                  width="36px"
                                  alt="seller proof"
                                  src={sellerProofImg}
                                  style={{
                                    borderRadius: "6px",
                                    border: "1.5px solid #198754",
                                    objectFit: "cover",
                                  }}
                                />
                              </a>
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="badge bg-warning text-dark" style={{ fontSize: "10px" }}>
                          Awaiting Seller ⏳
                        </span>
                      )}
                    </td>

                    <td style={{ fontSize: "11px", color: "#6c757d" }}>
                      {dayjs(data.createdAt).format("DD MMM, YYYY")}
                    </td>

                    <td>
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={data.solved}
                          onChange={() => handleSolvedComplain(data._id)}
                        />
                        <span className="slider">
                          <p
                            style={{
                              fontSize: 12,
                              marginLeft: `${data.solved ? "5px" : "35px"}`,
                              color: "#000",
                              marginTop: "6px",
                            }}
                          >
                            {data.solved ? "Yes" : "No"}
                          </p>
                        </span>
                      </label>
                    </td>

                    <td>
                      <Tooltip title="View Complete Dispute & Evidence">
                        <button
                          type="button"
                          className="btn btn-sm btn-info"
                          onClick={() => handleViewComplainDetail(data)}
                          style={{ borderRadius: "6px" }}
                        >
                          <i className="fas fa-search-plus"></i> View
                        </button>
                      </Tooltip>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="9" align="center" className="py-4 text-muted">
                  No dispute or complaint records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {/* <div className="card">
     
        <div className="card-body card-overflow">
          <table className="table table-striped">
            <thead className="text-center">
              <tr>
                <th>No.</th>
                <th>User</th>
                <th>Complain Image</th>

              </tr>
            </thead>
            <tbody className="text-center">
              {complain?.length > 0 ? (
                complain?.map((data, index) => {
                  return (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td className="d-flex align-items-center justify-content-center">
                        <img
                          height="50px"
                          width="50px"
                          alt="app"
                          src={data?.userId?.image ? data?.userId?.image : Male}
                          style={{
                            boxShadow: "0 5px 15px 0 rgb(105 103 103 / 0%)",
                            border: "2px solid #fff",
                            borderRadius: 10,
                            objectFit: "cover",
                            display: "block",
                          }}
                          className=""
                        />
                        <span className="ms-2 d-flex align-items-center">
                          {data?.userId?.name}
                        </span>
                      </td>

                      <td className="">
                        <img
                          height="50px"
                          width="50px"
                          alt="app"
                          src={data?.image ? data?.image : Male}
                          style={{
                            boxShadow: "0 5px 15px 0 rgb(105 103 103 / 0%)",
                            border: "2px solid #fff",
                            borderRadius: 10,
                            objectFit: "cover",
                            display: "block",
                          }}
                          className=""
                        />
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="10" align="center">
                    Nothing to show!!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div> */}
      <ComplainDetails />
    </>
  );
};

export default connect(null, { getComplain, solvedComplain })(ComplainRequest); 