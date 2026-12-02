import { NextRequest, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { collectionProducts, collections, products } from "@/db/schema";
import { mapDbProductToAdminRow } from "@/db/mappers";
import {
  INITIAL_ADMIN_COLLECTIONS,
  INITIAL_ADMIN_PRODUCTS,
  type AdminCollection,
} from "@/data/admin/storeData";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const db = getDb();

  if (!db) {
    const col = INITIAL_ADMIN_COLLECTIONS.find((c) => c.slug === slug) ?? null;
    return NextResponse.json({
      source: "local",
      collection: col,
      products: INITIAL_ADMIN_PRODUCTS,
    });
  }

  try {
    const [col] = await db
      .select()
      .from(collections)
      .where(eq(collections.slug, slug))
      .limit(1);

    const allProductRows = await db
      .select()
      .from(products)
      .orderBy(asc(products.id));
    const allProducts = allProductRows.map((row) => mapDbProductToAdminRow(row));

    if (!col) {
      return NextResponse.json(
        { source: "supabase", collection: null, products: allProducts },
        { status: 404 }
      );
    }

    const links = await db
      .select({ productSlug: products.slug })
      .from(collectionProducts)
      .innerJoin(products, eq(collectionProducts.productId, products.id))
      .where(eq(collectionProducts.collectionId, col.id))
      .orderBy(asc(collectionProducts.position));

    const collection: AdminCollection = {
      id: col.id,
      slug: col.slug,
      title: col.title,
      description: col.description ?? "",
      image: col.image ?? null,
      collectionType: col.collectionType === "automated" ? "automated" : "manual",
      conditions: Array.isArray(col.conditions) ? col.conditions : [],
      sortOrder: col.sortOrder,
      salesChannels: col.salesChannels,
      themeTemplate: col.themeTemplate,
      seoTitle: col.seoTitle ?? undefined,
      seoDescription: col.seoDescription ?? undefined,
      productSlugs: links.map((l) => l.productSlug),
    };

    return NextResponse.json({
      source: "supabase",
      collection,
      products: allProducts.length > 0 ? allProducts : INITIAL_ADMIN_PRODUCTS,
    });
  } catch {
    const col = INITIAL_ADMIN_COLLECTIONS.find((c) => c.slug === slug) ?? null;
    return NextResponse.json({
      source: "local",
      collection: col,
      products: INITIAL_ADMIN_PRODUCTS,
    });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const db = getDb();
  const body = (await req.json()) as Partial<AdminCollection>;

  if (!db) {
    return NextResponse.json({ source: "local", updated: false });
  }

  try {
    const [updated] = await db
      .update(collections)
      .set({
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.slug !== undefined ? { slug: body.slug } : {}),
        ...(body.description !== undefined
          ? { description: body.description }
          : {}),
        ...(body.image !== undefined ? { image: body.image } : {}),
        ...(body.collectionType !== undefined
          ? { collectionType: body.collectionType }
          : {}),
        ...(body.conditions !== undefined
          ? { conditions: body.conditions }
          : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: body.sortOrder } : {}),
        ...(body.salesChannels !== undefined
          ? { salesChannels: body.salesChannels }
          : {}),
        ...(body.themeTemplate !== undefined
          ? { themeTemplate: body.themeTemplate }
          : {}),
        ...(body.seoTitle !== undefined
          ? { seoTitle: body.seoTitle || null }
          : {}),
        ...(body.seoDescription !== undefined
          ? { seoDescription: body.seoDescription || null }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(collections.slug, slug))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Collection not found" },
        { status: 404 }
      );
    }

    if (Array.isArray(body.productSlugs)) {
      await db
        .delete(collectionProducts)
        .where(eq(collectionProducts.collectionId, updated.id));

      const allProducts = await db
        .select({ id: products.id, slug: products.slug })
        .from(products);
      const idBySlug = new Map(allProducts.map((p) => [p.slug, p.id]));

      for (let i = 0; i < body.productSlugs.length; i++) {
        const pid = idBySlug.get(body.productSlugs[i]);
        if (pid) {
          await db
            .insert(collectionProducts)
            .values({ collectionId: updated.id, productId: pid, position: i })
            .onConflictDoNothing();
        }
      }
    }

    return NextResponse.json({
      source: "supabase",
      collection: {
        id: updated.id,
        slug: updated.slug,
        title: updated.title,
        description: updated.description ?? "",
        image: updated.image ?? null,
        collectionType:
          updated.collectionType === "automated" ? "automated" : "manual",
        conditions: Array.isArray(updated.conditions) ? updated.conditions : [],
        sortOrder: updated.sortOrder,
        salesChannels: updated.salesChannels,
        themeTemplate: updated.themeTemplate,
        seoTitle: updated.seoTitle ?? undefined,
        seoDescription: updated.seoDescription ?? undefined,
        productSlugs: body.productSlugs ?? [],
      } satisfies AdminCollection,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to update collection",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const db = getDb();

  if (!db) {
    return NextResponse.json({ source: "local", deleted: false });
  }

  try {
    await db.delete(collections).where(eq(collections.slug, slug));
    return NextResponse.json({ source: "supabase", deleted: true });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to delete collection",
      },
      { status: 500 }
    );
  }
}
