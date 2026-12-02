import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { syncProductCollections } from "@/db/collection-sync";
import { products } from "@/db/schema";
import { mapDbProductToAdminRow } from "@/db/mappers";
import {
  INITIAL_ADMIN_PRODUCTS,
  type AdminProductRow,
} from "@/data/admin/storeData";

export async function GET() {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ source: "local", products: [] });
  }

  try {
    const rows = await db.select().from(products).orderBy(desc(products.id));
    return NextResponse.json({
      source: "supabase",
      products: rows.map(mapDbProductToAdminRow),
    });
  } catch (error) {
    return NextResponse.json(
      {
        source: "local",
        products: [],
        error: error instanceof Error ? error.message : "Failed to fetch products",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();

  if (!db) {
    return NextResponse.json({ source: "local", saved: false });
  }

  try {
    if (body?.action === "seed") {
      for (const item of INITIAL_ADMIN_PRODUCTS) {
        await db
          .insert(products)
          .values({
            slug: item.slug,
            sku: item.sku,
            name: item.name,
            description: item.description ?? "",
            category: item.category,
            status: item.status,
            priceAed: String(item.priceAed),
            inventory: item.inventory,
            size: item.size,
            image: item.image,
            mediaUrls: item.mediaUrls ?? [item.image],
            vendor: item.vendor ?? "Eeras",
          })
          .onConflictDoNothing({ target: products.sku });
      }
      const rows = await db.select().from(products).orderBy(desc(products.id));
      return NextResponse.json({
        source: "supabase",
        products: rows.map(mapDbProductToAdminRow),
      });
    }

    if (body?.action === "clear") {
      await db.delete(products);
      return NextResponse.json({ source: "supabase", products: [] });
    }

    const item = body as AdminProductRow & { collectionSlugs?: string[] };
    const [inserted] = await db
      .insert(products)
      .values({
        slug: item.slug,
        sku: item.sku,
        name: item.name,
        description: item.description ?? "",
        category: item.category || "Moroccan Body Care",
        status: item.status || "Active",
        priceAed: String(item.priceAed ?? 0),
        compareAtAed: item.compareAtAed || null,
        costAed: item.costAed || null,
        inventory: item.inventory ?? 0,
        size: item.size || "200ml",
        image: item.image || "/sites/zeyraglow/media/product-page-cream_jar.webp",
        mediaUrls: item.mediaUrls ?? [item.image],
        vendor: item.vendor || "Eeras",
        productType: item.productType || "None",
        collections: item.collections || null,
        tags: item.tags || null,
        themeTemplate: item.themeTemplate || "Default product",
        weight: item.weight || "0.0",
        weightUnit: item.weightUnit || "kg",
      })
      .onConflictDoUpdate({
        target: products.sku,
        set: {
          slug: item.slug,
          name: item.name,
          description: item.description ?? "",
          category: item.category || "Moroccan Body Care",
          status: item.status || "Active",
          priceAed: String(item.priceAed ?? 0),
          compareAtAed: item.compareAtAed || null,
          costAed: item.costAed || null,
          inventory: item.inventory ?? 0,
          size: item.size || "200ml",
          image: item.image || "/sites/zeyraglow/media/product-page-cream_jar.webp",
          mediaUrls: item.mediaUrls ?? [item.image],
          vendor: item.vendor || "Eeras",
          productType: item.productType || "None",
          collections: item.collections || null,
          tags: item.tags || null,
          themeTemplate: item.themeTemplate || "Default product",
          weight: item.weight || "0.0",
          weightUnit: item.weightUnit || "kg",
          updatedAt: new Date(),
        },
      })
      .returning();

    if (Array.isArray(item.collectionSlugs)) {
      await syncProductCollections(db, inserted.id, item.collectionSlugs);
    }

    revalidatePath("/", "layout");
    revalidatePath("/shop");
    revalidatePath(`/product/${inserted.slug}`);

    return NextResponse.json({
      source: "supabase",
      product: mapDbProductToAdminRow(inserted),
    });
  } catch (error) {
    return NextResponse.json(
      {
        source: "supabase",
        error: error instanceof Error ? error.message : "Failed to save product",
      },
      { status: 500 }
    );
  }
}
