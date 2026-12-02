import { eq, inArray } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";
import { collectionProducts, collections } from "./schema";

export async function syncProductCollections(
  db: PostgresJsDatabase<typeof schema>,
  productId: number,
  collectionSlugs: string[]
) {
  await db
    .delete(collectionProducts)
    .where(eq(collectionProducts.productId, productId));

  const cleanSlugs = Array.from(
    new Set(collectionSlugs.map((s) => s.trim()).filter(Boolean))
  );
  if (cleanSlugs.length === 0) return;

  const matchedCols = await db
    .select({ id: collections.id })
    .from(collections)
    .where(inArray(collections.slug, cleanSlugs));

  for (const col of matchedCols) {
    await db
      .insert(collectionProducts)
      .values({ collectionId: col.id, productId, position: 0 })
      .onConflictDoNothing();
  }
}
