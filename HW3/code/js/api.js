import { API_BASE_URL } from "./config.js";
import { getToken, clearToken } from "./session.js";

// Custom error
export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let onUnauthorized = () => {};

// app.js registers what should happen on a 401 (show the login form).
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export async function apiRequest(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(API_BASE_URL + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // fetch only rejects when the request never got a response at all
    throw new ApiError(0, "network_error",
      "Cannot reach the server. Check that it is running and your connection works.");
  }

  // Don't crash if error body is not JSON
  const data = await response.json().catch(() => null);

  if (response.ok) return data;

  if (response.status === 401 && auth) {
    clearToken();
    onUnauthorized();
  }
  throw new ApiError(
    response.status,
    data?.code ?? "unknown_error",
    data?.message ?? `Request failed (HTTP ${response.status})`
  );
}