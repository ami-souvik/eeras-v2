import type { Metadata } from "next";
import { ShopPage } from "@/components/sites/zeyraglow/ShopPage";

export const metadata: Metadata = {
  title: "Shop — Zeyra Glow",
  description:
    "Explore Zeyra Glow essentials formulated with Moroccan Nila, argan oil, and botanical care for daily body rituals.",
};

export default function ShopRoute() {
  return <ShopPage />;
}
