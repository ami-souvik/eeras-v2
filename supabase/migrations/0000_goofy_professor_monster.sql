CREATE TABLE "customers" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"location" text DEFAULT 'Dubai, UAE' NOT NULL,
	"orders_count" integer DEFAULT 1 NOT NULL,
	"total_spent_aed" numeric(10, 2) DEFAULT '0' NOT NULL,
	"segment" text DEFAULT 'New subscribers' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "customers_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "discounts" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"title" text NOT NULL,
	"type" text DEFAULT 'Percentage' NOT NULL,
	"value_label" text NOT NULL,
	"uses" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'Active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "discounts_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_number" text NOT NULL,
	"customer_name" text NOT NULL,
	"customer_email" text NOT NULL,
	"emirate" text DEFAULT 'Dubai' NOT NULL,
	"items_summary" text NOT NULL,
	"item_count" integer DEFAULT 1 NOT NULL,
	"total_aed" numeric(10, 2) NOT NULL,
	"payment_status" text DEFAULT 'Paid' NOT NULL,
	"fulfillment_status" text DEFAULT 'Unfulfilled' NOT NULL,
	"channel" text DEFAULT 'Online Store' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_order_number_unique" UNIQUE("order_number")
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"sku" text NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '',
	"category" text DEFAULT 'Moroccan Body Care' NOT NULL,
	"status" text DEFAULT 'Active' NOT NULL,
	"price_aed" numeric(10, 2) DEFAULT '0' NOT NULL,
	"compare_at_aed" numeric(10, 2),
	"cost_aed" numeric(10, 2),
	"inventory" integer DEFAULT 0 NOT NULL,
	"size" text DEFAULT '200ml' NOT NULL,
	"image" text DEFAULT '/sites/zeyraglow/media/product-page-cream_jar.webp' NOT NULL,
	"media_urls" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"vendor" text DEFAULT 'Zeyra Glow' NOT NULL,
	"product_type" text DEFAULT 'None',
	"collections" text,
	"tags" text,
	"theme_template" text DEFAULT 'Default product' NOT NULL,
	"weight" text DEFAULT '0.0',
	"weight_unit" text DEFAULT 'kg',
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "products_slug_unique" UNIQUE("slug"),
	CONSTRAINT "products_sku_unique" UNIQUE("sku")
);
