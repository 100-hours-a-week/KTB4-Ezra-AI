import { SignupPage } from "@/domains/Auth/containers/signup-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign up | Education Community",
};

export default function Page() {
  return <SignupPage />;
}
