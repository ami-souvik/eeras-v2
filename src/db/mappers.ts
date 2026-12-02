import type { DbOrder, DbProduct, ProductVariantInput } from "./schema";
import type { AdminOrder, AdminProductRow } from "@/data/admin/storeData";

export function mapDbProductToAdminRow(
  row: DbProduct,
  variants: ProductVariantInput[] = []
): AdminProductRow {
  return {
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    image: row.image,
    mediaUrls: Array.isArray(row.mediaUrls) && row.mediaUrls.length ? row.mediaUrls : [row.image],
    status: row.status === "Draft" ? "Draft" : "Active",
    inventory: row.inventory,
    category: row.category,
    priceAed: Number(row.priceAed) || 0,
    size: row.size,
    description: row.description ?? "",
    compareAtAed: row.compareAtAed ?? undefined,
    costAed: row.costAed ?? undefined,
    vendor: row.vendor,
    productType: row.productType ?? "None",
    collections: row.collections ?? undefined,
    tags: row.tags ?? undefined,
    themeTemplate: row.themeTemplate,
    weight: row.weight ?? "0.0",
    weightUnit: row.weightUnit ?? "kg",
    options: Array.isArray(row.options) ? row.options : [],
    variants,
  };
}

export function mapDbOrderToAdminOrder(row: DbOrder): AdminOrder {
  const formattedDate = row.createdAt
    ? new Date(row.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : "Today";

  return {
    id: row.orderNumber,
    date: formattedDate,
    customer: row.customerName,
    email: row.customerEmail,
    emirate: row.emirate,
    itemsSummary: row.itemsSummary,
    itemCount: row.itemCount,
    totalAed: Number(row.totalAed) || 0,
    paymentStatus:
      row.paymentStatus === "Pending"
        ? "Pending"
        : row.paymentStatus === "Refunded"
          ? "Refunded"
          : "Paid",
    fulfillmentStatus:
      row.fulfillmentStatus === "Fulfilled"
        ? "Fulfilled"
        : row.fulfillmentStatus === "In transit"
          ? "In transit"
          : "Unfulfilled",
    channel: row.channel === "Instagram" ? "Instagram" : "Online Store",
  };
}
