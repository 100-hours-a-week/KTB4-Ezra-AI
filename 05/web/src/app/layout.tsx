import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/domains/Auth/containers/AuthProvider";

export const metadata: Metadata = {
  title: "놀부법전 | Nolbu Law Code",
  description: "사소한 생활 분쟁을 장엄한 가짜 법조문으로 바꾸는 풍자 법정",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className="min-h-dvh bg-background antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
