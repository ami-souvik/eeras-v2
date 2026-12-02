import { eq } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";
import { productVariants, type ProductVariantInput } from "./schema";

export async function syncProductVariants(
  db: PostgresJsDatabase<typeof schema>,
  productId: number,
  variants: ProductVariantInput[]
) {
  await db
    .delete(productVariants)
    .where(eq(productVariants.productId, productId));

  if (!variants.length) return;

  for (let i = 0; i < variants.length; i++) {
    const v = variants[i];
    await db.insert(productVariants).values({
      productId,
      variantKey: v.id || `var-${i + 1}`,
      title: v.title,
      optionValues: v.optionValues || {},
      priceAed: String(v.priceAed ?? 0),
      inventory: Number(v.inventory) || 0,
      sku: v.sku || "",
      image: v.image || null,
      position: i,
    });
  }
}
