import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Dashboard — Magical Hair Studio",
  description:
    "Manage categories, FK-linked subcategories, product masters, products, orders, fulfillment, returns, pending carts, and wishlists.",
};

export default function AdminDashboardPage() {
  return <AdminDashboardClient />;
}
