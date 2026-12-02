import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { asc, eq, or } from "drizzle-orm";
import { getDb } from "@/db";
import { syncProductCollections } from "@/db/collection-sync";
import { syncProductVariants } from "@/db/variant-sync";
import { products, productVariants } from "@/db/schema";
import { mapDbProductToAdminRow } from "@/db/mappers";
import type { AdminProductRow } from "@/data/admin/storeData";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ sku: string }> }
) {
  const { sku } = await context.params;
  const db = getDb();
  if (!db) {
    return NextResponse.json({ source: "local", product: null });
  }

  try {
    const [row] = await db
      .select()
      .from(products)
      .where(or(eq(products.sku, sku), eq(products.slug, sku)))
      .limit(1);

    if (!row) {
      return NextResponse.json({ source: "supabase", product: null }, { status: 404 });
    }

    const variantRows = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, row.id))
      .orderBy(asc(productVariants.position));

    return NextResponse.json({
      source: "supabase",
      product: mapDbProductToAdminRow(
        row,
        variantRows.map((v) => ({
          id: v.variantKey,
          title: v.title,
          optionValues: v.optionValues || {},
          priceAed: Number(v.priceAed) || 0,
          inventory: v.inventory,
          sku: v.sku || "",
          image: v.image || undefined,
        }))
      ),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load product" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ sku: string }> }
) {
  const { sku } = await context.params;
  const db = getDb();
  const body = (await req.json()) as Partial<AdminProductRow> & {
    collectionSlugs?: string[];
  };

  if (!db) {
    return NextResponse.json({ source: "local", saved: false });
  }

  try {
    const [updated] = await db
      .update(products)
      .set({
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.slug !== undefined ? { slug: body.slug } : {}),
        ...(body.sku !== undefined ? { sku: body.sku } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.category !== undefined ? { category: body.category } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
        ...(body.priceAed !== undefined ? { priceAed: String(body.priceAed) } : {}),
        ...(body.compareAtAed !== undefined ? { compareAtAed: body.compareAtAed || null } : {}),
        ...(body.costAed !== undefined ? { costAed: body.costAed || null } : {}),
        ...(body.inventory !== undefined ? { inventory: body.inventory } : {}),
        ...(body.size !== undefined ? { size: body.size } : {}),
        ...(body.image !== undefined ? { image: body.image } : {}),
        ...(body.mediaUrls !== undefined ? { mediaUrls: body.mediaUrls } : {}),
        ...(body.vendor !== undefined ? { vendor: body.vendor } : {}),
        ...(body.productType !== undefined ? { productType: body.productType } : {}),
        ...(body.collections !== undefined ? { collections: body.collections || null } : {}),
        ...(body.tags !== undefined ? { tags: body.tags || null } : {}),
        ...(body.themeTemplate !== undefined ? { themeTemplate: body.themeTemplate } : {}),
        ...(body.weight !== undefined ? { weight: body.weight } : {}),
        ...(body.weightUnit !== undefined ? { weightUnit: body.weightUnit } : {}),
        ...(body.options !== undefined ? { options: body.options } : {}),
        updatedAt: new Date(),
      })
      .where(or(eq(products.sku, sku), eq(products.slug, sku)))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (Array.isArray(body.collectionSlugs)) {
      await syncProductCollections(db, updated.id, body.collectionSlugs);
    }
    if (Array.isArray(body.variants)) {
      await syncProductVariants(db, updated.id, body.variants);
    }

    revalidatePath("/", "layout");
    revalidatePath("/shop");
    revalidatePath(`/product/${updated.slug}`);

    return NextResponse.json({
      source: "supabase",
      product: mapDbProductToAdminRow(updated, body.variants ?? []),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ sku: string }> }
) {
  const { sku } = await context.params;
  const db = getDb();
  if (!db) {
    return NextResponse.json({ source: "local", deleted: false });
  }

  try {
    await db
      .delete(products)
      .where(or(eq(products.sku, sku), eq(products.slug, sku)));
    revalidatePath("/", "layout");
    revalidatePath("/shop");
    return NextResponse.json({ source: "supabase", deleted: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete product" },
      { status: 500 }
    );
  }
}
