interface ApiErrorShape {
  code?: string;
  message?: string;
  requestId?: string;
}

export class ApiError extends Error {
  code: string;
  status: number;
  requestId?: string;

  constructor(opts: { code?: string; message?: string; status: number; requestId?: string }) {
    super(opts.message ?? "Erro inesperado");
    this.name = "ApiError";
    this.code = opts.code ?? "UNKNOWN";
    this.status = opts.status;
    this.requestId = opts.requestId;
  }
}

export function toApiError(error: unknown, status?: number): ApiError {
  if (error instanceof ApiError) return error;
  if (error && typeof error === "object") {
    const e = error as ApiErrorShape;
    return new ApiError({
      code: e.code,
      message: e.message,
      status: status ?? 500,
      requestId: e.requestId,
    });
  }
  if (typeof error === "string") {
    return new ApiError({ message: error, status: status ?? 500 });
  }
  return new ApiError({ message: "Erro inesperado", status: status ?? 500 });
}

export function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message ?? error.code ?? "Erro inesperado";
  }
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object") {
    const e = error as ApiErrorShape;
    return e.message ?? e.code ?? "Erro inesperado";
  }
  return "Erro inesperado";
}
