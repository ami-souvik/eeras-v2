import { PRODUCTS } from "@/data/zeyraglow/products";
import type { ProductOption, ProductVariantInput } from "@/db/schema";

export type OrderPaymentStatus = "Paid" | "Pending" | "Refunded";
export type OrderFulfillmentStatus = "Fulfilled" | "Unfulfilled" | "In transit";

export interface AdminOrder {
  id: string;
  date: string;
  customer: string;
  email: string;
  emirate: string;
  itemsSummary: string;
  itemCount: number;
  totalAed: number;
  paymentStatus: OrderPaymentStatus;
  fulfillmentStatus: OrderFulfillmentStatus;
  channel: "Online Store" | "Instagram";
}

export interface AdminProductRow {
  slug: string;
  sku: string;
  name: string;
  image: string;
  status: "Active" | "Draft";
  inventory: number;
  category: string;
  priceAed: number;
  size: string;
  description?: string;
  compareAtAed?: string;
  costAed?: string;
  vendor?: string;
  productType?: string;
  collections?: string;
  tags?: string;
  themeTemplate?: string;
  weight?: string;
  weightUnit?: string;
  mediaUrls?: string[];
  options?: ProductOption[];
  variants?: ProductVariantInput[];
}

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  location: string;
  ordersCount: number;
  totalSpentAed: number;
  segment: "Repeat buyers" | "VIP" | "New subscribers";
}

export interface AdminDiscount {
  code: string;
  title: string;
  type: "Percentage" | "Free shipping" | "Fixed amount";
  valueLabel: string;
  uses: number;
  status: "Active" | "Scheduled" | "Expired";
}

export const INITIAL_ADMIN_PRODUCTS: AdminProductRow[] = PRODUCTS.map((p, idx) => ({
  slug: p.slug,
  sku: ["ZG-CREAM-200", "ZG-SCRUB-250", "ZG-POWDER-100", "ZG-BAG-01"][idx] ?? `ZG-SKU-${idx + 1}`,
  name: p.name,
  image: p.primaryImage,
  status: "Active",
  inventory: [48, 34, 62, 29][idx] ?? 25,
  category: p.slug === "signature-bag" ? "Gift Sets & Bags" : "Moroccan Body Care",
  priceAed: p.price,
  size: p.size ?? "Standard",
  description: p.pdpSubtitle,
  vendor: "Eeras",
  mediaUrls: p.gallery,
}));

export const INITIAL_ADMIN_ORDERS: AdminOrder[] = [
  {
    id: "#1014",
    date: "Today at 11:42 AM",
    customer: "Amira Al Maktoum",
    email: "amira.m@example.ae",
    emirate: "Dubai",
    itemsSummary: "Glow Nila Body Cream, Glow Nila Body Scrub",
    itemCount: 2,
    totalAed: 248,
    paymentStatus: "Paid",
    fulfillmentStatus: "Unfulfilled",
    channel: "Online Store",
  },
  {
    id: "#1013",
    date: "Today at 9:18 AM",
    customer: "Noura Al Hashimi",
    email: "noura.h@example.ae",
    emirate: "Abu Dhabi",
    itemsSummary: "The Eeras Ritual Bag",
    itemCount: 1,
    totalAed: 52,
    paymentStatus: "Paid",
    fulfillmentStatus: "In transit",
    channel: "Instagram",
  },
  {
    id: "#1012",
    date: "Yesterday at 6:05 PM",
    customer: "Layla Mansoor",
    email: "layla.mansoor@example.ae",
    emirate: "Sharjah",
    itemsSummary: "Glow Nila Powder × 2, Glow Nila Body Cream",
    itemCount: 3,
    totalAed: 287,
    paymentStatus: "Paid",
    fulfillmentStatus: "Fulfilled",
    channel: "Online Store",
  },
  {
    id: "#1011",
    date: "Yesterday at 1:30 PM",
    customer: "Sara Al Suwaidi",
    email: "sara.s@example.ae",
    emirate: "Dubai",
    itemsSummary: "Glow Nila Body Scrub",
    itemCount: 1,
    totalAed: 136,
    paymentStatus: "Pending",
    fulfillmentStatus: "Unfulfilled",
    channel: "Online Store",
  },
  {
    id: "#1010",
    date: "Nov 29 at 4:12 PM",
    customer: "Reem Khalid",
    email: "reem.k@example.ae",
    emirate: "Ras Al Khaimah",
    itemsSummary: "Glow Nila Body Cream, Glow Nila Powder",
    itemCount: 2,
    totalAed: 208,
    paymentStatus: "Paid",
    fulfillmentStatus: "Fulfilled",
    channel: "Instagram",
  },
  {
    id: "#1009",
    date: "Nov 28 at 8:50 PM",
    customer: "Mariam Al Dhaheri",
    email: "mariam.d@example.ae",
    emirate: "Abu Dhabi",
    itemsSummary: "Glow Nila Body Cream × 2",
    itemCount: 2,
    totalAed: 258,
    paymentStatus: "Paid",
    fulfillmentStatus: "Fulfilled",
    channel: "Online Store",
  },
];

