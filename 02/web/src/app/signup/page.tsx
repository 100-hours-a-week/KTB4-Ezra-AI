import { SignupPage } from "@/domains/Auth/containers/signup-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign up | Ezra Articles",
};

export default function Page() {
  return <SignupPage />;
}
