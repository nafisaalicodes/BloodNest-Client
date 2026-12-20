import { authClient } from "@/lib/auth-client";

/**
 * Fetches a BetterAuth JWT token from /api/auth/token (when signed in)
 * and sends it as `Authorization: Bearer <token>` alongside credentials.
 */
export async function authFetch(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);

  try {
    const tokenResult = await authClient.token();
    const jwtToken = tokenResult?.data?.token;
    if (jwtToken && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${jwtToken}`);
    }
  } catch {
    // Fallback to BetterAuth session cookie if token endpoint is unavailable
  }

  return fetch(input, {
    ...init,
    headers,
    credentials: "include",
  });
}
