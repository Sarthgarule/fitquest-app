import type { Metadata } from "next";
import "./globals.css";
import { FitQuestProvider } from "@/components/providers/FitQuestProvider";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://fitquest-app.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "FitQuest — Track. Train. Level Up.",
    template: "%s | FitQuest",
  },
  description:
    "FitQuest is a next-generation 3D fitness, personal training, muscle anatomy, nutrition, habit, recovery, and gamified progress web application.",
  keywords: [
    "FitQuest",
    "FitQuest fitness",
    "3D workout tracker",
    "muscle anatomy viewer",
    "nutrition and protein tracker",
    "fitness gamification",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "FitQuest — Your Fitness Journey, Fully Tracked.",
    description:
      "Track workouts in 3D, log nutrition & protein, build daily habits, monitor recovery, and level up from Rookie to Legend.",
    url: appUrl,
    siteName: "FitQuest",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FitQuest — Track. Train. Level Up.",
    description:
      "Next-generation 3D fitness, nutrition, habit, and recovery platform.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-[#B6F536] selection:text-[#0B0F14]">
        <FitQuestProvider>{children}</FitQuestProvider>
      </body>
    </html>
  );
}
