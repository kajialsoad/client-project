import axios from "axios";
import { Toast } from "../../util/Toast";
import { GET_SELLER, SET_ADMIN, UNSET_ADMIN, UPDATE_PROFILE } from "./types";
import { baseURL, key } from "../../util/Config";

export const login = (data) => (dispatch) => {
  axios
    .post(`${baseURL}agency/login?key=${key}`, data)
    .then((res) => {
      if (res.data.status) {
        Toast("success", "Logged in");
        dispatch({ type: SET_ADMIN, payload: res.data.token });
      } else {
        Toast("error", res.data.message);
      }
    })
    .catch((error) => console.log(error));
};

export const getProfile = (coinSellerId) => (dispatch) => {
  if (!coinSellerId) return;
  axios
    .get(`${baseURL}coinSeller/profile`, {
      headers: { key },
      params: { key, coinSellerId },
    })
    .then((res) => {
      if (res.data.status) {
        dispatch({ type: GET_SELLER, payload: res.data?.data });
      } else {
        Toast("error", res.data.message || "Failed to load profile");
      }
    })
    .catch((error) => {
      console.error("getProfile error:", error.message);
    });
};

export const changePassword = (data) => (dispatch) => {
  axios
    .put(`${baseURL}admin`, data)
    .then((res) => {
      if (res.data.status) {
        Toast("success", "Password changed successfully.");
        setTimeout(() => {
          dispatch({ type: UNSET_ADMIN });
        }, 3000);
      } else {
        Toast("error", res.data.message);
      }
    })
    .catch((error) => Toast("error", error.message));
};

export const updateProfile = (id, data) => (dispatch) => {
  dispatch({ type: UPDATE_PROFILE, payload: data });
};
