import type { Metadata } from "next";
import { ShopPage } from "@/components/sites/zeyraglow/ShopPage";
import { getStorefrontProducts } from "@/db/storefront";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop — Eeras",
  description:
    "Explore Eeras essentials formulated with Moroccan Nila, argan oil, and botanical care for daily body rituals.",
};

export default async function ShopRoute() {
  const products = await getStorefrontProducts();
  return <ShopPage products={products} />;
}
