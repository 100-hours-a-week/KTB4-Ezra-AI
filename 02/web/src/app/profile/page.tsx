import type { Metadata } from "next";
import { ProfilePage } from "@/domains/Auth/containers/profile-page";

export const metadata: Metadata = {
  title: "Profile – Education Community",
};

export default function Page() {
  return <ProfilePage />;
}
