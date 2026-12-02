import { loadLocalEnv } from "./loadEnv";
loadLocalEnv();

import { eq } from "drizzle-orm";
import { getDb } from "./index";
import {
  collectionProducts,
  collections,
  customers,
  discounts,
  orders,
  products,
  user,
} from "./schema";
import { getAuth } from "@/lib/auth";
import {
  INITIAL_ADMIN_COLLECTIONS,
  INITIAL_ADMIN_CUSTOMERS,
  INITIAL_ADMIN_DISCOUNTS,
  INITIAL_ADMIN_ORDERS,
  INITIAL_ADMIN_PRODUCTS,
} from "@/data/admin/storeData";

async function seed() {
  const db = getDb();
  if (!db) {
    console.error("DATABASE_URL is not set. Copy .env.example to .env.local and set DATABASE_URL.");
    process.exit(1);
  }

  console.log("Seeding Eeras products...");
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
      .onConflictDoUpdate({
        target: products.sku,
        set: {
          name: item.name,
          priceAed: String(item.priceAed),
          inventory: item.inventory,
          image: item.image,
          mediaUrls: item.mediaUrls ?? [item.image],
          updatedAt: new Date(),
        },
      });
  }

  console.log("Seeding Eeras customers...");
  for (const c of INITIAL_ADMIN_CUSTOMERS) {
    await db
      .insert(customers)
      .values({
        name: c.name,
        email: c.email,
        location: c.location,
        ordersCount: c.ordersCount,
        totalSpentAed: String(c.totalSpentAed),
        segment: c.segment,
      })
      .onConflictDoNothing({ target: customers.email });
  }

  console.log("Seeding Eeras orders...");
  for (const o of INITIAL_ADMIN_ORDERS) {
    await db
      .insert(orders)
      .values({
        orderNumber: o.id,
        customerName: o.customer,
        customerEmail: o.email,
        emirate: o.emirate,
        itemsSummary: o.itemsSummary,
        itemCount: o.itemCount,
        totalAed: String(o.totalAed),
        paymentStatus: o.paymentStatus,
        fulfillmentStatus: o.fulfillmentStatus,
        channel: o.channel,
      })
      .onConflictDoNothing({ target: orders.orderNumber });
  }

  console.log("Seeding Eeras discounts...");
  for (const d of INITIAL_ADMIN_DISCOUNTS) {
    await db
      .insert(discounts)
      .values({
        code: d.code,
        title: d.title,
        type: d.type,
        valueLabel: d.valueLabel,
        uses: d.uses,
        status: d.status,
      })
      .onConflictDoNothing({ target: discounts.code });
  }

  console.log("Seeding Eeras collections...");
  const allDbProducts = await db.select().from(products);
  const productIdBySlug = new Map(allDbProducts.map((p) => [p.slug, p.id]));

  for (const col of INITIAL_ADMIN_COLLECTIONS) {
    const [savedCol] = await db
      .insert(collections)
      .values({
        slug: col.slug,
        title: col.title,
        description: col.description,
        image: col.image,
        collectionType: col.collectionType,
        conditions: col.conditions,
        sortOrder: col.sortOrder,
        salesChannels: col.salesChannels,
        themeTemplate: col.themeTemplate,
      })
      .onConflictDoNothing({ target: collections.slug })
      .returning();

    const colId =
      savedCol?.id ??
      (
        await db
          .select({ id: collections.id })
          .from(collections)
          .where(eq(collections.slug, col.slug))
          .limit(1)
      )[0]?.id;

    if (colId) {
      for (let i = 0; i < col.productSlugs.length; i++) {
        const pid = productIdBySlug.get(col.productSlugs[i]);
        if (pid) {
          await db
            .insert(collectionProducts)
            .values({ collectionId: colId, productId: pid, position: i })
            .onConflictDoNothing();
        }
      }
    }
  }

  console.log("Seeding default admin user...");
  const auth = getAuth();
  if (auth) {
    const adminEmail = "admin@eeras.com";
    const [existingAdmin] = await db
      .select()
      .from(user)
      .where(eq(user.email, adminEmail))
      .limit(1);

    if (!existingAdmin) {
      await auth.api.signUpEmail({
        body: {
          name: "Eeras Admin",
          email: adminEmail,
          password: process.env.ADMIN_SEED_PASSWORD || "EerasAdmin2026!",
        },
      });
    }
    await db
      .update(user)
      .set({ role: "admin" })
      .where(eq(user.email, adminEmail));
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
