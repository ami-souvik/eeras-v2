import {
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  sku: text("sku").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").default(""),
  category: text("category").notNull().default("Moroccan Body Care"),
  status: text("status").notNull().default("Active"),
  priceAed: numeric("price_aed", { precision: 10, scale: 2 }).notNull().default("0"),
  compareAtAed: numeric("compare_at_aed", { precision: 10, scale: 2 }),
  costAed: numeric("cost_aed", { precision: 10, scale: 2 }),
  inventory: integer("inventory").notNull().default(0),
  size: text("size").notNull().default("200ml"),
  image: text("image")
    .notNull()
    .default("/sites/zeyraglow/media/product-page-cream_jar.webp"),
  mediaUrls: jsonb("media_urls").$type<string[]>().notNull().default([]),
  vendor: text("vendor").notNull().default("Zeyra Glow"),
  productType: text("product_type").default("None"),
  collections: text("collections"),
  tags: text("tags"),
  themeTemplate: text("theme_template").notNull().default("Default product"),
  weight: text("weight").default("0.0"),
  weightUnit: text("weight_unit").default("kg"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  emirate: text("emirate").notNull().default("Dubai"),
  itemsSummary: text("items_summary").notNull(),
  itemCount: integer("item_count").notNull().default(1),
  totalAed: numeric("total_aed", { precision: 10, scale: 2 }).notNull(),
  paymentStatus: text("payment_status").notNull().default("Paid"),
  fulfillmentStatus: text("fulfillment_status").notNull().default("Unfulfilled"),
  channel: text("channel").notNull().default("Online Store"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  location: text("location").notNull().default("Dubai, UAE"),
  ordersCount: integer("orders_count").notNull().default(1),
  totalSpentAed: numeric("total_spent_aed", { precision: 10, scale: 2 })
    .notNull()
    .default("0"),
  segment: text("segment").notNull().default("New subscribers"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const discounts = pgTable("discounts", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  type: text("type").notNull().default("Percentage"),
  valueLabel: text("value_label").notNull(),
  uses: integer("uses").notNull().default(0),
  status: text("status").notNull().default("Active"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export * from "./auth-schema";

export type DbProduct = typeof products.$inferSelect;
export type NewDbProduct = typeof products.$inferInsert;
export type DbOrder = typeof orders.$inferSelect;
export type NewDbOrder = typeof orders.$inferInsert;
