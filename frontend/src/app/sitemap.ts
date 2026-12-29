import type { MetadataRoute } from "next";
import { publishedPlans } from "@/services/portfolio";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const events = await publishedPlans();
  return [
    "",
    "about",
    "services",
    "portfolio",
    "book",
    "contact",
    "join",
    "faq",
    "privacy",
    "terms",
    ...events.map((e) => "portfolio/" + e.id),
  ].map((path) => ({
    url: new URL("/" + path, process.env.SITE_URL || "http://localhost:3000")
      .href,
  }));
}
