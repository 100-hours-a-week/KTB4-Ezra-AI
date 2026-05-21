import type { Metadata } from "next";
import { TopNavigation } from "@/components/top-navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: "Education Community",
  description: "A simple vertical article feed built with Next.js.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <TopNavigation />
        {children}
      </body>
    </html>
  );
}
