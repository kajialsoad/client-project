import axios from "axios";
import { Toast } from "../../util/Toast";
import {
  GET_USER,
  GET_COINSELLER_UNIQUEID,
  CREATE_HOST_REQUEST,
  HOST_DISABLE,
} from "./types";
import { baseURL, key } from "../../util/Config";

/** BD phone panel: load agencies under this BD */
export const getUser = (bdId) => (dispatch) => {
  if (!bdId) return;
  axios
    .get(`${baseURL}managementAccount/phone/${bdId}/tree`, {
      headers: { key },
      params: { key },
    })
    .then((res) => {
      if (res?.data?.status) {
        const payload = res.data.data || {};
        const children = payload.children || [];
        const agencies = children.filter(
          (c) => c.roleType === "agency" || c.role === "agency"
        );
        dispatch({
          type: GET_USER,
          payload: {
            agencyWiseHost: agencies,
            total: agencies.length,
          },
        });
      } else {
        dispatch({
          type: GET_USER,
          payload: { agencyWiseHost: [], total: 0 },
        });
      }
    })
    .catch(() => {
      dispatch({
        type: GET_USER,
        payload: { agencyWiseHost: [], total: 0 },
      });
    });
};

export const getCoinSellerUniqueId = (search) => (dispatch) => {
  fetch(`${baseURL}user/getUsersUniqueIdForAgency?search=${search}`, {
    headers: {
      key,
    },
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return response.json();
    })
    .then((res) => {
      if (res.status) {
        dispatch({
          type: GET_COINSELLER_UNIQUEID,
          payload: Array.isArray(res.user) ? res.user : [],
        });
      } else {
        dispatch({ type: GET_COINSELLER_UNIQUEID, payload: [] });
      }
    })
    .catch((error) => {
      console.log(error);
      dispatch({ type: GET_COINSELLER_UNIQUEID, payload: [] });
    });
};

export const createHost = (agencyId, uniqueId) => (dispatch) => {
  axios
    .post(`${baseURL}agency/createHost?agencyId=${agencyId}&userId=${uniqueId}`)
    .then((res) => {
      if (res.data.status) {
        Toast("success", "Host created successfully");
        dispatch({ type: CREATE_HOST_REQUEST });
      } else {
        Toast("error", res.data.message);
      }
    })
    .catch((error) => Toast("error", error.message));
};

export const disableHost = (id) => (dispatch) => {
  axios
    .patch(`${baseURL}user/hostDisable?userId=${id}`)
    .then((res) => {
      if (res.data.status) {
        Toast("success", "Updated");
        dispatch({ type: HOST_DISABLE, payload: id });
      } else {
        Toast("error", res.data.message);
      }
    })
    .catch((error) => Toast("error", error.message));
};
