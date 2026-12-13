const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "";

export async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // Ignore non-JSON error payloads
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}
