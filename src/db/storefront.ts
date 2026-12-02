import { asc, eq } from "drizzle-orm";
import { getDb } from "./index";
import { products as productsTable, type DbProduct } from "./schema";
import {
  PRODUCTS as STATIC_PRODUCTS,
  type ProductData,
} from "@/data/zeyraglow/products";

const staticBySlug = new Map(STATIC_PRODUCTS.map((p) => [p.slug, p]));

function mergeDbProduct(row: DbProduct, allSlugs: string[]): ProductData {
  const base = staticBySlug.get(row.slug);
  const price = Number(row.priceAed) || base?.price || 0;
  const mediaList =
    Array.isArray(row.mediaUrls) && row.mediaUrls.length > 0
      ? row.mediaUrls
      : [row.image];

  const primaryImage = row.image || mediaList[0] || base?.primaryImage || "/sites/zeyraglow/media/product-page-cream_jar.webp";
  const hoverImage = mediaList[1] || base?.hoverImage || primaryImage;
  const gallery = mediaList.length > 0 ? mediaList : base?.gallery ?? [primaryImage];
  const description = (row.description ?? "").trim();

  if (base) {
    return {
      ...base,
      id: row.id,
      slug: row.slug,
      name: row.name,
      price,
      size: row.size || base.size,
      pdpSubtitle: description || base.pdpSubtitle,
      homeSubtitle: description && description !== base.pdpSubtitle ? description : base.homeSubtitle,
      shopSubtitle: description && description !== base.pdpSubtitle ? description : base.shopSubtitle,
      collectionDesc: description && description !== base.pdpSubtitle ? description : base.collectionDesc,
      primaryImage,
      hoverImage,
      gallery,
    };
  }

  const fallbackSummary =
    description || `Crafted for daily body care rituals (${row.category}).`;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    price,
    size: row.size || "200ml",
    homeSubtitle: fallbackSummary,
    shopSubtitle: fallbackSummary,
    pdpSubtitle: fallbackSummary,
    collectionDesc:
      fallbackSummary.length > 64
        ? `${fallbackSummary.slice(0, 61)}…`
        : fallbackSummary,
    primaryImage,
    hoverImage,
    gallery,
    goodToKnow:
      "Made in the UAE. Best within 12 months after opening. Suitable for all skin types. For external use only.",
    collectionSlugs: allSlugs.filter((s) => s !== row.slug).slice(0, 3),
  };
}

export async function getStorefrontProducts(): Promise<ProductData[]> {
  const db = getDb();
  if (!db) return STATIC_PRODUCTS;

  try {
    const rows = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.status, "Active"))
      .orderBy(asc(productsTable.id));

    if (rows.length === 0) {
      // Check if table has any rows at all (e.g. if all were set to Draft vs unseeded)
      const anyRows = await db
        .select({ id: productsTable.id })
        .from(productsTable)
        .limit(1);
      return anyRows.length === 0 ? STATIC_PRODUCTS : [];
    }

    const allSlugs = rows.map((r) => r.slug);
    return rows.map((row) => mergeDbProduct(row, allSlugs));
  } catch {
    return STATIC_PRODUCTS;
  }
}

export async function getStorefrontProductBySlug(
  slug: string
): Promise<{ product: ProductData | undefined; allProducts: ProductData[] }> {
  const allProducts = await getStorefrontProducts();
  const product = allProducts.find((p) => p.slug === slug);
  return { product, allProducts };
}
