import React, { useEffect, useState } from 'react';
import usePermission from '../../util/usePermission';

import { connect, useDispatch, useSelector } from 'react-redux';

import { getBroadcastGift, deleteBroadcastGift, handleVIPSwitchBroadcastGift } from '../../store/BroadcastGift/action';

import { resolveMediaUrl } from '../../util/Config';
import { apiInstanceFetch } from '../../util/api';
import axios from 'axios';
import { Toast } from '../../util/Toast';

import { Link } from 'react-router-dom';

import { Tooltip } from '@mui/material';

import { OPEN_BROADCASTGIFT_DIALOG } from '../../store/BroadcastGift/types';

import BroadcastGiftDialog from '../dialog/BroadcastGiftDialogue';

import { alert, warning } from '../../util/Alert';

import $ from 'jquery';
import noImage from '../../assets/images/noImage.png';

const BroadcastGiftTable = (props) => {
  const dispatch = useDispatch();
  const [data, setData] = useState([]);
  const { canCreate, canEdit, canDelete } = usePermission('admin/broadcastgift');
  const [minGiftCoinsForBroadcast, setMinGiftCoinsForBroadcast] = useState(100000);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsError, setSettingsError] = useState('');

  const fetchGiftBroadcastSettings = async () => {
    try {
      const res = await apiInstanceFetch.get('brodcastbanner/giftBroadcastSettings');
      if (res.status && res.data) {
        setMinGiftCoinsForBroadcast(res.data.minGiftCoinsForBroadcast ?? 0);
      }
    } catch (error) {
      console.warn('Failed to fetch gift broadcast settings', error);
    }
  };

  useEffect(() => {
    dispatch(getBroadcastGift());
    fetchGiftBroadcastSettings();
  }, [dispatch]);

  const broadcastgift = useSelector((state) => state.broadcastgift.broadcastgift);

  useEffect(() => {
    setData(broadcastgift);
  }, [broadcastgift]);

  $(document).ready(function () {
    $('img').bind('error', function () {
      $(this).attr('src', noImage);
    });
  });

  const handleIsTop = (id) => {
    dispatch(handleVIPSwitchBroadcastGift(id));
  };

  const handleOpen = () => {
    dispatch({ type: OPEN_BROADCASTGIFT_DIALOG });
  };

  const handleDelete = (id) => {
    const ask = warning();
    ask
      .then((isDeleted) => {
        if (isDeleted) {
          props.deleteBroadcastGift(id);
          alert('Deleted!', 'Broadcast gift has been deleted!', 'success');
        }
      })
      .catch((err) => console.log(err));
  };

  const handleEdit = (row) => {
    dispatch({ type: OPEN_BROADCASTGIFT_DIALOG, payload: row });
  };

  const handleSaveGiftBroadcastSettings = async (e) => {
    e.preventDefault();
    const value = Number(minGiftCoinsForBroadcast);
    if (minGiftCoinsForBroadcast === '' || Number.isNaN(value) || value < 0) {
      setSettingsError('Valid minimum gift coins is required (0 = disabled).');
      return;
    }
    setSettingsError('');
    setSettingsLoading(true);
    try {
      const res = await axios.patch('brodcastbanner/giftBroadcastSettings', {
        minGiftCoinsForBroadcast: value,
      });
      if (res.data.status) {
        Toast('success', 'Gift broadcast settings updated successfully!');
        setMinGiftCoinsForBroadcast(res.data.data?.minGiftCoinsForBroadcast ?? value);
      } else {
        Toast('error', res.data.message || 'Failed to update gift broadcast settings.');
      }
    } catch (error) {
      Toast('error', error.response?.data?.message || error.message);
    } finally {
      setSettingsLoading(false);
    }
  };

  return (
    <>
      <div className="page-title">
        <div className="row">
          <div className="col-12 col-md-6 order-md-1 order-last">
            <h3 className="mb-3 text-white">Broadcast Gift</h3>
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
                  Broadcast Gift
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </div>

      <div className="row mb-3">
        <div className="col-12">
          <div className="card">
            <div className="card-header pb-0">
              <h5 className="card-title text-white">Global Gift Broadcast Settings</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSaveGiftBroadcastSettings}>
                <div className="row align-items-end">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white">Min Coins for Gift Global Banner</label>
                    <input
                      type="number"
                      className="form-control"
                      value={minGiftCoinsForBroadcast}
                      onChange={(e) => {
                        setMinGiftCoinsForBroadcast(e.target.value);
                        setSettingsError('');
                      }}
                      disabled={!canEdit || settingsLoading}
                      min="0"
                      placeholder="e.g. 100000"
                    />
                    <small className="text-muted d-block mt-1">
                      Per-receiver gift coin must be at or above this amount to show global gift banner.
                      Example: 100000 = 1 lakh+. Set 0 to disable.
                    </small>
                    {settingsError && <span className="text-red">{settingsError}</span>}
                  </div>
                  {canEdit && (
                    <div className="col-md-6 mb-3">
                      <button type="submit" className="btn btn-danger btn-round px-4" disabled={settingsLoading}>
                        Save Broadcast Settings
                      </button>
                    </div>
                  )}
                </div>
              </form>
            </div>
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
                      id="broadcastGiftDialog"
                    >
                      <i className="fa fa-plus"></i>
                      <span className="icon_margin">New</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="card-body card-overflow">
              <table className="table table-striped">
                <thead className="text-center">
                  <tr>
                    <th>No.</th>
                    <th>Image</th>
                    <th>URL</th>
                    {canEdit && <th>Is Active</th>}
                    {canEdit && <th>Edit</th>}
                    {canDelete && <th>Delete</th>}
                  </tr>
                </thead>

                <tbody className="text-center">
                  {data?.length > 0 ? (
                    data.map((row, index) => (
                      <tr key={row?._id || index}>
                        <td>{index + 1}</td>
                        <td>
                          <img
                            height="70px"
                            width="100px"
                            alt="broadcastgift"
                            src={row?.imageUrl ? resolveMediaUrl(row?.imageUrl) : noImage}
                            style={{
                              boxShadow: '0 5px 15px 0 rgb(105 103 103 / 0%)',
                              border: '2px solid #fff',
                              borderRadius: 10,
                              display: 'block',
                            }}
                            className="mx-auto"
                          />
                        </td>
                        <td>
                          <a href={row?.redirectUrl || '#'} target="_blank" rel="noreferrer">
                            {row?.redirectUrl ? row?.redirectUrl : '-'}
                          </a>
                        </td>
                        {canEdit && (
                          <td>
                            <label className="switch">
                              <input
                                type="checkbox"
                                checked={row?.isActive}
                                onChange={() => handleIsTop(row?._id)}
                              />
                              <span className="slider">
                                <p
                                  style={{
                                    fontSize: 12,
                                    marginLeft: `${row?.isActive ? '-24px' : '35px'}`,
                                    color: '#000',
                                    marginTop: '6px',
                                  }}
                                >
                                  {row?.isActive ? 'Yes' : 'No'}
                                </p>
                              </span>
                            </label>
                          </td>
                        )}
                        {canEdit && (
                          <td>
                            <Tooltip title="Edit">
                              <button
                                type="button"
                                className="btn btn-sm btn-info"
                                onClick={() => handleEdit(row)}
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
                                onClick={() => handleDelete(row?._id)}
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
                      <td colSpan="6" align="center">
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

      <BroadcastGiftDialog />
    </>
  );
};

export default connect(null, { getBroadcastGift, deleteBroadcastGift })(BroadcastGiftTable);
