import { NextRequest, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { collectionProducts, collections, products } from "@/db/schema";
import {
  INITIAL_ADMIN_COLLECTIONS,
  type AdminCollection,
} from "@/data/admin/storeData";

export async function GET() {
  const db = getDb();
  if (!db) {
    return NextResponse.json({
      source: "local",
      collections: INITIAL_ADMIN_COLLECTIONS,
    });
  }

  try {
    const colRows = await db
      .select()
      .from(collections)
      .orderBy(asc(collections.id));

    const links = await db
      .select({
        collectionId: collectionProducts.collectionId,
        productSlug: products.slug,
      })
      .from(collectionProducts)
      .innerJoin(products, eq(collectionProducts.productId, products.id))
      .orderBy(asc(collectionProducts.position));

    const slugsByCol = new Map<number, string[]>();
    for (const link of links) {
      const arr = slugsByCol.get(link.collectionId) ?? [];
      arr.push(link.productSlug);
      slugsByCol.set(link.collectionId, arr);
    }

    const mapped: AdminCollection[] = colRows.map((c) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      description: c.description ?? "",
      image: c.image ?? null,
      collectionType: c.collectionType === "automated" ? "automated" : "manual",
      conditions: Array.isArray(c.conditions) ? c.conditions : [],
      sortOrder: c.sortOrder,
      salesChannels: c.salesChannels,
      themeTemplate: c.themeTemplate,
      seoTitle: c.seoTitle ?? undefined,
      seoDescription: c.seoDescription ?? undefined,
      productSlugs: slugsByCol.get(c.id) ?? [],
    }));

    return NextResponse.json({ source: "supabase", collections: mapped });
  } catch {
    return NextResponse.json({
      source: "local",
      collections: INITIAL_ADMIN_COLLECTIONS,
    });
  }
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = (await req.json()) as Partial<AdminCollection>;

  if (!db) {
    return NextResponse.json({ source: "local", saved: false });
  }

  try {
    const cleanTitle = (body.title || "Untitled collection").trim();
    const slug =
      (body.slug || "").trim() ||
      cleanTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") ||
      `collection-${Date.now()}`;

    const [created] = await db
      .insert(collections)
      .values({
        slug,
        title: cleanTitle,
        description: body.description ?? "",
        image: body.image ?? null,
        collectionType: body.collectionType === "automated" ? "automated" : "manual",
        conditions: Array.isArray(body.conditions) ? body.conditions : [],
        sortOrder: body.sortOrder || "most-relevant",
        salesChannels: body.salesChannels ?? 2,
        themeTemplate: body.themeTemplate || "Default collection",
        seoTitle: body.seoTitle || null,
        seoDescription: body.seoDescription || null,
      })
      .returning();

    const productSlugs = Array.isArray(body.productSlugs) ? body.productSlugs : [];
    if (productSlugs.length > 0) {
      const allProducts = await db
        .select({ id: products.id, slug: products.slug })
        .from(products);
      const idBySlug = new Map(allProducts.map((p) => [p.slug, p.id]));
      for (let i = 0; i < productSlugs.length; i++) {
        const pid = idBySlug.get(productSlugs[i]);
        if (pid) {
          await db
            .insert(collectionProducts)
            .values({ collectionId: created.id, productId: pid, position: i })
            .onConflictDoNothing();
        }
      }
    }

    return NextResponse.json({
      source: "supabase",
      collection: {
        id: created.id,
        slug: created.slug,
        title: created.title,
        description: created.description ?? "",
        image: created.image ?? null,
        collectionType: created.collectionType === "automated" ? "automated" : "manual",
        conditions: Array.isArray(created.conditions) ? created.conditions : [],
        sortOrder: created.sortOrder,
        salesChannels: created.salesChannels,
        themeTemplate: created.themeTemplate,
        seoTitle: created.seoTitle ?? undefined,
        seoDescription: created.seoDescription ?? undefined,
        productSlugs,
      } satisfies AdminCollection,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to create collection",
      },
      { status: 500 }
    );
  }
}
