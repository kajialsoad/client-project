import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Dialog, DialogContent, DialogTitle, IconButton, Tooltip } from "@mui/material";
import { Cancel } from "@mui/icons-material";

import usePermission from "../../util/usePermission";
import { apiInstanceFetch } from "../../util/api";
import { Toast } from "../../util/Toast";
import { alert, warning } from "../../util/Alert";

const initialForm = {
  minCoin: "",
  maxCoin: "",
  targetTotalGiftCoin: "",
};

const LuckyGiftCoin = () => {
  const { canCreate, canEdit, canDelete } = usePermission("admin/luckyGiftCoin");

  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const fetchLuckyGiftCoin = async () => {
    try {
      const res = await apiInstanceFetch.get("luckyGiftCoin/get");
      if (res.status) {
        setRows(Array.isArray(res.data) ? res.data : []);
      } else {
        Toast("error", res.message || "Failed to fetch lucky gift coin data.");
      }
    } catch (error) {
      Toast("error", error.message);
    }
  };

  useEffect(() => {
    fetchLuckyGiftCoin();
  }, []);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const sortedRows = [...rows].sort(
      (a, b) => Number(a?.minCoin || 0) - Number(b?.minCoin || 0)
    );

    if (!query) return sortedRows;

    return sortedRows.filter((item) =>
      [item?.minCoin, item?.maxCoin, item?.targetTotalGiftCoin]
        .map((value) => String(value ?? "").toLowerCase())
        .some((value) => value.includes(query))
    );
  }, [rows, search]);

  const resetDialog = () => {
    setOpen(false);
    setEditingRow(null);
    setForm(initialForm);
    setErrors({});
  };

  const openCreateDialog = () => {
    setEditingRow(null);
    setForm(initialForm);
    setErrors({});
    setOpen(true);
  };

  const openEditDialog = (row) => {
    setEditingRow(row);
    setForm({
      minCoin: row?.minCoin ?? "",
      maxCoin: row?.maxCoin ?? "",
      targetTotalGiftCoin: row?.targetTotalGiftCoin ?? "",
    });
    setErrors({});
    setOpen(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const nextErrors = {};
    const minCoin = Number(form.minCoin);
    const maxCoin = Number(form.maxCoin);
    const targetTotalGiftCoin = Number(form.targetTotalGiftCoin);

    if (form.minCoin === "" || Number.isNaN(minCoin) || minCoin < 0) {
      nextErrors.minCoin = "Valid minimum coin is required.";
    }

    if (form.maxCoin === "" || Number.isNaN(maxCoin) || maxCoin < 0) {
      nextErrors.maxCoin = "Valid maximum coin is required.";
    }

    if (
      form.targetTotalGiftCoin === "" ||
      Number.isNaN(targetTotalGiftCoin) ||
      targetTotalGiftCoin <= 0
    ) {
      nextErrors.targetTotalGiftCoin = "Valid target total gift coin is required.";
    }

    if (!nextErrors.minCoin && !nextErrors.maxCoin && minCoin > maxCoin) {
      nextErrors.maxCoin = "Maximum coin must be greater than or equal to minimum coin.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      minCoin: Number(form.minCoin),
      maxCoin: Number(form.maxCoin),
      targetTotalGiftCoin: Number(form.targetTotalGiftCoin),
    };

    try {
      const url = editingRow
        ? `luckyGiftCoin/update?luckyGiftCoinId=${editingRow._id}`
        : "luckyGiftCoin/store";
      const request = editingRow ? apiInstanceFetch.patch : apiInstanceFetch.post;
      const res = await request(url, payload);

      if (res.status) {
        Toast(
          "success",
          editingRow
            ? "Lucky gift coin updated successfully!"
            : "Lucky gift coin created successfully!"
        );
        resetDialog();
        fetchLuckyGiftCoin();
      } else {
        Toast("error", res.message || "Request failed.");
      }
    } catch (error) {
      Toast("error", error.message);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = await warning();
    if (!confirmed) return;

    try {
      const res = await apiInstanceFetch.delete(
        `luckyGiftCoin/delete?luckyGiftCoinId=${id}`
      );

      if (res.status) {
        setRows((prev) => prev.filter((item) => item._id !== id));
        alert("Deleted!", "Lucky Gift Coin has been deleted!", "success");
      } else {
        Toast("error", res.message || "Delete failed.");
      }
    } catch (error) {
      Toast("error", error.message);
    }
  };

  return (
    <>
      <div className="page-title">
        <div className="row">
          <div className="col-12 col-md-6 order-md-1 order-last">
            <h3 className="mb-3 text-white">Lucky Gift Coin</h3>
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
                  Lucky Gift Coin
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
                      onClick={openCreateDialog}
                    >
                      <i className="fa fa-plus"></i>
                      <span className="icon_margin">New</span>
                    </button>
                  )}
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
                      placeholder="Search by coin range"
                      className="form-control bg-none border-0 rounded-pill searchBar"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="card-body card-overflow">
              <table className="table table-striped">
                <thead className="text-center">
                  <tr>
                    <th>No.</th>
                    <th>Min Coin</th>
                    <th>Max Coin</th>
                    <th>Target Total Gift Coin</th>
                    {canEdit && <th>Edit</th>}
                    {canDelete && <th>Delete</th>}
                  </tr>
                </thead>
                <tbody className="text-center">
                  {filteredRows.length > 0 ? (
                    filteredRows.map((row, index) => (
                      <tr key={row._id}>
                        <td>{index + 1}</td>
                        <td>{row?.minCoin}</td>
                        <td>{row?.maxCoin}</td>
                        <td>{row?.targetTotalGiftCoin}</td>
                        {canEdit && (
                          <td>
                            <Tooltip title="Edit">
                              <button
                                type="button"
                                className="btn btn-sm btn-info"
                                onClick={() => openEditDialog(row)}
                              >
                                <i className="fa fa-edit fa-lg"></i>
                              </button>
                            </Tooltip>
                          </td>
                        )}
                        {canDelete && (
                          <td>
                            <Tooltip title="Delete">
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDelete(row._id)}
                              >
                                <i className="fas fa-trash-alt fa-lg"></i>
                              </button>
                            </Tooltip>
                          </td>
                        )}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={canEdit || canDelete ? 6 : 4} align="center">
                        Nothing to show!!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <Dialog
        open={open}
        onClose={(_, reason) => {
          if (reason === "backdropClick") return;
          resetDialog();
        }}
        disableEscapeKeyDown
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          <span className="text-danger font-weight-bold h4">
            {editingRow ? "Edit Lucky Gift Coin" : "Create Lucky Gift Coin"}
          </span>
        </DialogTitle>
        <IconButton style={{ position: "absolute", right: 0 }}>
          <Tooltip title="Close">
            <Cancel className="text-danger" onClick={resetDialog} />
          </Tooltip>
        </IconButton>
        <DialogContent>
          <form className="modal-body pt-1 px-1 pb-3" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="mb-2 text-gray">Min Coin</label>
              <input
                type="number"
                min="0"
                name="minCoin"
                className="form-control"
                value={form.minCoin}
                onChange={handleChange}
              />
              {errors.minCoin && <span className="text-red">{errors.minCoin}</span>}
            </div>

            <div className="form-group mt-3">
              <label className="mb-2 text-gray">Max Coin</label>
              <input
                type="number"
                min="0"
                name="maxCoin"
                className="form-control"
                value={form.maxCoin}
                onChange={handleChange}
              />
              {errors.maxCoin && <span className="text-red">{errors.maxCoin}</span>}
            </div>

            <div className="form-group mt-3">
              <label className="mb-2 text-gray">Target Total Gift Coin</label>
              <input
                type="number"
                min="1"
                name="targetTotalGiftCoin"
                className="form-control"
                value={form.targetTotalGiftCoin}
                onChange={handleChange}
              />
              {errors.targetTotalGiftCoin && (
                <span className="text-red">{errors.targetTotalGiftCoin}</span>
              )}
            </div>

            <div className="mt-4">
              <button
                type="button"
                className="btn btn-outline-info ml-2 btn-round float__right icon_margin"
                onClick={resetDialog}
              >
                Close
              </button>
              <button type="submit" className="btn btn-round float__right btn-danger">
                Submit
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default LuckyGiftCoin;
