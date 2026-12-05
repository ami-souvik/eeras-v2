"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  Button,
  buttonClasses,
  Card,
  DeleteConfirmModal,
  Field,
  Input,
  MediaDropzone,
  PageSkeleton,
  ProductsIcon,
  SearchablePicklist,
  Select,
  StatusPill,
  Switch,
} from "@polaris-frame/ui";
import { VariantsSection } from "@/components/admin/VariantsSection";
import { ADMIN_COLLECTIONS_STORAGE_KEY } from "@/components/admin/CollectionForm";
import { uploadImagesToSupabase } from "@/lib/upload-image";
import type { ProductOption, ProductVariantInput } from "@/db/schema";
import { PRODUCTS } from "@/data/zeyraglow/products";
import {
  INITIAL_ADMIN_COLLECTIONS,
  INITIAL_ADMIN_PRODUCTS,
  type AdminCollection,
  type AdminProductRow,
} from "@/data/admin/storeData";

export const ADMIN_PRODUCTS_STORAGE_KEY = "zg_admin_products_v1";

interface ProductFormProps {
  mode: "create" | "edit";
  skuParam?: string | null;
}

export function ProductForm({ mode, skuParam }: ProductFormProps) {
  const router = useRouter();

  const [loaded, setLoaded] = useState(mode === "create");
  const [notFound, setNotFound] = useState(false);
  const [originalKey, setOriginalKey] = useState<string>("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Product details
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [showHtml, setShowHtml] = useState(false);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [mediaUploadError, setMediaUploadError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [category, setCategory] = useState("");

  // Price
  const [price, setPrice] = useState("0.00");
  const [showCompareAt, setShowCompareAt] = useState(false);
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [showUnitPrice, setShowUnitPrice] = useState(false);
  const [unitPriceAmount, setUnitPriceAmount] = useState("");
  const [chargeTax, setChargeTax] = useState(true);
  const [showCost, setShowCost] = useState(false);
  const [costPerItem, setCostPerItem] = useState("");

  // Inventory
  const [inventoryTracked, setInventoryTracked] = useState(true);
  const [quantity, setQuantity] = useState("0");
  const [showSku, setShowSku] = useState(mode === "edit");
  const [sku, setSku] = useState("");
  const [showBarcode, setShowBarcode] = useState(false);
  const [barcode, setBarcode] = useState("");
  const [sellOutOfStock, setSellOutOfStock] = useState(false);

  // Shipping
  const [physicalProduct, setPhysicalProduct] = useState(true);
  const [packageOption, setPackageOption] = useState(
    "Store default · Sample box - 22 × 13.7 × 4.2 cm, 0 kg"
  );
  const [dimL, setDimL] = useState("");
  const [dimW, setDimW] = useState("");
  const [dimH, setDimH] = useState("");
  const [dimUnit, setDimUnit] = useState("cm");
  const [weight, setWeight] = useState("0.0");
  const [weightUnit, setWeightUnit] = useState("kg");
  const [showCountry, setShowCountry] = useState(false);
  const [originCountry, setOriginCountry] = useState("United Arab Emirates");
  const [showHsCode, setShowHsCode] = useState(false);
  const [hsCode, setHsCode] = useState("");

  // Variants
  const [productOptions, setProductOptions] = useState<ProductOption[]>([]);
  const [productVariants, setProductVariants] = useState<ProductVariantInput[]>([]);

  // Search engine listing
  const [editingSeo, setEditingSeo] = useState(false);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [seoHandle, setSeoHandle] = useState("");

  // Right rail
  const [status, setStatus] = useState<"Active" | "Draft">("Active");
  const [productType, setProductType] = useState("None");
  const [vendor, setVendor] = useState("Eeras");
  const [availableCollections, setAvailableCollections] = useState<AdminCollection[]>(
    INITIAL_ADMIN_COLLECTIONS
  );
  const [selectedCollectionSlugs, setSelectedCollectionSlugs] = useState<string[]>([]);
  const [tagsInput, setTagsInput] = useState("");
  const [addingTag, setAddingTag] = useState(false);
  const [themeTemplate, setThemeTemplate] = useState("Default product");

  useEffect(() => {
    let active = true;
    async function loadCollections() {
      let cols: AdminCollection[] = INITIAL_ADMIN_COLLECTIONS;
      try {
        const res = await fetch("/api/admin/collections");
        const data = await res.json();
        if (data?.source === "supabase" && Array.isArray(data.collections)) {
          cols = data.collections;
        } else {
          const raw = window.localStorage.getItem(ADMIN_COLLECTIONS_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) cols = parsed;
          }
        }
      } catch {
        // Keep initial collections
      }
      if (active) {
        setAvailableCollections(cols);
      }
    }
    loadCollections();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (mode !== "edit" || !loaded || !seoHandle) return;
    const linked = availableCollections
      .filter((c) => c.productSlugs?.includes(seoHandle))
      .map((c) => c.slug);
    if (linked.length > 0) {
      setSelectedCollectionSlugs((prev) =>
        Array.from(new Set([...prev, ...linked]))
      );
    }
  }, [mode, loaded, seoHandle, availableCollections]);

  useEffect(() => {
    if (mode !== "edit") return;

    const target = (skuParam || "").trim().toLowerCase();
    if (!target) {
      setNotFound(true);
      setLoaded(true);
      return;
    }

    let cancelled = false;
    async function loadProduct() {
      let match: AdminProductRow | undefined;

      try {
        const res = await fetch(
          `/api/admin/products/${encodeURIComponent(skuParam || "")}`
        );
        if (res.ok) {
          const data = await res.json();
          if (data?.source === "supabase" && data.product) {
            match = data.product;
          }
        }
      } catch {
        // Fallback to localStorage
      }

      if (!match) {
        let list: AdminProductRow[] = [];
        try {
          const raw = window.localStorage.getItem(ADMIN_PRODUCTS_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) list = parsed;
          }
        } catch {
          // Ignore storage error
        }

        match =
          list.find(
            (p) =>
              (p.sku || "").toLowerCase() === target ||
              p.slug.toLowerCase() === target
          ) ||
          INITIAL_ADMIN_PRODUCTS.find(
            (p) =>
              p.sku.toLowerCase() === target || p.slug.toLowerCase() === target
          );
      }

      if (cancelled) return;
      if (!match) {
        setNotFound(true);
        setLoaded(true);
        return;
      }

      setOriginalKey(match.sku || match.slug);
      setTitle(match.name);
      setDescription(match.description || "");
      setMediaUrls(match.mediaUrls?.length ? match.mediaUrls : [match.image]);
      setCategory(match.category || "");
      setPrice(String(match.priceAed ?? 0));
      if (match.compareAtAed) {
        setShowCompareAt(true);
        setCompareAtPrice(match.compareAtAed);
      }
      if (match.costAed) {
        setShowCost(true);
        setCostPerItem(match.costAed);
      }
      setQuantity(String(match.inventory ?? 0));
      setSku(match.sku || match.slug.toUpperCase());
      setShowSku(true);
      setStatus(match.status);
      setVendor(match.vendor || "Eeras");
      setProductType(match.productType || "None");
      if (match.collections) {
        const parts = match.collections
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean);
        setSelectedCollectionSlugs((prev) =>
          prev.length > 0
            ? prev
            : availableCollections
              .filter(
                (c) =>
                  parts.includes(c.slug.toLowerCase()) ||
                  parts.includes(c.title.toLowerCase())
              )
              .map((c) => c.slug)
        );
      }
      if (match.tags) {
        setAddingTag(true);
        setTagsInput(match.tags);
      }
      setThemeTemplate(match.themeTemplate || "Default product");
      setWeight(match.weight || "0.0");
      setWeightUnit(match.weightUnit || "kg");
      if (Array.isArray(match.options) && match.options.length > 0) {
        setProductOptions(match.options);
      }
      if (Array.isArray(match.variants) && match.variants.length > 0) {
        setProductVariants(match.variants);
      }
      setSeoHandle(match.slug);
      setSelectedCollectionSlugs((prev) => {
        const linked = availableCollections
          .filter((c) => c.productSlugs?.includes(match.slug))
          .map((c) => c.slug);
        return Array.from(new Set([...prev, ...linked]));
      });
      setLoaded(true);
    }

    loadProduct();
    return () => {
      cancelled = true;
    };
  }, [mode, skuParam]);

  const numericPrice = parseFloat(price) || 0;
  const numericCost = parseFloat(costPerItem) || 0;
  const profit =
    numericPrice > 0 && numericCost > 0 ? numericPrice - numericCost : null;
  const margin =
    profit !== null && numericPrice > 0
      ? ((profit / numericPrice) * 100).toFixed(1)
      : null;

  async function handleMediaUpload(files: File[]) {
    setMediaUploadError(null);
    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(f));
    const { urls, error } = await uploadImagesToSupabase(dt.files, "products");
    if (error) {
      setMediaUploadError(error);
      return [];
    }
    return urls;
  }

  function handleGenerateCopy() {
    const base = title.trim() || "Glow Nila Body Ritual";
    setDescription(
      `${base} is crafted for daily hydration and luminous skin comfort, inspired by Moroccan Nila and argan oil rituals.`
    );
  }

  function wrapFormatting(tag: "b" | "i" | "u") {
    setDescription((prev) =>
      prev ? `<${tag}>${prev}</${tag}>` : `<${tag}>Text</${tag}>`
    );
  }

  function readStoredList(): AdminProductRow[] {
    try {
      const raw = window.localStorage.getItem(ADMIN_PRODUCTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore
    }
    return [];
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const cleanTitle = title.trim() || "Untitled product";
    const generatedSlug =
      seoHandle.trim() ||
      cleanTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") ||
      `product-${Date.now()}`;
    const resolvedSku =
      sku.trim() ||
      (mode === "edit" && originalKey
        ? originalKey
        : `ZG-${generatedSlug.slice(0, 12).toUpperCase()}`);

    const selectedCollectionTitles = availableCollections
      .filter((c) => selectedCollectionSlugs.includes(c.slug))
      .map((c) => c.title);

    const updatedRow: AdminProductRow & { collectionSlugs: string[] } = {
      slug: generatedSlug,
      sku: resolvedSku,
      name: cleanTitle,
      image:
        mediaUrls[0] || "/sites/zeyraglow/media/product-page-cream_jar.webp",
      mediaUrls: mediaUrls.length
        ? mediaUrls
        : ["/sites/zeyraglow/media/product-page-cream_jar.webp"],
      status,
      inventory:
        productVariants.length > 0
          ? productVariants.reduce((sum, v) => sum + (Number(v.inventory) || 0), 0)
          : Number(quantity) || 0,
      category: category || "Moroccan Body Care",
      priceAed: Number(price) || 0,
      size:
        productVariants.length > 0
          ? productVariants.map((v) => v.title).join(", ")
          : "200ml",
      description,
      compareAtAed: showCompareAt ? compareAtPrice : undefined,
      costAed: showCost ? costPerItem : undefined,
      vendor,
      productType,
      collections:
        selectedCollectionTitles.length > 0
          ? selectedCollectionTitles.join(", ")
          : undefined,
      collectionSlugs: selectedCollectionSlugs,
      tags: tagsInput || undefined,
      themeTemplate,
      weight,
      weightUnit,
      options: productOptions,
      variants: productVariants,
    };

    try {
      if (mode === "edit" && originalKey) {
        await fetch(
          `/api/admin/products/${encodeURIComponent(originalKey)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedRow),
          }
        );
      } else {
        await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedRow),
        });
      }
    } catch {
      // Fallback cleanly to localStorage
    }

    const existing = readStoredList();
    let next: AdminProductRow[];

    if (mode === "edit") {
      const target = originalKey.toLowerCase();
      const idx = existing.findIndex(
        (p) =>
          (p.sku || "").toLowerCase() === target ||
          p.slug.toLowerCase() === target
      );
      if (idx >= 0) {
        next = existing.map((p, i) => (i === idx ? updatedRow : p));
      } else {
        next = [updatedRow, ...existing];
      }
    } else {
      next = [updatedRow, ...existing];
    }

    try {
      window.localStorage.setItem(
        ADMIN_PRODUCTS_STORAGE_KEY,
        JSON.stringify(next)
      );
    } catch {
      // Ignore storage errors
    }

    router.push("/admin/products");
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      if (originalKey) {
        await fetch(
          `/api/admin/products/${encodeURIComponent(originalKey)}`,
          { method: "DELETE" }
        );
      }
    } catch {
      // Fallback cleanly
    } finally {
      setIsDeleting(false);
      setDeleteModalOpen(false);
    }

    const existing = readStoredList();
    const target = originalKey.toLowerCase();
    const next = existing.filter(
      (p) =>
        (p.sku || "").toLowerCase() !== target &&
        p.slug.toLowerCase() !== target
    );
    try {
      window.localStorage.setItem(
        ADMIN_PRODUCTS_STORAGE_KEY,
        JSON.stringify(next)
      );
    } catch {
      // Ignore
    }
    router.push("/admin/products");
  }

  if (!loaded) {
    return <PageSkeleton cards={2} />;
  }

  if (mode === "edit" && notFound) {
    return (
      <Card className="p-7">
        <h1 className="m-0 mb-2 text-lg font-semibold text-[#101010]">
          Product not found
        </h1>
        <p className="m-0 mb-4 text-[13px] text-[#616161]">
          No product matched SKU{" "}
          <code className="rounded bg-[#f2f2f2] px-1.5 py-0.5">
            {skuParam || "(empty)"}
          </code>
          .
        </p>
        <Link
          href="/admin/products"
          className={buttonClasses({ variant: "primary" })}
        >
          Back to Products
        </Link>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-xs text-[#616161]">
        <Link
          href="/admin/products"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-black/15 bg-white text-[#101010] no-underline hover:bg-[#f7f7f7]"
          aria-label="Back to Products"
        >
          ←
        </Link>
        <ProductsIcon size={15} />
        <Link
          href="/admin/products"
          className="text-[#616161] no-underline hover:text-[#101010]"
        >
          Products
        </Link>
        <span>/</span>
        <span className="font-medium text-[#101010]">
          {mode === "edit" ? "Edit product" : "Add product"}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-2.5">
          <h1 className="m-0 text-xl font-semibold text-[#101010]">
            {mode === "edit" ? title || "Edit product" : "Add product"}
          </h1>
          {mode === "edit" && sku ? <StatusPill>SKU: {sku}</StatusPill> : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {mode === "edit" ? (
            <Button
              variant="danger-soft"
              onClick={() => setDeleteModalOpen(true)}
            >
              Delete
            </Button>
          ) : null}
          <Link
            href="/admin/products"
            className={buttonClasses({ variant: "secondary" })}
          >
            Discard
          </Link>
          <Button type="submit" variant="primary">
            Save
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <div className="flex flex-col gap-4">
          <Card className="space-y-3.5" aria-label="Product details">
            <Field label="Title" htmlFor="product-title" required>
              <Input
                id="product-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Short sleeve t-shirt"
              />
            </Field>

            <Field label="Description" htmlFor="product-description">
              <div className="overflow-hidden rounded-lg border border-black/15 bg-white">
                <div className="flex items-center justify-between gap-2 border-b border-black/8 bg-[#fafafa] px-2.5 py-1.5">
                  <div className="flex flex-wrap items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      title="Generate text"
                      onClick={handleGenerateCopy}
                    >
                      ✨ Generate
                    </Button>
                    <span className="px-2 text-xs text-[#616161]">
                      Paragraph ▾
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label="Bold"
                      onClick={() => wrapFormatting("b")}
                      className="font-bold"
                    >
                      B
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label="Italic"
                      onClick={() => wrapFormatting("i")}
                      className="italic"
                    >
                      I
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label="Underline"
                      onClick={() => wrapFormatting("u")}
                      className="underline"
                    >
                      U
                    </Button>
                  </div>
                  <Button
                    variant={showHtml ? "subtle" : "ghost"}
                    size="sm"
                    aria-label="Show HTML"
                    onClick={() => setShowHtml((prev) => !prev)}
                  >
                    &lt;/&gt;
                  </Button>
                </div>
                <textarea
                  id="product-description"
                  className="min-h-[126px] w-full resize-y border-0 bg-white p-3 text-[13px] leading-5 text-[#101010] outline-none"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    showHtml
                      ? "<p>Write product HTML description...</p>"
                      : "Write a clear description of ingredients, texture, and ritual benefits..."
                  }
                />
              </div>
            </Field>

            <Field label="Media">
              <MediaDropzone
                urls={mediaUrls}
                onChange={setMediaUrls}
                onUpload={handleMediaUpload}
                uploadLabel="Upload new"
                hint="Accepts images up to 5 MB (stored in Supabase Storage)"
              />
              {mediaUploadError ? (
                <span className="text-xs text-[#b91c1c]">
                  {mediaUploadError}
                </span>
              ) : null}
              <div className="pt-1">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPickerOpen((prev) => !prev)}
                >
                  Select existing
                </Button>
              </div>
              {pickerOpen ? (
                <div className="mt-2 flex flex-wrap gap-2 rounded-lg bg-[#f7f7f7] p-2.5">
                  {PRODUCTS.map((item) => (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => {
                        setMediaUrls((prev) => [...prev, item.primaryImage]);
                        setPickerOpen(false);
                      }}
                      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-black/12 bg-white p-1 pr-2 text-xs text-[#101010] hover:bg-[#f2f2f2]"
                    >
                      <img
                        src={item.primaryImage}
                        alt={item.name}
                        className="h-8 w-7 rounded object-cover"
                      />
                      <span>{item.name}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </Field>

            <Field
              label="Category"
              htmlFor="product-category"
              hint="Determines tax rates and adds metafields to improve search, filters, and cross-channel sales"
            >
              <Select
                id="product-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Choose a product category</option>
                <option value="Moroccan Body Care">
                  Health &amp; Beauty &gt; Personal Care &gt; Moroccan Body Care
                </option>
                <option value="Body Care & Lotions">
                  Health &amp; Beauty &gt; Personal Care &gt; Body Care
                </option>
                <option value="Body Scrubs & Exfoliants">
                  Health &amp; Beauty &gt; Skin Care &gt; Exfoliants
                </option>
                <option value="Moroccan Nila Powder">
                  Health &amp; Beauty &gt; Skin Care &gt; Masks &amp; Powders
                </option>
                <option value="Gift Sets & Bags">
                  Health &amp; Beauty &gt; Cosmetics Bags &amp; Gift Sets
                </option>
              </Select>
            </Field>
          </Card>

          <Card title="Price" aria-label="Price">
            <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3">
              <Field label="Price" htmlFor="product-price">
                <Input
                  id="product-price"
                  prefix="AED"
                  type="number"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </Field>

              {showCompareAt ? (
                <Field label="Compare-at price" htmlFor="compare-at-price">
                  <Input
                    id="compare-at-price"
                    prefix="AED"
                    type="number"
                    step="0.01"
                    min="0"
                    value={compareAtPrice}
                    onChange={(e) => setCompareAtPrice(e.target.value)}
                    placeholder="0.00"
                  />
                </Field>
              ) : null}

              {showUnitPrice ? (
                <Field label="Unit price measure" htmlFor="unit-price">
                  <Input
                    id="unit-price"
                    type="text"
                    value={unitPriceAmount}
                    onChange={(e) => setUnitPriceAmount(e.target.value)}
                    placeholder="e.g. 200 ml"
                  />
                </Field>
              ) : null}
            </div>

            {showCost ? (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Field label="Cost per item" htmlFor="cost-per-item">
                  <Input
                    id="cost-per-item"
                    prefix="AED"
                    type="number"
                    step="0.01"
                    min="0"
                    value={costPerItem}
                    onChange={(e) => setCostPerItem(e.target.value)}
                    placeholder="0.00"
                  />
                </Field>
                <Field label="Profit">
                  <div className="flex h-[34px] items-center rounded-lg border border-black/15 bg-[#f7f7f7] px-2.5 text-[13px] tabular-nums text-[#101010]">
                    {profit !== null ? `AED ${profit.toFixed(2)}` : "--"}
                  </div>
                </Field>
                <Field label="Margin">
                  <div className="flex h-[34px] items-center rounded-lg border border-black/15 bg-[#f7f7f7] px-2.5 text-[13px] tabular-nums text-[#101010]">
                    {margin !== null ? `${margin}%` : "--"}
                  </div>
                </Field>
              </div>
            ) : null}

            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-black/8 pt-2.5">
              <Button
                variant={showCompareAt ? "primary" : "subtle"}
                size="sm"
                onClick={() => setShowCompareAt((prev) => !prev)}
              >
                Compare-at
              </Button>
              <Button
                variant={showUnitPrice ? "primary" : "subtle"}
                size="sm"
                onClick={() => setShowUnitPrice((prev) => !prev)}
              >
                Unit price
              </Button>
              <Button
                variant={chargeTax ? "primary" : "subtle"}
                size="sm"
                onClick={() => setChargeTax((prev) => !prev)}
              >
                Charge tax: {chargeTax ? "Yes" : "No"}
              </Button>
              <Button
                variant={showCost ? "primary" : "subtle"}
                size="sm"
                onClick={() => setShowCost((prev) => !prev)}
              >
                Cost per item
              </Button>
            </div>
          </Card>

          <Card
            title="Inventory"
            actions={
              <div className="flex items-center gap-2 text-[12.5px] text-[#303030]">
                <span>Inventory tracked</span>
                <Switch
                  checked={inventoryTracked}
                  onCheckedChange={setInventoryTracked}
                  ariaLabel="Inventory tracked"
                />
              </div>
            }
            aria-label="Inventory"
          >
            {inventoryTracked ? (
              <div className="overflow-hidden rounded-lg border border-black/10">
                <div className="flex justify-between border-b border-black/8 bg-[#fafafa] px-3 py-2 text-xs text-[#616161]">
                  <span>Location</span>
                  <span>Quantity</span>
                </div>
                <div className="flex items-center justify-between px-3 py-2.5 text-[13px]">
                  <span>Shop location</span>
                  <div className="w-[110px]">
                    <Input
                      type="number"
                      min="0"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      aria-label="Shop location quantity available"
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {showSku || showBarcode ? (
              <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
                {showSku ? (
                  <Field
                    label="SKU (Stock Keeping Unit)"
                    htmlFor="product-sku"
                  >
                    <Input
                      id="product-sku"
                      type="text"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="ZG-NILA-01"
                    />
                  </Field>
                ) : null}
                {showBarcode ? (
                  <Field
                    label="Barcode (ISBN, UPC, GTIN, etc.)"
                    htmlFor="product-barcode"
                  >
                    <Input
                      id="product-barcode"
                      type="text"
                      value={barcode}
                      onChange={(e) => setBarcode(e.target.value)}
                    />
                  </Field>
                ) : null}
              </div>
            ) : null}

            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-black/8 pt-2.5">
              <Button
                variant={showSku ? "primary" : "subtle"}
                size="sm"
                onClick={() => setShowSku((prev) => !prev)}
              >
                SKU
              </Button>
              <Button
                variant={showBarcode ? "primary" : "subtle"}
                size="sm"
                onClick={() => setShowBarcode((prev) => !prev)}
              >
                Barcodes
              </Button>
              <Button
                variant={sellOutOfStock ? "primary" : "subtle"}
                size="sm"
                onClick={() => setSellOutOfStock((prev) => !prev)}
              >
                Sell when out of stock: {sellOutOfStock ? "On" : "Off"}
              </Button>
            </div>
          </Card>

          <Card
            title="Shipping"
            actions={
              <div className="flex items-center gap-2 text-[12.5px] text-[#303030]">
                <span>Physical product</span>
                <Switch
                  checked={physicalProduct}
                  onCheckedChange={setPhysicalProduct}
                  ariaLabel="Physical product"
                />
              </div>
            }
            aria-label="Shipping"
          >
            {physicalProduct ? (
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[165px_minmax(0,1fr)]">
                  <span className="text-[13px] text-[#303030]">
                    Package when shipped alone
                  </span>
                  <Select
                    value={packageOption}
                    onChange={(e) => setPackageOption(e.target.value)}
                    aria-label="Package when shipped alone"
                  >
                    <option value="Store default · Sample box - 22 × 13.7 × 4.2 cm, 0 kg">
                      Store default · Sample box - 22 × 13.7 × 4.2 cm, 0 kg
                    </option>
                    <option value="Eeras Ritual Mailer - 24 × 18 × 8 cm">
                      Eeras Ritual Mailer - 24 × 18 × 8 cm
                    </option>
                  </Select>
                </div>

                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[165px_minmax(0,1fr)]">
                  <span className="text-[13px] text-[#303030]">
                    Packed product size
                  </span>
                  <div className="grid grid-cols-[1fr_1fr_1fr_72px] gap-1.5">
                    <Input
                      type="text"
                      value={dimL}
                      onChange={(e) => setDimL(e.target.value)}
                      placeholder="L 0.0"
                      aria-label="Length (L)"
                    />
                    <Input
                      type="text"
                      value={dimW}
                      onChange={(e) => setDimW(e.target.value)}
                      placeholder="W 0.0"
                      aria-label="Width (W)"
                    />
                    <Input
                      type="text"
                      value={dimH}
                      onChange={(e) => setDimH(e.target.value)}
                      placeholder="H 0.0"
                      aria-label="Height (H)"
                    />
                    <Select
                      value={dimUnit}
                      onChange={(e) => setDimUnit(e.target.value)}
                      aria-label="Dimension unit"
                    >
                      <option value="cm">cm</option>
                      <option value="in">in</option>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[165px_minmax(0,1fr)]">
                  <span className="text-[13px] text-[#303030]">Weight</span>
                  <div className="grid grid-cols-[minmax(0,1fr)_72px] gap-1.5">
                    <Input
                      type="text"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      aria-label="Weight"
                    />
                    <Select
                      value={weightUnit}
                      onChange={(e) => setWeightUnit(e.target.value)}
                      aria-label="Weight unit"
                    >
                      <option value="kg">kg</option>
                      <option value="g">g</option>
                      <option value="lb">lb</option>
                      <option value="oz">oz</option>
                    </Select>
                  </div>
                </div>
              </div>
            ) : (
              <p className="m-0 text-xs text-[#616161]">
                Customers won&apos;t enter shipping details at checkout.
              </p>
            )}

            {showCountry || showHsCode ? (
              <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
                {showCountry ? (
                  <Field
                    label="Country/Region of origin"
                    htmlFor="origin-country"
                  >
                    <Input
                      id="origin-country"
                      type="text"
                      value={originCountry}
                      onChange={(e) => setOriginCountry(e.target.value)}
                    />
                  </Field>
                ) : null}
                {showHsCode ? (
                  <Field
                    label="Harmonized System (HS) code"
                    htmlFor="hs-code"
                  >
                    <Input
                      id="hs-code"
                      type="text"
                      value={hsCode}
                      onChange={(e) => setHsCode(e.target.value)}
                      placeholder="3304.99"
                    />
                  </Field>
                ) : null}
              </div>
            ) : null}

            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-black/8 pt-2.5">
              <Button
                variant={showCountry ? "primary" : "subtle"}
                size="sm"
                onClick={() => setShowCountry((prev) => !prev)}
              >
                Country of origin
              </Button>
              <Button
                variant={showHsCode ? "primary" : "subtle"}
                size="sm"
                onClick={() => setShowHsCode((prev) => !prev)}
              >
                HS Code
              </Button>
            </div>
          </Card>

          <VariantsSection
            options={productOptions}
            variants={productVariants}
            basePrice={parseFloat(price) || 0}
            baseSku={
              sku || title.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "-")
            }
            baseInventory={parseInt(quantity, 10) || 0}
            onChange={(nextOptions, nextVariants) => {
              setProductOptions(nextOptions);
              setProductVariants(nextVariants);
            }}
          />

          <Card
            title="Product metafields"
            actions={
              <Button variant="subtle" size="sm">
                Add definition
              </Button>
            }
            aria-label="Product metafields"
          >
            <div className="rounded-lg border border-black/8 px-3 py-2.5 text-[12.5px] text-[#616161]">
              No metafields pinned
            </div>
          </Card>

          <Card
            title="Search engine listing"
            actions={
              <Button
                variant="subtle"
                size="sm"
                onClick={() => setEditingSeo((prev) => !prev)}
              >
                {editingSeo ? "Done" : "Edit"}
              </Button>
            }
            aria-label="Search engine listing"
          >
            <p className="m-0 text-xs text-[#616161]">
              {title.trim()
                ? `${seoTitle || title} · https://eeras.com/product/${seoHandle || title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
                : "Add a title and description to see how this product might appear in a search engine listing"}
            </p>
            {editingSeo ? (
              <div className="mt-3 flex flex-col gap-2.5">
                <Field label="Page title">
                  <Input
                    type="text"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder={title || "Product page title"}
                  />
                </Field>
                <Field label="Meta description">
                  <Input
                    type="text"
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder={description || "SEO summary..."}
                  />
                </Field>
                <Field label="URL handle">
                  <Input
                    type="text"
                    value={seoHandle}
                    onChange={(e) => setSeoHandle(e.target.value)}
                    placeholder="glow-nila-body-cream"
                  />
                </Field>
              </div>
            ) : null}
          </Card>
        </div>

        <aside
          className="flex flex-col gap-4"
          aria-label="Product organization and publishing"
        >
          <Card>
            <Field label="Status" htmlFor="product-status">
              <Select
                id="product-status"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "Active" | "Draft")
                }
              >
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
              </Select>
            </Field>
          </Card>

          <Card
            title="Publishing"
            actions={<span className="text-xs text-[#616161]">Manage</span>}
          >
            <div className="text-[12.5px] text-[#303030]">
              All channels (Online Store)
            </div>
          </Card>

          <Card title="Product organization" className="space-y-3">
            <Field label="Type" htmlFor="org-type">
              <Select
                id="org-type"
                value={productType}
                onChange={(e) => setProductType(e.target.value)}
              >
                <option value="None">None</option>
                <option value="Body Cream">Body Cream</option>
                <option value="Body Scrub">Body Scrub</option>
                <option value="Beauty Powder">Beauty Powder</option>
                <option value="Gift Bag">Gift Bag</option>
              </Select>
            </Field>

            <Field label="Vendor" htmlFor="org-vendor">
              <Input
                id="org-vendor"
                type="text"
                value={vendor}
                onChange={(e) => setVendor(e.target.value)}
              />
            </Field>

            <Field label="Collections">
              <SearchablePicklist
                items={availableCollections.map((c) => ({
                  value: c.slug,
                  label: c.title,
                  meta: String(c.productSlugs?.length ?? 0),
                }))}
                selectedValues={selectedCollectionSlugs}
                onChange={setSelectedCollectionSlugs}
                multiple
                placeholder="Select collections..."
                searchPlaceholder="Search collections..."
                emptyText="No matching collections"
              />
            </Field>

            <Field label="Tags">
              {!addingTag ? (
                <Button
                  variant="subtle"
                  size="sm"
                  onClick={() => setAddingTag(true)}
                  className="w-fit"
                >
                  ⊕ Add tags
                </Button>
              ) : (
                <Input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="moroccan-nila, uae"
                />
              )}
            </Field>
          </Card>

          <Card>
            <Field label="Theme template" htmlFor="theme-template">
              <Select
                id="theme-template"
                value={themeTemplate}
                onChange={(e) => setThemeTemplate(e.target.value)}
              >
                <option value="Default product">Default product</option>
                <option value="Ritual bundle">Ritual bundle</option>
              </Select>
            </Field>
          </Card>
        </aside>
      </div>

      <DeleteConfirmModal
        open={deleteModalOpen}
        itemName={title || "this product"}
        isDeleting={isDeleting}
        onCancel={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
      />
    </form>
  );
}
