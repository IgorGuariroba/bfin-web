import createClient from "openapi-fetch";
import type { paths } from "./api-types";

export const apiClient = createClient<paths>({
  baseUrl: "/api/bfin",
});

type ApiResult<T = unknown> = {
  data?: T;
  error?: unknown;
  response: Response;
};

const rawClient = apiClient as unknown as {
  GET: (path: string, init?: unknown) => Promise<ApiResult>;
  POST: (path: string, init?: unknown) => Promise<ApiResult>;
  PUT: (path: string, init?: unknown) => Promise<ApiResult>;
  PATCH: (path: string, init?: unknown) => Promise<ApiResult>;
  DELETE: (path: string, init?: unknown) => Promise<ApiResult>;
};

export function apiGet(path: string) {
  return rawClient.GET(path);
}

export function apiPost(path: string, body?: unknown) {
  return rawClient.POST(path, { body });
}

export function apiPut(path: string, body?: unknown) {
  return rawClient.PUT(path, { body });
}

export function apiPatch(path: string, body?: unknown) {
  return rawClient.PATCH(path, { body });
}

export function apiDelete(path: string) {
  return rawClient.DELETE(path);
}
