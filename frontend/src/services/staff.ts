import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";
import { z } from "zod";
export function staffAuth() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL,
    secret = process.env.NEON_AUTH_COOKIE_SECRET;
  if (
    !baseUrl ||
    !baseUrl.startsWith("https://") ||
    !secret ||
    secret.length < 32
  )
    return null;
  return createNeonAuth({ baseUrl, cookies: { secret }, logLevel: "silent" });
}
const session = z.object({
  role: z.enum(["admin", "coordinator", "recruiter"]),
  permissions: z.array(z.string()),
});
export async function staffSession() {
  const auth = staffAuth();
  if (!auth) return { state: "setup" } as const;
  try {
    const current = await auth.getSession();
    if (!current.data?.user) return { state: "login" } as const;
    const { data } = await auth.token();
    if (!data?.token) return { state: "expired" } as const;
    const origin = process.env.API_ORIGIN || "http://127.0.0.1:4018";
    const response = await fetch(origin + "/api/v1/staff/session", {
      headers: { Authorization: "Bearer " + data.token },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 403) return { state: "denied" } as const;
    if (response.status === 401) return { state: "expired" } as const;
    if (!response.ok) throw Error();
    return { state: "ready", ...session.parse(await response.json()) } as const;
  } catch {
    return { state: "offline" } as const;
  }
}
