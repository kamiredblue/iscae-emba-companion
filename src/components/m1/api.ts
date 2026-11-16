export class RequestError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string,
  ) {
    super(message);
  }
}
export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData))
    headers.set("Content-Type", "application/json");
  const response = await fetch(
    path.startsWith("/api/") ? path : "/api/v1/" + path,
    { ...options, headers, cache: "no-store", credentials: "same-origin" },
  );
  const body = await response.json();
  if (!response.ok)
    throw new RequestError(
      body.message || "La demande n’a pas abouti.",
      response.status,
      body.code || "ERREUR",
    );
  return body as T;
}
