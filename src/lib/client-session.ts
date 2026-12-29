import type { IRNJWT } from "@irn/irn-core-framework/server/token";
import type { Session } from "next-auth";

/**
 * Builds the session that may reach the browser from the decoded NextAuth JWT.
 * It carries the same fields as the `session` callback in auth-options and
 * never the refresh token, session_id or other JWT claims.
 */
export function toClientSession(token: IRNJWT | null): Session | null {
  if (!token) return null;

  const expiresAtMs = typeof token.exp === "number" ? token.exp * 1000 : 0;

  return {
    user: {
      name: token.name ?? null,
      email: token.email ?? null,
      image: token.picture ?? null,
    },
    expires: new Date(expiresAtMs).toISOString(),
    ...(token.accessToken ? { accessToken: token.accessToken } : {}),
    ...(token.error ? { error: token.error } : {}),
  };
}
