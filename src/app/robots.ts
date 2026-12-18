import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://fitquest-app.vercel.app";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/demo", "/auth"],
        disallow: ["/api/", "/app/", "/onboarding/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
