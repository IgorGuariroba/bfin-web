import createClient from "openapi-fetch";
import type { paths } from "./api-types";

export const apiClient = createClient<paths>({
  baseUrl: "/api/bfin",
});

// Helpers genéricos que funcionam antes e depois de `paths` serem gerados.
// A inferência de tipos é feita pelo openapi-fetch quando `paths` é preenchido.
export function apiGet(path: string) {
  return apiClient.GET(path as keyof paths);
}

export function apiPost(path: string, body?: unknown) {
  return apiClient.POST(path as keyof paths, { body } as never);
}

export function apiPut(path: string, body?: unknown) {
  return apiClient.PUT(path as keyof paths, { body } as never);
}

export function apiPatch(path: string, body?: unknown) {
  return apiClient.PATCH(path as keyof paths, { body } as never);
}

export function apiDelete(path: string) {
  return apiClient.DELETE(path as keyof paths);
}
