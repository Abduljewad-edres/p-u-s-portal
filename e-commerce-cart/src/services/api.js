import axios from "axios";

const configuredBaseURL = import.meta.env.VITE_API_URL?.trim();
const defaultBaseURL = import.meta.env.PROD ? "" : "http://localhost:5000";

const api = axios.create({
  baseURL: (configuredBaseURL || defaultBaseURL).replace(/\/+$/, ""),
});

export default api;
