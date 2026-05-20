import { LoginPage } from "@/domains/Auth/containers/login-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Log in | Ezra Articles",
};

export default function Page() {
  return <LoginPage />;
}
