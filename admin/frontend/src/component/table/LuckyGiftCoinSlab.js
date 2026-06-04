import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Dialog, DialogContent, DialogTitle, IconButton, Tooltip } from "@mui/material";
import { Cancel } from "@mui/icons-material";

import usePermission from "../../util/usePermission";
import { apiInstanceFetch } from "../../util/api";
import { Toast } from "../../util/Toast";
import { alert, warning } from "../../util/Alert";

const initialForm = {
  name: "",
  minCoin: "",
  maxCoin: "",
  targetCoin: "",
};

const LuckyGiftCoinSlab = () => {
  const { canCreate, canEdit, canDelete } = usePermission("admin/luckyGiftCoinSlab");

  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const fetchLuckyGiftCoinSlab = async () => {
    try {
      const res = await apiInstanceFetch.get("luckyGiftCoinSlab/get");
      if (res.status) {
        setRows(Array.isArray(res.data) ? res.data : []);
      } else {
        Toast("error", res.message || "Failed to fetch lucky gift coin slab data.");
      }
    } catch (error) {
      Toast("error", error.message);
    }
  };

  useEffect(() => {
    fetchLuckyGiftCoinSlab();
  }, []);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const sortedRows = [...rows].sort(
      (a, b) => Number(a?.minCoin || 0) - Number(b?.minCoin || 0)
    );

    if (!query) return sortedRows;

    return sortedRows.filter((item) =>
      [item?.name, item?.minCoin, item?.maxCoin, item?.targetCoin]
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
      name: row?.name ?? "",
      minCoin: row?.minCoin ?? "",
      maxCoin: row?.maxCoin ?? "",
      targetCoin: row?.targetCoin ?? "",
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
    const targetCoin = Number(form.targetCoin);

    if (!form.name.trim()) {
      nextErrors.name = "Name is required.";
    }

    if (form.minCoin === "" || Number.isNaN(minCoin) || minCoin < 0) {
      nextErrors.minCoin = "Valid minimum coin is required.";
    }

    if (form.maxCoin === "" || Number.isNaN(maxCoin) || maxCoin < 0) {
      nextErrors.maxCoin = "Valid maximum coin is required.";
    }

    if (form.targetCoin === "" || Number.isNaN(targetCoin) || targetCoin <= 0) {
      nextErrors.targetCoin = "Valid target coin is required.";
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
      name: form.name.trim(),
      minCoin: Number(form.minCoin),
      maxCoin: Number(form.maxCoin),
      targetCoin: Number(form.targetCoin),
    };

    try {
      const url = editingRow
        ? `luckyGiftCoinSlab/update?luckyGiftCoinSlabId=${editingRow._id}`
        : "luckyGiftCoinSlab/store";
      const request = editingRow ? apiInstanceFetch.patch : apiInstanceFetch.post;
      const res = await request(url, payload);

      if (res.status) {
        Toast(
          "success",
          editingRow
            ? "Lucky gift coin slab updated successfully!"
            : "Lucky gift coin slab created successfully!"
        );
        resetDialog();
        fetchLuckyGiftCoinSlab();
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
        `luckyGiftCoinSlab/delete?luckyGiftCoinSlabId=${id}`
      );

      if (res.status) {
        setRows((prev) => prev.filter((item) => item._id !== id));
        alert("Deleted!", "Lucky Gift Coin Slab has been deleted!", "success");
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
            <h3 className="mb-3 text-white">Lucky Gift Coin Slab</h3>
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
                  Lucky Gift Coin Slab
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
                      placeholder="Search by slab"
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
                    <th>Name</th>
                    <th>Min Coin</th>
                    <th>Max Coin</th>
                    <th>Target Coin</th>
                    {canEdit && <th>Edit</th>}
                    {canDelete && <th>Delete</th>}
                  </tr>
                </thead>
                <tbody className="text-center">
                  {filteredRows.length > 0 ? (
                    filteredRows.map((row, index) => (
                      <tr key={row._id}>
                        <td>{index + 1}</td>
                        <td>{row?.name}</td>
                        <td>{row?.minCoin}</td>
                        <td>{row?.maxCoin}</td>
                        <td>{row?.targetCoin}</td>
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
                      <td colSpan={canEdit || canDelete ? 7 : 5} align="center">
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
            {editingRow ? "Edit Lucky Gift Coin Slab" : "Create Lucky Gift Coin Slab"}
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
              <label className="mb-2 text-gray">Name</label>
              <input
                type="text"
                name="name"
                className="form-control"
                value={form.name}
                onChange={handleChange}
              />
              {errors.name && <span className="text-red">{errors.name}</span>}
            </div>

            <div className="form-group mt-3">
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
              <label className="mb-2 text-gray">Target Coin</label>
              <input
                type="number"
                min="1"
                name="targetCoin"
                className="form-control"
                value={form.targetCoin}
                onChange={handleChange}
              />
              {errors.targetCoin && <span className="text-red">{errors.targetCoin}</span>}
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

export default LuckyGiftCoinSlab;
