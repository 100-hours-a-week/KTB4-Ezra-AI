import type { Metadata } from "next";
import { TopNavigation } from "@/components/top-navigation";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
    : undefined,
  title: "에듀 커뮤니티",
  description: "함께 배우고, 함께 성장하는 지식 공유 커뮤니티.",
  openGraph: {
    title: "에듀 커뮤니티",
    description:
      "함께 배우고, 함께 성장하는 지식 공유 커뮤니티.",
    type: "website",
    siteName: "에듀 커뮤니티",
  },
  twitter: {
    card: "summary_large_image",
    title: "에듀 커뮤니티",
    description:
      "함께 배우고, 함께 성장하는 지식 공유 커뮤니티.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>
        <TopNavigation />
        {children}
      </body>
    </html>
  );
}
