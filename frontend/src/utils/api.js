// Central place for the backend base URL and a thin fetch wrapper.
//
// The base URL comes from the Vite env file (VITE_API_URL). If it is not
// set we fall back to the local backend on port 5000 so the app still runs
// out of the box during development.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const TOKEN_KEY = "unireserve_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY) || "";
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// apiFetch prefixes the API URL and always sends JSON + (when logged in)
// the Bearer token. It returns the normal fetch() promise, so pages keep
// the class-11 style:  apiFetch(path).then(res => res.json()).then(data => ...)
export const apiFetch = (path, options = {}) => {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return fetch(`${API_URL}${path}`, { ...options, headers });
};

export { API_URL };
