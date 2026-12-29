import type { Metadata } from "next";
export function pageMetadata(
  path: string,
  title: string,
  description: string,
): Metadata {
  const url = new URL(
    path,
    process.env.SITE_URL || "https://aurea-ushers.vercel.app",
  );
  const images = [new URL("/staff/stage.webp", url).href];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: "Auréa Ushers",
      locale: "en_NG",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
