import { loadLocalEnv } from "./loadEnv";
loadLocalEnv();

import { eq } from "drizzle-orm";
import { getDb } from "./index";
import { customers, discounts, orders, products, user } from "./schema";
import { getAuth } from "@/lib/auth";
import {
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

  console.log("Seeding Zeyra Glow products...");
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
        vendor: item.vendor ?? "Zeyra Glow",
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

  console.log("Seeding Zeyra Glow customers...");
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

  console.log("Seeding Zeyra Glow orders...");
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

  console.log("Seeding Zeyra Glow discounts...");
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

  console.log("Seeding default admin user...");
  const auth = getAuth();
  if (auth) {
    const adminEmail = "admin@zeyraglow.com";
    const [existingAdmin] = await db
      .select()
      .from(user)
      .where(eq(user.email, adminEmail))
      .limit(1);

    if (!existingAdmin) {
      await auth.api.signUpEmail({
        body: {
          name: "Zeyra Glow Admin",
          email: adminEmail,
          password: process.env.ADMIN_SEED_PASSWORD || "ZeyraAdmin2026!",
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
