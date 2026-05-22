import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Tooltip } from "@mui/material";

// Alerts
import { alert, warning } from "../../util/Alert";
import usePermission from "../../util/usePermission";

// Images & Pagination
import noImage from "../../assets/images/noImage.png";
import icGift from "../../assets/images/ic_gift.png";
import Pagination from "../../pages/Pagination";

// Dialog
import FriendDialog from "../dialog/FriendDialog";

const FriendTable = () => {
  const { canCreate, canEdit, canDelete } = usePermission("admin/friend");

  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [activePage, setActivePage] = useState(1);
  const [searchVal, setSearchVal] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState(null);

  // Initialize and load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("friend_levels");
    if (stored) {
      const parsed = JSON.parse(stored);
      setData(parsed);
      setFilteredData(parsed);
    } else {
      // Mock data matching similar structure as Couple Management
      const initialMock = [
        {
          _id: "fr_lv1",
          name: "LV 1",
          target: 1000,
          validity: 30,
          coin: 0,
          image: icGift,
          gifts: [
            { type: "Frame", image: null, validity: "7" }
          ]
        },
        {
          _id: "fr_lv2",
          name: "Level 2",
          target: 20000,
          validity: 60,
          coin: 0,
          image: null,
          gifts: [
            { type: "Medal", image: null, validity: "30" }
          ]
        }
      ];
      localStorage.setItem("friend_levels", JSON.stringify(initialMock));
      setData(initialMock);
      setFilteredData(initialMock);
    }
  }, []);

  // Handle Search
  useEffect(() => {
    if (searchVal.trim()) {
      const value = searchVal.trim().toUpperCase();
      const filtered = data.filter((item) => {
        return (
          item.name?.toUpperCase().indexOf(value) > -1 ||
          item.target?.toString().indexOf(value) > -1
        );
      });
      setFilteredData(filtered);
    } else {
      setFilteredData(data);
    }
    setActivePage(1);
    setPage(1);
  }, [searchVal, data]);

  const handlePageChange = (pageNumber) => {
    setActivePage(pageNumber);
    setPage(pageNumber);
  };

  const handleRowsPerPage = (value) => {
    setActivePage(1);
    setRowsPerPage(value);
  };

  const handleOpen = () => {
    setSelectedLevel(null);
    setDialogOpen(true);
  };

  const handleEdit = (level) => {
    setSelectedLevel(level);
    setDialogOpen(true);
  };

  const handleDelete = (levelId) => {
    const confirm = warning();
    confirm
      .then((isDeleted) => {
        if (isDeleted) {
          const updated = data.filter((item) => item._id !== levelId);
          setData(updated);
          localStorage.setItem("friend_levels", JSON.stringify(updated));
          alert("Deleted!", "Friend Level has been deleted!", "success");
        }
      })
      .catch((err) => console.log(err));
  };

  const handleSave = (savedLevel) => {
    let updated;
    const exists = data.some((item) => item._id === savedLevel._id);

    if (exists) {
      // Edit
      updated = data.map((item) =>
        item._id === savedLevel._id ? savedLevel : item
      );
      alert("Updated!", "Friend Level has been updated successfully!", "success");
    } else {
      // Create
      updated = [...data, savedLevel];
      alert("Created!", "Friend Level has been created successfully!", "success");
    }

    setData(updated);
    localStorage.setItem("friend_levels", JSON.stringify(updated));
  };

  // Slice data for pagination
  const indexOfLastRow = activePage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  return (
    <>
      <div className="page-title">
        <div className="row">
          <div className="col-12 col-md-6 order-md-1 order-last">
            <h3 className="mb-3 text-white">FRIEND MANAGEMENT</h3>
          </div>
          <div className="col-12 col-md-6 order-md-2 order-first">
            <nav
              aria-label="breadcrumb"
              className="breadcrumb-header float-start float-lg-end"
            >
              <ol className="breadcrumb">
                <li className="breadcrumb-item">
                  <Link to="/admin/dashboard" className="text-danger">
                    Dashboard
                  </Link>
                </li>
                <li className="breadcrumb-item active" aria-current="page">
                  Friend Management
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col">
          <div className="card">
            <div className="card-header pb-0">
              <div className="row my-3">
                <div className="col-xs-12 col-sm-12 col-md-6 col-lg-8 float-left">
                  {canCreate && (
                    <button
                      type="button"
                      className="btn waves-effect waves-light btn-danger btn-sm float-left"
                      onClick={handleOpen}
                    >
                      <i className="fa fa-plus"></i>
                      <span className="icon_margin">Create New</span>
                    </button>
                  )}
                </div>
                <div className="col-xs-12 col-sm-12 col-md-6 col-lg-4 float-right mt-3 mt-lg-0 mt-xl-0">
                  <form onSubmit={(e) => e.preventDefault()}>
                    <div className="input-group mb-3 border rounded-pill">
                      <div className="input-group-prepend border-0">
                        <div className="btn text-danger">
                          <i className="fas fa-search mt-2"></i>
                        </div>
                      </div>
                      <input
                        type="search"
                        placeholder="Search Friend Levels..."
                        className="form-control bg-none border-0 rounded-pill searchBar text-white"
                        value={searchVal}
                        onChange={(e) => setSearchVal(e.target.value)}
                      />
                    </div>
                  </form>
                </div>
              </div>
            </div>

            <div className="card-body card-overflow">
              <table className="table table-striped">
                <thead className="text-white">
                  <tr>
                    <th>No.</th>
                    <th>Level Icon</th>
                    <th>Level Name</th>
                    <th>Level Target</th>
                    <th>Gifts Count</th>
                    <th>Edit</th>
                    <th>Delete</th>
                  </tr>
                </thead>
                <tbody className="text-center text-white">
                  {currentRows.length > 0 ? (
                    currentRows.map((item, index) => {
                      return (
                        <tr key={item._id}>
                          <td>{indexOfFirstRow + index + 1}</td>
                          <td>
                            <img
                              height="50px"
                              width="50px"
                              alt="level icon"
                              src={item.image ? item.image : noImage}
                              style={{
                                boxShadow: "0 5px 15px 0 rgb(0 0 0 / 30%)",
                                border: "2px solid #2d2b45",
                                borderRadius: 10,
                                display: "block",
                                objectFit: "cover",
                                margin: "0 auto"
                              }}
                              className="mx-auto"
                            />
                          </td>
                          <td>{item.name}</td>
                          <td>{item.target}</td>
                          <td>{item.gifts ? item.gifts.length : 0}</td>
                          <td>
                            {canEdit && (
                              <Tooltip title="Edit">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-primary"
                                  onClick={() => handleEdit(item)}
                                >
                                  <i className="fa fa-edit"></i>
                                </button>
                              </Tooltip>
                            )}
                          </td>
                          <td>
                            {canDelete && (
                              <Tooltip title="Delete">
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  onClick={() => handleDelete(item._id)}
                                >
                                  <i className="fas fa-trash-alt"></i>
                                </button>
                              </Tooltip>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="7" align="center">
                        Nothing to show!!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <Pagination
                activePage={activePage}
                rowsPerPage={rowsPerPage}
                userTotal={filteredData.length}
                handleRowsPerPage={handleRowsPerPage}
                handlePageChange={handlePageChange}
              />
            </div>
          </div>
        </div>
      </div>

      <FriendDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        dialogData={selectedLevel}
        onSave={handleSave}
      />
    </>
  );
};

export default FriendTable;
