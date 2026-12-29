import "server-only";
import { staffAuth } from "./staff";
import type { Overview, Update } from "@/types/operations";
export async function operationsRequest(
  update?: Update | object,
  section:
    "operations" | "recruitment" | "portfolio" | "activity" = "operations",
) {
  const auth = staffAuth();
  if (!auth) throw Error("setup");
  const result = await auth.token();
  const token = result.data?.token;
  if (!token) throw Error("session");
  return fetch(
    (process.env.API_ORIGIN || "http://127.0.0.1:4018") +
      "/api/v1/staff/" +
      section,
    {
      method: update ? "POST" : "GET",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: update ? JSON.stringify(update) : undefined,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(12000),
    },
  );
}
export async function overview(): Promise<Overview | null> {
  try {
    const response = await operationsRequest();
    if (response.ok) return { ...(await response.json()), asOf: Date.now() };
  } catch {}
  return null;
}
