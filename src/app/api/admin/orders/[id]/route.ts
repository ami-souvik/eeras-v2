import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { orders } from "@/db/schema";
import { mapDbOrderToAdminOrder } from "@/db/mappers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const orderNumber = decodeURIComponent(id);
  const db = getDb();
  const body = await req.json();

  if (!db) {
    return NextResponse.json({ source: "local", updated: false });
  }

  try {
    const [updated] = await db
      .update(orders)
      .set({
        fulfillmentStatus: String(body.fulfillmentStatus || "Fulfilled"),
      })
      .where(eq(orders.orderNumber, orderNumber))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({
      source: "supabase",
      order: mapDbOrderToAdminOrder(updated),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update order" },
      { status: 500 }
    );
  }
}
