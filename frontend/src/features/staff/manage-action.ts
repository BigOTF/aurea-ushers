"use server";
import { revalidatePath } from "next/cache";
import { operationsRequest } from "@/services/operations";
import type { Change } from "@/types/management";
export async function manage(change: Change) {
  if (!["portfolio", "recruitment"].includes(change.section) || !change.data)
    return "Invalid action.";
  try {
    const response = await operationsRequest(change.data, change.section);
    if (response.status === 409)
      return "This record changed or the URL is in use. Refresh before editing.";
    if (response.status === 422)
      return "Check all fields and the length of your entries.";
    if (!response.ok) return "Couldn’t save. Check your access and try again.";
    revalidatePath("/staff");
    if (change.section === "portfolio") {
      revalidatePath("/portfolio", "layout");
      revalidatePath("/services");
      revalidatePath("/sitemap.xml");
    }
    return "";
  } catch {
    return "Connection lost. Refresh to check whether your changes were saved.";
  }
}
