import {
  CLOSE_SPINNER_PROGRESS,
  OPEN_SPINNER_PROGRESS
} from "../store/spinner/types";
import { baseURL, key } from "./Config";
import {store} from "../store/provider";

export const openSpinner = () => {
  return store.dispatch({ type: OPEN_SPINNER_PROGRESS });
};

export const closeSpinner = () => {
  return store.dispatch({ type: CLOSE_SPINNER_PROGRESS });
};

// ── Helper: always read the latest token from sessionStorage ──────────────────
// Previously this captured the token once at module load (stale token bug).
// Now it reads fresh on every request so expired/rotated tokens are detected.
const getHeaders = () => ({
  "Content-Type": "application/json",
  key: `${key}`,
  Authorization: sessionStorage.getItem("TOKEN") || "",
});

export const apiInstanceFetch = {
  baseURL: `${baseURL}`,

  get: (url) => {
    openSpinner();
    const separator = url.includes("?") ? "&" : "?";
    const cacheBusterUrl = `${url}${separator}_=${Date.now()}`;
    return fetch(`${baseURL}${cacheBusterUrl}`, {
      method: "GET",
      headers: getHeaders(),
    })
      .then(handleErrors)
      .finally(() => closeSpinner());
  },

  post: (url, data) => {
    openSpinner();
    return fetch(`${baseURL}${url}`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
      .then(handleErrors)
      .finally(() => closeSpinner());
  },

  patch: (url, data) => {
    openSpinner();
    return fetch(`${baseURL}${url}`, {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
      .then(handleErrors)
      .finally(() => closeSpinner());
  },

  put: (url, data) => {
    openSpinner();
    return fetch(`${baseURL}${url}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
      .then(handleErrors)
      .finally(() => closeSpinner());
  },

  delete: (url) => {
    openSpinner();
    return fetch(`${baseURL}${url}`, {
      method: "DELETE",
      headers: getHeaders(),
    })
      .then(handleErrors)
      .finally(() => closeSpinner());
  },
};


function handleErrors(response) {
  if (!response.ok) {
    if (response.status === 401) {
      // Token is invalid/expired (e.g. password changed)
      const isPublicPhone = window.location.pathname.includes("phone-panel");
      if (!isPublicPhone) {
        sessionStorage.clear();
        window.location.href = "/admin/login";
      }
    }
    throw new Error(`HTTP error! Status: ${response?.status}`);
  }
  return response.json();
}
