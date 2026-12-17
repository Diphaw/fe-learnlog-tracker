import { Http } from "./http";

const BASE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:4000"
).replace(/\/+$/, "");

export const baseApi = new Http(BASE_URL);
