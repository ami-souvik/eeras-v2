import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductPage } from "@/components/sites/zeyraglow/ProductPage";
import { getStorefrontProductBySlug } from "@/db/storefront";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getStorefrontProductBySlug(slug);
  if (!product) {
    return { title: "Product not found — Eeras" };
  }
  return {
    title: `${product.name} — Eeras`,
    description: product.pdpSubtitle,
  };
}

export default async function ProductRoute({ params }: PageProps) {
  const { slug } = await params;
  const { product, allProducts } = await getStorefrontProductBySlug(slug);
  if (!product) {
    notFound();
  }
  return <ProductPage product={product} allProducts={allProducts} />;
}
