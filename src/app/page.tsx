import { HomePage } from "@/components/sites/zeyraglow/HomePage";
import { getStorefrontProducts } from "@/db/storefront";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await getStorefrontProducts();
  return <HomePage products={products} />;
}
