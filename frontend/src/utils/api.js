import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api", // change this to your backend URL
  withCredentials: true,
});

export default api;
