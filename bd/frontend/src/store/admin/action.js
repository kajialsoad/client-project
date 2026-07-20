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

/** Load BD ManagementAccount profile for phone simulator */
export const getProfile = (bdId) => (dispatch) => {
  if (!bdId) return;
  axios
    .get(`${baseURL}managementAccount/phone/${bdId}`, {
      headers: { key },
      params: { key },
    })
    .then((res) => {
      if (res.data.status) {
        const data = res.data.data || {};
        dispatch({
          type: GET_SELLER,
          payload: {
            ...data,
            _id: data._id || data.id,
            agencyCode: data.profileId,
            image: data.image,
            name: data.name,
            isActive: data.isActive !== false,
          },
        });
      } else {
        Toast("error", res.data.message || "Failed to load BD profile");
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

export const updateProfile = (agency_id, data) => (dispatch) => {
  axios
    .patch(`${baseURL}managementAccount/${agency_id}`, data)
    .then((res) => {
      if (res.data.status) {
        Toast("success", "Profile updated successfully.");
        dispatch({ type: UPDATE_PROFILE, payload: res.data?.data });
      } else {
        Toast("error", res.data.message);
      }
    })
    .catch((error) => Toast("error", error.message));
};
