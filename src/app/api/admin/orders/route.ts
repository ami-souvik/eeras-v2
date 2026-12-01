import { NextRequest, NextResponse } from "next/server";
import { desc, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { customers, orders } from "@/db/schema";
import { mapDbOrderToAdminOrder } from "@/db/mappers";
import { INITIAL_ADMIN_ORDERS } from "@/data/admin/storeData";

export async function GET() {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ source: "local", orders: INITIAL_ADMIN_ORDERS });
  }

  try {
    const rows = await db.select().from(orders).orderBy(desc(orders.id));
    return NextResponse.json({
      source: "supabase",
      orders: rows.map(mapDbOrderToAdminOrder),
    });
  } catch (error) {
    return NextResponse.json(
      {
        source: "local",
        orders: INITIAL_ADMIN_ORDERS,
        error: error instanceof Error ? error.message : "Failed to fetch orders",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();

  if (!db) {
    return NextResponse.json({ source: "local", created: false });
  }

  try {
    const orderNumber = `#${Math.floor(1015 + Math.random() * 8900)}`;
    const customerName = String(body.fullName || "Guest Customer");
    const customerEmail = String(body.email || "guest@example.ae");
    const emirate = String(body.emirate || "Dubai");
    const totalAed = Number(body.totalAed || 0);

    const [created] = await db
      .insert(orders)
      .values({
        orderNumber,
        customerName,
        customerEmail,
        emirate,
        itemsSummary: String(body.itemsSummary || "Zeyra Glow Ritual"),
        itemCount: Number(body.itemCount || 1),
        totalAed: String(totalAed),
        paymentStatus: "Paid",
        fulfillmentStatus: "Unfulfilled",
        channel: "Online Store",
      })
      .returning();

    await db
      .insert(customers)
      .values({
        name: customerName,
        email: customerEmail,
        location: `${emirate}, UAE`,
        ordersCount: 1,
        totalSpentAed: String(totalAed),
        segment: "New subscribers",
      })
      .onConflictDoUpdate({
        target: customers.email,
        set: {
          ordersCount: sql`${customers.ordersCount} + 1`,
          totalSpentAed: sql`${customers.totalSpentAed} + ${totalAed}`,
        },
      });

    return NextResponse.json({
      source: "supabase",
      order: mapDbOrderToAdminOrder(created),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create order" },
      { status: 500 }
    );
  }
}
