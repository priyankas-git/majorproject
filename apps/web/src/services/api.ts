const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export const AUTH_UNAUTHORIZED_EVENT = "kig:unauthorized";
export const AUTH_TOKEN_KEY = "kig_token";

export class ApiRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

function handleUnauthorized(response: Response) {
  if (response.status !== 401) return;
  if (typeof localStorage !== "undefined") localStorage.removeItem(AUTH_TOKEN_KEY);
  if (typeof window !== "undefined") window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
}

export async function authenticatedFetch(input: RequestInfo | URL, options: RequestInit = {}, skipAuth = false): Promise<Response> {
  const headers = new Headers(options.headers);
  const token = !skipAuth && typeof localStorage !== "undefined" ? localStorage.getItem(AUTH_TOKEN_KEY) : null;
  if (token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);
  const hasBearerToken = /^Bearer\s+\S+/i.test(headers.get("Authorization") ?? "");
  const response = await fetch(input, { ...options, headers });
  if (hasBearerToken) handleUnauthorized(response);
  return response;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const isPublicAuthEndpoint = [
    "/api/v1/auth/login", "/api/v1/auth/login/verify", "/api/v1/auth/admin/login",
    "/api/v1/auth/admin/login/verify", "/api/v1/auth/verify-otp", "/api/v1/auth/resend-otp",
    "/api/v1/auth/password/forgot", "/api/v1/auth/password/reset",
    "/api/v1/auth/register", "/api/v1/auth/register/complete",
  ].includes(endpoint);
  const accessToken = isPublicAuthEndpoint
    ? null
    : token || (typeof localStorage !== "undefined" ? localStorage.getItem(AUTH_TOKEN_KEY) : null);
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  const response = await authenticatedFetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  }, isPublicAuthEndpoint);

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data?.detail ||
      data?.message ||
      `Request failed (${response.status})`;

    throw new ApiRequestError(
      typeof message === "string" ? message : JSON.stringify(message),
      response.status,
    );
  }

  return data as T;
}

export { API_BASE_URL };
