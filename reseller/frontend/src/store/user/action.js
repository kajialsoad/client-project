import axios from "axios";
import { Toast } from "../../util/Toast";
import {
  GET_USER,
  GET_COINSELLER_UNIQUEID,
  CREATE_HOST_REQUEST,
  HOST_DISABLE,
} from "./types";
import { baseURL, key } from "../../util/Config";

/** Direct Seller panel: load coin sellers under this seller via tree */
export const getUser = (resellerId) => (dispatch) => {
  if (!resellerId) return;
  axios
    .get(`${baseURL}managementAccount/phone/${resellerId}/tree`, {
      headers: { key },
      params: { key },
    })
    .then((res) => {
      if (res?.data?.status) {
        const children = res.data.data?.children || [];
        dispatch({
          type: GET_USER,
          payload: {
            agencyWiseHost: children,
            total: children.length,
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
    headers: { key },
  })
    .then((response) => response.json())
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

export const createHost = () => () => {};
export const disableHost = () => () => {};
