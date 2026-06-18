import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/domains/Auth/containers/AuthProvider";

export const metadata: Metadata = {
  title: "AI Chat",
  description: "Simple AI chat powered by the MiniGPT API",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
