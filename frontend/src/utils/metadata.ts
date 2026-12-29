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
  const image = {
    url: new URL("/aurea-ushers-social.jpg", url).href,
    width: 1200,
    height: 630,
    alt: "Auréa Ushers — Event staffing in Lagos. Grace in Every Detail.",
  };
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
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
