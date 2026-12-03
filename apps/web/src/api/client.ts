import axios from "axios";

/** A instância única das chamadas à API. No desenvolvimento, o Vite repassa /api para ela. */
export const api = axios.create({ baseURL: "/api" });
