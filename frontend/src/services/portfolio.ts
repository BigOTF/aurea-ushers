import "server-only";
import { cache } from "react";
import type { Plan } from "@/types/management";
export const publishedPlans = cache(async (): Promise<Plan[]> => {
  const response = await fetch(
    (process.env.API_ORIGIN || "http://127.0.0.1:4018") + "/api/v1/portfolio",
    { cache: "no-store", signal: AbortSignal.timeout(10000) },
  );
  if (!response.ok) throw Error("Portfolio unavailable");
  return response.json();
});
