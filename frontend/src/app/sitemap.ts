import type { MetadataRoute } from "next";
import { events } from "@/data/events";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "about",
    "services",
    "portfolio",
    "book",
    "contact",
    "join",
    "faq",
    ...events.map((e) => "portfolio/" + e.id),
  ].map((path) => ({
    url: new URL("/" + path, process.env.SITE_URL || "http://localhost:3000")
      .href,
  }));
}