export const INITIAL_ADMIN_CUSTOMERS: AdminCustomer[] = [
  {
    id: "cust-1",
    name: "Amira Al Maktoum",
    email: "amira.m@example.ae",
    location: "Dubai, UAE",
    ordersCount: 4,
    totalSpentAed: 782,
    segment: "VIP",
  },
  {
    id: "cust-2",
    name: "Layla Mansoor",
    email: "layla.mansoor@example.ae",
    location: "Sharjah, UAE",
    ordersCount: 3,
    totalSpentAed: 615,
    segment: "Repeat buyers",
  },
  {
    id: "cust-3",
    name: "Noura Al Hashimi",
    email: "noura.h@example.ae",
    location: "Abu Dhabi, UAE",
    ordersCount: 2,
    totalSpentAed: 300,
    segment: "Repeat buyers",
  },
  {
    id: "cust-4",
    name: "Sara Al Suwaidi",
    email: "sara.s@example.ae",
    location: "Dubai, UAE",
    ordersCount: 1,
    totalSpentAed: 136,
    segment: "New subscribers",
  },
  {
    id: "cust-5",
    name: "Reem Khalid",
    email: "reem.k@example.ae",
    location: "Ras Al Khaimah, UAE",
    ordersCount: 2,
    totalSpentAed: 416,
    segment: "Repeat buyers",
  },
  {
    id: "cust-6",
    name: "Mariam Al Dhaheri",
    email: "mariam.d@example.ae",
    location: "Abu Dhabi, UAE",
    ordersCount: 3,
    totalSpentAed: 645,
    segment: "VIP",
  },
];

export const INITIAL_ADMIN_DISCOUNTS: AdminDiscount[] = [
  {
    code: "GLOW15",
    title: "15% off first Moroccan Nila ritual",
    type: "Percentage",
    valueLabel: "15% off entire order",
    uses: 28,
    status: "Active",
  },
  {
    code: "FREESHIP199",
    title: "Complimentary UAE delivery above AED 199",
    type: "Free shipping",
    valueLabel: "Free UAE shipping (min AED 199)",
    uses: 64,
    status: "Active",
  },
  {
    code: "RITUALBAG",
    title: "AED 35 off when pairing Cream + Scrub",
    type: "Fixed amount",
    valueLabel: "AED 35 off bundle",
    uses: 11,
    status: "Scheduled",
  },
];

export const ANALYTICS_SERIES = [
  { label: "Nov 4", current: 420, previous: 310 },
  { label: "Nov 8", current: 680, previous: 490 },
  { label: "Nov 12", current: 540, previous: 520 },
  { label: "Nov 16", current: 910, previous: 610 },
  { label: "Nov 20", current: 1180, previous: 760 },
  { label: "Nov 24", current: 1050, previous: 840 },
  { label: "Nov 28", current: 1490, previous: 930 },
  { label: "Dec 2", current: 1620, previous: 1120 },
];

export interface AdminCollectionCondition {
  field: "title" | "category" | "price";
  operator: "contains" | "equals" | "greater_than";
  value: string;
}

export interface AdminCollection {
  id?: number;
  slug: string;
  title: string;
  description: string;
  image: string | null;
  collectionType: "manual" | "automated";
  conditions: AdminCollectionCondition[];
  sortOrder: string;
  salesChannels: number;
  themeTemplate: string;
  seoTitle?: string;
  seoDescription?: string;
  productSlugs: string[];
}

export const INITIAL_ADMIN_COLLECTIONS: AdminCollection[] = [
  {
    slug: "frontpage",
    title: "Home page",
    description: "",
    image: null,
    collectionType: "manual",
    conditions: [],
    sortOrder: "most-relevant",
    salesChannels: 2,
    themeTemplate: "Default collection",
    productSlugs: ["glow-nila-body-cream"],
  },
  {
    slug: "daily-rituals",
    title: "Daily Rituals",
    description: "Built for everyday use with Moroccan Nila and argan oil.",
    image: "/sites/zeyraglow/media/product-page-cream_jar.webp",
    collectionType: "manual",
    conditions: [],
    sortOrder: "most-relevant",
    salesChannels: 2,
    themeTemplate: "Default collection",
    productSlugs: ["glow-nila-body-cream", "glow-nila-body-scrub"],
  },
];

export const PRODUCT_SALES_BREAKDOWN = [
  { name: "Glow Nila Body Cream", slug: "glow-nila-body-cream", units: 42, revenueAed: 5418 },
  { name: "Glow Nila Body Scrub", slug: "glow-nila-body-scrub", units: 36, revenueAed: 4284 },
  { name: "Glow Nila Powder", slug: "glow-nila-powder", units: 29, revenueAed: 2291 },
  { name: "The Eeras Ritual Bag", slug: "signature-bag", units: 19, revenueAed: 665 },
];
