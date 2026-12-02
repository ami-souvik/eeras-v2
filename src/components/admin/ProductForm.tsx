"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { ProductsIcon, SearchIcon } from "@/components/admin/AdminIcons";
import { DeleteConfirmModal } from "@/components/admin/DeleteConfirmModal";
import { ADMIN_COLLECTIONS_STORAGE_KEY } from "@/components/admin/CollectionForm";
import { uploadImagesToSupabase } from "@/lib/upload-image";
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
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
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
  const [showVariants, setShowVariants] = useState(false);
  const [variantOptionName, setVariantOptionName] = useState("Size");
  const [variantOptionValues, setVariantOptionValues] = useState("200ml");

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
  const [collectionSearch, setCollectionSearch] = useState("");
  const [collectionDropdownOpen, setCollectionDropdownOpen] = useState(false);
  const collectionPickerRef = useRef<HTMLDivElement | null>(null);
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
    function handleOutsideClick(e: MouseEvent) {
      if (
        collectionPickerRef.current &&
        !collectionPickerRef.current.contains(e.target as Node)
      ) {
        setCollectionDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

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
      if (match.size) {
        setShowVariants(true);
        setVariantOptionValues(match.size);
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

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || !files.length) return;
    setMediaUploadError(null);
    setIsUploadingMedia(true);
    try {
      const { urls, error } = await uploadImagesToSupabase(files, "products");
      if (error) {
        setMediaUploadError(error);
      } else if (urls.length > 0) {
        setMediaUrls((prev) => [...prev, ...urls]);
      }
    } catch {
      setMediaUploadError("Upload failed. Please try again.");
    } finally {
      setIsUploadingMedia(false);
      e.target.value = "";
    }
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
      inventory: Number(quantity) || 0,
      category: category || "Moroccan Body Care",
      priceAed: Number(price) || 0,
      size: showVariants ? variantOptionValues : "200ml",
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
    return (
      <div className="zg-card" style={{ padding: "24px", color: "#616161" }}>
        Loading product...
      </div>
    );
  }

  if (mode === "edit" && notFound) {
    return (
      <div className="zg-card" style={{ padding: "28px" }}>
        <h1 className="zg-admin-page-title" style={{ marginBottom: "8px" }}>
          Product not found
        </h1>
        <p style={{ margin: "0 0 16px", color: "#616161" }}>
          No product matched SKU <code>{skuParam || "(empty)"}</code>.
        </p>
        <Link href="/admin/products" className="zg-btn zg-btn--primary">
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave}>
      {/* Breadcrumb & Header */}
      <div className="zg-product-breadcrumb">
        <Link
          href="/admin/products"
          className="zg-circle-back-btn"
          aria-label="Back to Products"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 3.5L5.5 8L10 12.5" />
          </svg>
        </Link>
        <ProductsIcon size={15} />
        <Link
          href="/admin/products"
          style={{ color: "#616161", textDecoration: "none" }}
        >
          Products
        </Link>
        <span>/</span>
        <span>{mode === "edit" ? "Edit product" : "Add product"}</span>
      </div>

      <div className="zg-product-form-header">
        <div style={{ display: "inline-flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <h1 className="zg-admin-page-title" style={{ fontSize: "20px" }}>
            {mode === "edit" ? title || "Edit product" : "Add product"}
          </h1>
          {mode === "edit" && sku ? (
            <span className="zg-status-pill">SKU: {sku}</span>
          ) : null}
        </div>
        <div className="zg-admin-actions-row">
          {mode === "edit" ? (
            <button
              type="button"
              className="zg-btn zg-btn--secondary"
              style={{ color: "#b91c1c" }}
              onClick={() => setDeleteModalOpen(true)}
            >
              Delete
            </button>
          ) : null}
          <Link href="/admin/products" className="zg-btn zg-btn--secondary">
            Discard
          </Link>
          <button type="submit" className="zg-btn zg-btn--primary">
            Save
          </button>
        </div>
      </div>

      <div className="zg-product-form-grid">
        {/* Left Main Form Column */}
        <div className="zg-product-form-col">
          {/* 1. Product details card */}
          <section className="zg-card" aria-label="Product details">
            <div style={{ marginBottom: "14px" }}>
              <label htmlFor="product-title" className="zg-field-label">
                Title
              </label>
              <input
                id="product-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Short sleeve t-shirt"
                className="zg-input"
              />
            </div>

            <div style={{ marginBottom: "14px" }}>
              <label htmlFor="product-description" className="zg-field-label">
                Description
              </label>
              <div className="zg-rte-box">
                <div className="zg-rte-toolbar">
                  <div className="zg-rte-tools">
                    <button
                      type="button"
                      className="zg-rte-btn"
                      title="Generate text"
                      onClick={handleGenerateCopy}
                    >
                      ✨ Generate
                    </button>
                    <span className="zg-rte-btn" style={{ color: "#616161" }}>
                      Paragraph ▾
                    </span>
                    <button
                      type="button"
                      className="zg-rte-btn"
                      aria-label="Bold"
                      onClick={() => wrapFormatting("b")}
                      style={{ fontWeight: 700 }}
                    >
                      B
                    </button>
                    <button
                      type="button"
                      className="zg-rte-btn"
                      aria-label="Italic"
                      onClick={() => wrapFormatting("i")}
                      style={{ fontStyle: "italic" }}
                    >
                      I
                    </button>
                    <button
                      type="button"
                      className="zg-rte-btn"
                      aria-label="Underline"
                      onClick={() => wrapFormatting("u")}
                      style={{ textDecoration: "underline" }}
                    >
                      U
                    </button>
                  </div>
                  <button
                    type="button"
                    className={`zg-rte-btn${showHtml ? " is-active" : ""}`}
                    aria-label="Show HTML"
                    onClick={() => setShowHtml((prev) => !prev)}
                  >
                    &lt;/&gt;
                  </button>
                </div>
                <textarea
                  id="product-description"
                  className="zg-rte-textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    showHtml
                      ? "<p>Write product HTML description...</p>"
                      : "Write a clear description of ingredients, texture, and ritual benefits..."
                  }
                />
              </div>
            </div>

            <div style={{ marginBottom: "14px" }}>
              <span className="zg-field-label">Media</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                hidden
                onChange={handleFileUpload}
              />

              {mediaUrls.length > 0 ? (
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
                  {mediaUrls.map((url, idx) => (
                    <div key={`${url}-${idx}`} style={{ position: "relative" }}>
                      <img
                        src={url}
                        alt={`Product media ${idx + 1}`}
                        style={{
                          width: "76px",
                          height: "90px",
                          objectFit: "cover",
                          borderRadius: "10px",
                          border: "1px solid rgba(0,0,0,0.1)",
                        }}
                      />
                      <button
                        type="button"
                        aria-label={`Remove media ${idx + 1}`}
                        onClick={() =>
                          setMediaUrls((prev) => prev.filter((_, i) => i !== idx))
                        }
                        style={{
                          position: "absolute",
                          top: "4px",
                          right: "4px",
                          width: "18px",
                          height: "18px",
                          borderRadius: "9999px",
                          border: 0,
                          background: "rgba(0,0,0,0.7)",
                          color: "#fff",
                          fontSize: "11px",
                          lineHeight: "18px",
                          cursor: "pointer",
                          padding: 0,
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="zg-media-dropzone">
                <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", flexWrap: "wrap", justifyContent: "center" }}>
                  <button
                    type="button"
                    className="zg-btn zg-btn--subtle"
                    disabled={isUploadingMedia}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {isUploadingMedia ? "Uploading..." : "Upload new"}
                  </button>
                  <button
                    type="button"
                    className="zg-btn zg-btn--secondary"
                    onClick={() => setPickerOpen((prev) => !prev)}
                  >
                    Select existing
                  </button>
                </div>
                <span className="zg-helper-text" style={{ margin: 0 }}>
                  Accepts images up to 5 MB (stored in Supabase Storage)
                </span>
                {mediaUploadError ? (
                  <span style={{ fontSize: "12px", color: "#b91c1c" }}>
                    {mediaUploadError}
                  </span>
                ) : null}
              </div>

              {pickerOpen ? (
                <div
                  style={{
                    marginTop: "10px",
                    padding: "10px",
                    borderRadius: "10px",
                    background: "#f7f7f7",
                    display: "flex",
                    gap: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  {PRODUCTS.map((item) => (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => {
                        setMediaUrls((prev) => [...prev, item.primaryImage]);
                        setPickerOpen(false);
                      }}
                      style={{
                        border: "1px solid rgba(0,0,0,0.12)",
                        borderRadius: "8px",
                        padding: "4px",
                        background: "#fff",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "12px",
                      }}
                    >
                      <img
                        src={item.primaryImage}
                        alt={item.name}
                        style={{ width: "28px", height: "34px", objectFit: "cover", borderRadius: "4px" }}
                      />
                      <span>{item.name}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div>
              <label htmlFor="product-category" className="zg-field-label">
                Category
              </label>
              <select
                id="product-category"
                className="zg-select"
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
              </select>
              <p className="zg-helper-text">
                Determines tax rates and adds metafields to improve search,
                filters, and cross-channel sales
              </p>
            </div>
          </section>

          {/* 2. Price card */}
          <section className="zg-card" aria-label="Price">
            <h2 style={{ margin: "0 0 12px", fontSize: "14px", fontWeight: 600 }}>
              Price
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px" }}>
              <div>
                <label htmlFor="product-price" className="zg-field-label">
                  Price
                </label>
                <div className="zg-input-prefix-wrap">
                  <span style={{ color: "#616161", fontSize: "12.5px" }}>AED</span>
                  <input
                    id="product-price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
              </div>

              {showCompareAt ? (
                <div>
                  <label htmlFor="compare-at-price" className="zg-field-label">
                    Compare-at price
                  </label>
                  <div className="zg-input-prefix-wrap">
                    <span style={{ color: "#616161", fontSize: "12.5px" }}>AED</span>
                    <input
                      id="compare-at-price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={compareAtPrice}
                      onChange={(e) => setCompareAtPrice(e.target.value)}
                      placeholder="0.00"
                    />
                  </div>
                </div>
              ) : null}

              {showUnitPrice ? (
                <div>
                  <label htmlFor="unit-price" className="zg-field-label">
                    Unit price measure
                  </label>
                  <input
                    id="unit-price"
                    type="text"
                    className="zg-input"
                    value={unitPriceAmount}
                    onChange={(e) => setUnitPriceAmount(e.target.value)}
                    placeholder="e.g. 200 ml"
                  />
                </div>
              ) : null}
            </div>

            {showCost ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "12px", marginTop: "12px" }}>
                <div>
                  <label htmlFor="cost-per-item" className="zg-field-label">
                    Cost per item
                  </label>
                  <div className="zg-input-prefix-wrap">
                    <span style={{ color: "#616161", fontSize: "12.5px" }}>AED</span>
                    <input
                      id="cost-per-item"
                      type="number"
                      step="0.01"
                      min="0"
                      value={costPerItem}
                      onChange={(e) => setCostPerItem(e.target.value)}
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div>
                  <span className="zg-field-label">Profit</span>
                  <div className="zg-input" style={{ display: "flex", alignItems: "center", background: "#f7f7f7" }}>
                    {profit !== null ? `AED ${profit.toFixed(2)}` : "--"}
                  </div>
                </div>
                <div>
                  <span className="zg-field-label">Margin</span>
                  <div className="zg-input" style={{ display: "flex", alignItems: "center", background: "#f7f7f7" }}>
                    {margin !== null ? `${margin}%` : "--"}
                  </div>
                </div>
              </div>
            ) : null}

            <div className="zg-pill-toggle-row">
              <button
                type="button"
                className={`zg-pill-toggle${showCompareAt ? " is-active" : ""}`}
                onClick={() => setShowCompareAt((prev) => !prev)}
              >
                Compare-at
              </button>
              <button
                type="button"
                className={`zg-pill-toggle${showUnitPrice ? " is-active" : ""}`}
                onClick={() => setShowUnitPrice((prev) => !prev)}
              >
                Unit price
              </button>
              <button
                type="button"
                className={`zg-pill-toggle${chargeTax ? " is-active" : ""}`}
                onClick={() => setChargeTax((prev) => !prev)}
              >
                Charge tax <strong>{chargeTax ? "Yes" : "No"}</strong>
              </button>
              <button
                type="button"
                className={`zg-pill-toggle${showCost ? " is-active" : ""}`}
                onClick={() => setShowCost((prev) => !prev)}
              >
                Cost per item
              </button>
            </div>
          </section>

          {/* 3. Inventory card */}
          <section className="zg-card" aria-label="Inventory">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
              <h2 style={{ margin: 0, fontSize: "14px", fontWeight: 600 }}>
                Inventory
              </h2>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "12.5px" }}>
                <span>Inventory tracked</span>
                <input
                  type="checkbox"
                  checked={inventoryTracked}
                  onChange={(e) => setInventoryTracked(e.target.checked)}
                  style={{ display: "none" }}
                />
                <span
                  className={`zg-switch${inventoryTracked ? " is-checked" : ""}`}
                  aria-hidden="true"
                />
              </label>
            </div>

            {inventoryTracked ? (
              <div style={{ border: "1px solid rgba(0,0,0,0.09)", borderRadius: "10px", overflow: "hidden" }}>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", background: "#fafafa", borderBottom: "1px solid rgba(0,0,0,0.06)", fontSize: "12px", color: "#616161" }}>
                  <span>Quantity</span>
                  <span>Quantity</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px" }}>
                  <span>Shop location</span>
                  <input
                    type="number"
                    min="0"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    aria-label="Shop location quantity available"
                    className="zg-input"
                    style={{ width: "110px" }}
                  />
                </div>
              </div>
            ) : null}

            {showSku || showBarcode ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px", marginTop: "12px" }}>
                {showSku ? (
                  <div>
                    <label htmlFor="product-sku" className="zg-field-label">
                      SKU (Stock Keeping Unit)
                    </label>
                    <input
                      id="product-sku"
                      type="text"
                      className="zg-input"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="ZG-NILA-01"
                    />
                  </div>
                ) : null}
                {showBarcode ? (
                  <div>
                    <label htmlFor="product-barcode" className="zg-field-label">
                      Barcode (ISBN, UPC, GTIN, etc.)
                    </label>
                    <input
                      id="product-barcode"
                      type="text"
                      className="zg-input"
                      value={barcode}
                      onChange={(e) => setBarcode(e.target.value)}
                    />
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="zg-pill-toggle-row">
              <button
                type="button"
                className={`zg-pill-toggle${showSku ? " is-active" : ""}`}
                onClick={() => setShowSku((prev) => !prev)}
              >
                SKU
              </button>
              <button
                type="button"
                className={`zg-pill-toggle${showBarcode ? " is-active" : ""}`}
                onClick={() => setShowBarcode((prev) => !prev)}
              >
                Barcodes
              </button>
              <button
                type="button"
                className={`zg-pill-toggle${sellOutOfStock ? " is-active" : ""}`}
                onClick={() => setSellOutOfStock((prev) => !prev)}
              >
                Sell when out of stock <strong>{sellOutOfStock ? "On" : "Off"}</strong>
              </button>
            </div>
          </section>

          {/* 4. Shipping card */}
          <section className="zg-card" aria-label="Shipping">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
              <h2 style={{ margin: 0, fontSize: "14px", fontWeight: 600 }}>
                Shipping
              </h2>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "12.5px" }}>
                <span>Physical product</span>
                <input
                  type="checkbox"
                  checked={physicalProduct}
                  onChange={(e) => setPhysicalProduct(e.target.checked)}
                  style={{ display: "none" }}
                />
                <span
                  className={`zg-switch${physicalProduct ? " is-checked" : ""}`}
                  aria-hidden="true"
                />
              </label>
            </div>

            {physicalProduct ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div className="zg-shipping-row">
                  <span style={{ fontSize: "13px", color: "#303030" }}>
                    Package when shipped alone
                  </span>
                  <select
                    className="zg-select"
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
                  </select>
                </div>

                <div className="zg-shipping-row">
                  <span style={{ fontSize: "13px", color: "#303030" }}>
                    Packed product size
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 72px", gap: "6px" }}>
                    <input
                      type="text"
                      className="zg-input"
                      value={dimL}
                      onChange={(e) => setDimL(e.target.value)}
                      placeholder="L 0.0"
                      aria-label="Length (L)"
                    />
                    <input
                      type="text"
                      className="zg-input"
                      value={dimW}
                      onChange={(e) => setDimW(e.target.value)}
                      placeholder="W 0.0"
                      aria-label="Width (W)"
                    />
                    <input
                      type="text"
                      className="zg-input"
                      value={dimH}
                      onChange={(e) => setDimH(e.target.value)}
                      placeholder="H 0.0"
                      aria-label="Height (H)"
                    />
                    <select
                      className="zg-select"
                      value={dimUnit}
                      onChange={(e) => setDimUnit(e.target.value)}
                      aria-label="Dimension unit"
                    >
                      <option value="cm">cm</option>
                      <option value="in">in</option>
                    </select>
                  </div>
                </div>

                <div className="zg-shipping-row">
                  <span style={{ fontSize: "13px", color: "#303030" }}>
                    Weight
                  </span>
                  <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 72px", gap: "6px" }}>
                    <input
                      type="text"
                      className="zg-input"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      aria-label="Weight"
                    />
                    <select
                      className="zg-select"
                      value={weightUnit}
                      onChange={(e) => setWeightUnit(e.target.value)}
                      aria-label="Weight unit"
                    >
                      <option value="kg">kg</option>
                      <option value="g">g</option>
                      <option value="lb">lb</option>
                      <option value="oz">oz</option>
                    </select>
                  </div>
                </div>
              </div>
            ) : (
              <p className="zg-helper-text" style={{ margin: 0 }}>
                Customers won&apos;t enter shipping details at checkout.
              </p>
            )}

            {showCountry || showHsCode ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px", marginTop: "12px" }}>
                {showCountry ? (
                  <div>
                    <label htmlFor="origin-country" className="zg-field-label">
                      Country/Region of origin
                    </label>
                    <input
                      id="origin-country"
                      type="text"
                      className="zg-input"
                      value={originCountry}
                      onChange={(e) => setOriginCountry(e.target.value)}
                    />
                  </div>
                ) : null}
                {showHsCode ? (
                  <div>
                    <label htmlFor="hs-code" className="zg-field-label">
                      Harmonized System (HS) code
                    </label>
                    <input
                      id="hs-code"
                      type="text"
                      className="zg-input"
                      value={hsCode}
                      onChange={(e) => setHsCode(e.target.value)}
                      placeholder="3304.99"
                    />
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="zg-pill-toggle-row">
              <button
                type="button"
                className={`zg-pill-toggle${showCountry ? " is-active" : ""}`}
                onClick={() => setShowCountry((prev) => !prev)}
              >
                Country of origin
              </button>
              <button
                type="button"
                className={`zg-pill-toggle${showHsCode ? " is-active" : ""}`}
                onClick={() => setShowHsCode((prev) => !prev)}
              >
                HS Code
              </button>
            </div>
          </section>

          {/* 5. Variants card */}
          <section className="zg-card" aria-label="Variants">
            <h2 style={{ margin: "0 0 10px", fontSize: "14px", fontWeight: 600 }}>
              Variants
            </h2>
            {!showVariants ? (
              <button
                type="button"
                className="zg-btn zg-btn--secondary"
                style={{ width: "100%", justifyContent: "flex-start", height: "36px", borderRadius: "10px" }}
                onClick={() => setShowVariants(true)}
              >
                ⊕ Add options like size or color
              </button>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div>
                  <label className="zg-field-label">Option name</label>
                  <input
                    type="text"
                    className="zg-input"
                    value={variantOptionName}
                    onChange={(e) => setVariantOptionName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="zg-field-label">Option values</label>
                  <input
                    type="text"
                    className="zg-input"
                    value={variantOptionValues}
                    onChange={(e) => setVariantOptionValues(e.target.value)}
                  />
                </div>
              </div>
            )}
          </section>

          {/* 6. Product metafields card */}
          <section className="zg-card" aria-label="Product metafields">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
              <h2 style={{ margin: 0, fontSize: "14px", fontWeight: 600 }}>
                Product metafields
              </h2>
              <button type="button" className="zg-btn zg-btn--subtle" style={{ height: "26px", fontSize: "12px" }}>
                Add definition
              </button>
            </div>
            <div style={{ padding: "10px 12px", borderRadius: "10px", border: "1px solid rgba(0,0,0,0.08)", color: "#616161", fontSize: "12.5px" }}>
              No metafields pinned
            </div>
          </section>

          {/* 7. Search engine listing card */}
          <section className="zg-card" aria-label="Search engine listing">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
              <h2 style={{ margin: 0, fontSize: "14px", fontWeight: 600 }}>
                Search engine listing
              </h2>
              <button
                type="button"
                className="zg-btn zg-btn--subtle"
                style={{ height: "26px", fontSize: "12px" }}
                onClick={() => setEditingSeo((prev) => !prev)}
              >
                {editingSeo ? "Done" : "Edit"}
              </button>
            </div>
            <p className="zg-helper-text" style={{ margin: 0 }}>
              {title.trim()
                ? `${seoTitle || title} · https://eeras.com/product/${seoHandle || title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
                : "Add a title and description to see how this product might appear in a search engine listing"}
            </p>
            {editingSeo ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "12px" }}>
                <div>
                  <label className="zg-field-label">Page title</label>
                  <input
                    type="text"
                    className="zg-input"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder={title || "Product page title"}
                  />
                </div>
                <div>
                  <label className="zg-field-label">Meta description</label>
                  <input
                    type="text"
                    className="zg-input"
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder={description || "SEO summary..."}
                  />
                </div>
                <div>
                  <label className="zg-field-label">URL handle</label>
                  <input
                    type="text"
                    className="zg-input"
                    value={seoHandle}
                    onChange={(e) => setSeoHandle(e.target.value)}
                    placeholder="glow-nila-body-cream"
                  />
                </div>
              </div>
            ) : null}
          </section>
        </div>

        {/* Right Rail (complementary) */}
        <aside className="zg-product-form-col" aria-label="Product organization and publishing">
          {/* Status */}
          <section className="zg-card">
            <label htmlFor="product-status" className="zg-field-label">
              Status
            </label>
            <select
              id="product-status"
              className="zg-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as "Active" | "Draft")}
            >
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
            </select>
          </section>

          {/* Publishing */}
          <section className="zg-card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
              <h2 style={{ margin: 0, fontSize: "13px", fontWeight: 600 }}>
                Publishing
              </h2>
              <span style={{ fontSize: "12px", color: "#616161" }}>Manage</span>
            </div>
            <div style={{ fontSize: "12.5px", color: "#303030" }}>
              All channels (Online Store)
            </div>
          </section>

          {/* Product organization */}
          <section className="zg-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <h2 style={{ margin: 0, fontSize: "13px", fontWeight: 600 }}>
              Product organization
            </h2>

            <div>
              <label htmlFor="org-type" className="zg-field-label">
                Type
              </label>
              <select
                id="org-type"
                className="zg-select"
                value={productType}
                onChange={(e) => setProductType(e.target.value)}
              >
                <option value="None">None</option>
                <option value="Body Cream">Body Cream</option>
                <option value="Body Scrub">Body Scrub</option>
                <option value="Beauty Powder">Beauty Powder</option>
                <option value="Gift Bag">Gift Bag</option>
              </select>
            </div>

            <div>
              <label htmlFor="org-vendor" className="zg-field-label">
                Vendor
              </label>
              <input
                id="org-vendor"
                type="text"
                className="zg-input"
                value={vendor}
                onChange={(e) => setVendor(e.target.value)}
              />
            </div>

            <div ref={collectionPickerRef} style={{ position: "relative" }}>
              <span className="zg-field-label">Collections</span>
              <div
                style={{
                  border: "1px solid rgba(0,0,0,0.16)",
                  borderRadius: "9px",
                  padding: "6px 8px",
                  background: "#ffffff",
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                }}
              >
                {selectedCollectionSlugs.length > 0 ? (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
                    {selectedCollectionSlugs.map((colSlug) => {
                      const col = availableCollections.find(
                        (c) => c.slug === colSlug
                      );
                      return (
                        <span
                          key={colSlug}
                          className="zg-pill-toggle is-active"
                          style={{ padding: "2px 8px", fontSize: "12px" }}
                        >
                          {col?.title || colSlug}
                          <button
                            type="button"
                            aria-label={`Remove ${col?.title || colSlug}`}
                            onClick={() =>
                              setSelectedCollectionSlugs((prev) =>
                                prev.filter((s) => s !== colSlug)
                              )
                            }
                            style={{
                              border: 0,
                              background: "transparent",
                              cursor: "pointer",
                              padding: "0 0 0 3px",
                              fontSize: "13px",
                              lineHeight: 1,
                            }}
                          >
                            ×
                          </button>
                        </span>
                      );
                    })}
                  </div>
                ) : null}

                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <SearchIcon size={13} />
                  <input
                    type="text"
                    value={collectionSearch}
                    onFocus={() => setCollectionDropdownOpen(true)}
                    onChange={(e) => {
                      setCollectionSearch(e.target.value);
                      setCollectionDropdownOpen(true);
                    }}
                    placeholder="Search collections..."
                    aria-label="Search collections"
                    style={{
                      border: 0,
                      outline: "none",
                      width: "100%",
                      font: "inherit",
                      fontSize: "12.5px",
                      background: "transparent",
                    }}
                  />
                </div>
              </div>

              {collectionDropdownOpen ? (
                <div
                  role="listbox"
                  aria-label="Available collections"
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: "100%",
                    marginTop: "4px",
                    background: "#ffffff",
                    borderRadius: "12px",
                    boxShadow: "0 12px 28px rgba(0,0,0,0.14), 0 0 0 1px rgba(0,0,0,0.08)",
                    maxHeight: "220px",
                    overflowY: "auto",
                    padding: "6px",
                    zIndex: 40,
                  }}
                >
                  {availableCollections
                    .filter((c) => {
                      const q = collectionSearch.trim().toLowerCase();
                      return (
                        !q ||
                        c.title.toLowerCase().includes(q) ||
                        c.slug.toLowerCase().includes(q)
                      );
                    })
                    .map((col) => {
                      const isSelected = selectedCollectionSlugs.includes(
                        col.slug
                      );
                      return (
                        <button
                          key={col.slug}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setSelectedCollectionSlugs((prev) =>
                              isSelected
                                ? prev.filter((s) => s !== col.slug)
                                : [...prev, col.slug]
                            );
                          }}
                          style={{
                            width: "100%",
                            textAlign: "left",
                            border: 0,
                            background: isSelected ? "#f3f4f6" : "transparent",
                            borderRadius: "8px",
                            padding: "7px 9px",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "8px",
                            font: "inherit",
                            fontSize: "12.5px",
                          }}
                        >
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: isSelected ? 600 : 400 }}>
                            <span>{isSelected ? "☑" : "☐"}</span>
                            <span>{col.title}</span>
                          </span>
                          <span style={{ fontSize: "11px", color: "#616161" }}>
                            {col.productSlugs?.length ?? 0}
                          </span>
                        </button>
                      );
                    })}

                  {availableCollections.filter((c) => {
                    const q = collectionSearch.trim().toLowerCase();
                    return (
                      !q ||
                      c.title.toLowerCase().includes(q) ||
                      c.slug.toLowerCase().includes(q)
                    );
                  }).length === 0 ? (
                    <div style={{ padding: "8px 10px", fontSize: "12px", color: "#616161", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span>No matching collections</span>
                      <Link
                        href="/admin/products/collections/new"
                        style={{ color: "#101010", fontWeight: 500 }}
                      >
                        + Create
                      </Link>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div>
              <span className="zg-field-label">Tags</span>
              <div style={{ border: "1px solid rgba(0,0,0,0.14)", borderRadius: "9px", padding: "6px 8px" }}>
                {!addingTag ? (
                  <button
                    type="button"
                    className="zg-pill-toggle"
                    onClick={() => setAddingTag(true)}
                  >
                    ⊕ Add tags
                  </button>
                ) : (
                  <input
                    type="text"
                    className="zg-input"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="moroccan-nila, uae"
                    style={{ height: "26px" }}
                  />
                )}
              </div>
            </div>
          </section>

          {/* Theme template */}
          <section className="zg-card">
            <label htmlFor="theme-template" className="zg-field-label">
              Theme template
            </label>
            <select
              id="theme-template"
              className="zg-select"
              value={themeTemplate}
              onChange={(e) => setThemeTemplate(e.target.value)}
            >
              <option value="Default product">Default product</option>
              <option value="Ritual bundle">Ritual bundle</option>
            </select>
          </section>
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
