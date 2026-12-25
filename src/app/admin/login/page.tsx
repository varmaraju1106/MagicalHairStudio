import type { Metadata } from "next";
import { AdminLoginClient } from "@/components/AdminLoginClient";

export const metadata: Metadata = {
  title: "Admin Login — Magical Hair Studio",
  description: "Secure credential login for the Magical Hair Studio admin console.",
};

export default function AdminLoginPage() {
  return <AdminLoginClient />;
}
