export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...options,
    credentials: "same-origin",
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);

    throw new ApiError(response.status, typeof body?.error === "string" ? body.error : "Request failed", body?.details);
  }

  return response.json() as Promise<T>;
}
