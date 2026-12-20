
const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

export function getAccessToken(): string | null {
  return sessionStorage.getItem("vitalens_access_token");
}

export function setAccessToken(token: string): void {
  sessionStorage.setItem("vitalens_access_token", token);
}

export function clearAccessToken(): void {
  sessionStorage.removeItem("vitalens_access_token");
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAccessToken();

  const headers = new Headers(options.headers);

  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(
      error?.detail || `API request failed (${response.status})`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
