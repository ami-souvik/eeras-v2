import {
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export interface CollectionCondition {
  field: "title" | "category" | "price";
  operator: "contains" | "equals" | "greater_than";
  value: string;
}

export interface ProductOptionValue {
  label: string;
  colorHex?: string;
}

export interface ProductOption {
  name: string;
  values: ProductOptionValue[];
}

export interface ProductVariantInput {
  id: string;
  title: string;
  optionValues: Record<string, string>;
  priceAed: number;
  inventory: number;
  sku: string;
  image?: string;
}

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
  vendor: text("vendor").notNull().default("Eeras"),
  productType: text("product_type").default("None"),
  collections: text("collections"),
  tags: text("tags"),
  themeTemplate: text("theme_template").notNull().default("Default product"),
  weight: text("weight").default("0.0"),
  weightUnit: text("weight_unit").default("kg"),
  options: jsonb("options").$type<ProductOption[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const productVariants = pgTable("product_variants", {
  id: serial("id").primaryKey(),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  variantKey: text("variant_key").notNull(),
  title: text("title").notNull(),
  optionValues: jsonb("option_values")
    .$type<Record<string, string>>()
    .notNull()
    .default({}),
  priceAed: numeric("price_aed", { precision: 10, scale: 2 })
    .notNull()
    .default("0"),
  inventory: integer("inventory").notNull().default(0),
  sku: text("sku").default(""),
  image: text("image"),
  position: integer("position").notNull().default(0),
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

export const collections = pgTable("collections", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").default(""),
  image: text("image"),
  collectionType: text("collection_type").notNull().default("manual"),
  conditions: jsonb("conditions")
    .$type<CollectionCondition[]>()
    .notNull()
    .default([]),
  sortOrder: text("sort_order").notNull().default("most-relevant"),
  salesChannels: integer("sales_channels").notNull().default(2),
  themeTemplate: text("theme_template").notNull().default("Default collection"),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const collectionProducts = pgTable(
  "collection_products",
  {
    id: serial("id").primaryKey(),
    collectionId: integer("collection_id")
      .notNull()
      .references(() => collections.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
  },
  (table) => [
    uniqueIndex("collection_products_unique_idx").on(
      table.collectionId,
      table.productId
    ),
  ]
);

export * from "./auth-schema";

export type DbProduct = typeof products.$inferSelect;
export type NewDbProduct = typeof products.$inferInsert;
export type DbOrder = typeof orders.$inferSelect;
export type NewDbOrder = typeof orders.$inferInsert;
export type DbCollection = typeof collections.$inferSelect;
export type NewDbCollection = typeof collections.$inferInsert;
