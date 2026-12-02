"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { ProductsIcon } from "@/components/admin/AdminIcons";
import { uploadImagesToSupabase } from "@/lib/upload-image";
import {
  INITIAL_ADMIN_COLLECTIONS,
  INITIAL_ADMIN_PRODUCTS,
  type AdminCollection,
  type AdminCollectionCondition,
  type AdminProductRow,
} from "@/data/admin/storeData";

export const ADMIN_COLLECTIONS_STORAGE_KEY = "zg_admin_collections_v1";

interface CollectionFormProps {
  mode: "create" | "edit";
  slugParam?: string;
}

export function CollectionForm({ mode, slugParam }: CollectionFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [loaded, setLoaded] = useState(mode === "create");
  const [notFound, setNotFound] = useState(false);

  // Collection state
  const [title, setTitle] = useState(mode === "create" ? "" : "Home page");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [showHtml, setShowHtml] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [collectionType, setCollectionType] = useState<"manual" | "automated">(
    "manual"
  );
  const [conditions, setConditions] = useState<AdminCollectionCondition[]>([]);
  const [sortOrder, setSortOrder] = useState("most-relevant");
  const [salesChannels] = useState(2);
  const [themeTemplate, setThemeTemplate] = useState("Default collection");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [editingSeo, setEditingSeo] = useState(false);

  // Collection items UI state
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [gridCols, setGridCols] = useState<number>(4);
  const [statusChipVisible, setStatusChipVisible] = useState(true);
  const [productPickerOpen, setProductPickerOpen] = useState(false);

  const [allProducts, setAllProducts] = useState<AdminProductRow[]>(
    INITIAL_ADMIN_PRODUCTS
  );
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (mode === "create") {
        try {
          const res = await fetch("/api/admin/products");
          const data = await res.json();
          if (
            !cancelled &&
            data?.source === "supabase" &&
            Array.isArray(data.products) &&
            data.products.length > 0
          ) {
            setAllProducts(data.products);
          }
        } catch {
          // Keep default products
        }
        return;
      }

      const target = (slugParam || "").trim();
      if (!target) {
        setNotFound(true);
        setLoaded(true);
        return;
      }

      let found: AdminCollection | null = null;
      let loadedProducts: AdminProductRow[] = INITIAL_ADMIN_PRODUCTS;

      try {
        const res = await fetch(
          `/api/admin/collections/${encodeURIComponent(target)}`
        );
        const data = await res.json();
        if (Array.isArray(data?.products) && data.products.length > 0) {
          loadedProducts = data.products;
        }
        if (data?.collection) {
          found = data.collection;
        }
      } catch {
        // Fallback to localStorage
      }

      if (!found) {
        try {
          const raw = window.localStorage.getItem(
            ADMIN_COLLECTIONS_STORAGE_KEY
          );
          if (raw) {
            const parsed = JSON.parse(raw) as AdminCollection[];
            found = parsed.find((c) => c.slug === target) ?? null;
          }
        } catch {
          // Ignore
        }
      }

      if (!found) {
        found =
          INITIAL_ADMIN_COLLECTIONS.find((c) => c.slug === target) ?? null;
      }

      if (cancelled) return;
      setAllProducts(loadedProducts);

      if (!found) {
        setNotFound(true);
        setLoaded(true);
        return;
      }

      setTitle(found.title);
      setSlug(found.slug);
      setDescription(found.description || "");
      setImage(found.image || null);
      setCollectionType(found.collectionType || "manual");
      setConditions(found.conditions || []);
      setSortOrder(found.sortOrder || "most-relevant");
      setThemeTemplate(found.themeTemplate || "Default collection");
      setSeoTitle(found.seoTitle || "");
      setSeoDescription(found.seoDescription || "");
      setSelectedSlugs(found.productSlugs || []);
      setLoaded(true);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [mode, slugParam]);

  async function handleImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || !files.length) return;
    setIsUploadingImage(true);
    try {
      const { urls } = await uploadImagesToSupabase(files, "collections");
      if (urls[0]) {
        setImage(urls[0]);
      }
    } finally {
      setIsUploadingImage(false);
      e.target.value = "";
    }
  }

  function wrapFormatting(tag: "b" | "i" | "u") {
    setDescription((prev) =>
      prev ? `<${tag}>${prev}</${tag}>` : `<${tag}>Text</${tag}>`
    );
  }

  function toggleProductSlug(targetSlug: string) {
    setSelectedSlugs((prev) =>
      prev.includes(targetSlug)
        ? prev.filter((s) => s !== targetSlug)
        : [...prev, targetSlug]
    );
  }

  function addCondition() {
    setCollectionType("automated");
    setConditions((prev) => [
      ...prev,
      { field: "title", operator: "contains", value: "Nila" },
    ]);
  }

  const resolvedSlug =
    slug.trim() ||
    title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") ||
    "collection";

  const selectedProducts = allProducts
    .filter((p) => selectedSlugs.includes(p.slug))
    .sort((a, b) => {
      if (sortOrder === "alpha-asc") return a.name.localeCompare(b.name);
      if (sortOrder === "price-asc") return a.priceAed - b.priceAed;
      if (sortOrder === "price-desc") return b.priceAed - a.priceAed;
      return 0;
    });

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const cleanTitle = title.trim() || "Untitled collection";
    const payload: AdminCollection = {
      slug: resolvedSlug,
      title: cleanTitle,
      description,
      image,
      collectionType,
      conditions,
      sortOrder,
      salesChannels,
      themeTemplate,
      seoTitle: seoTitle || undefined,
      seoDescription: seoDescription || undefined,
      productSlugs: selectedSlugs,
    };

    try {
      if (mode === "edit" && slugParam) {
        await fetch(
          `/api/admin/collections/${encodeURIComponent(slugParam)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );
      } else {
        await fetch("/api/admin/collections", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
    } catch {
      // Fallback cleanly to localStorage
    }

    try {
      const raw = window.localStorage.getItem(ADMIN_COLLECTIONS_STORAGE_KEY);
      const list: AdminCollection[] = raw
        ? JSON.parse(raw)
        : [...INITIAL_ADMIN_COLLECTIONS];
      const idx = list.findIndex(
        (c) => c.slug === (slugParam || resolvedSlug)
      );
      const next =
        idx >= 0
          ? list.map((c, i) => (i === idx ? payload : c))
          : [payload, ...list];
      window.localStorage.setItem(
        ADMIN_COLLECTIONS_STORAGE_KEY,
        JSON.stringify(next)
      );
    } catch {
      // Ignore storage errors
    }

    router.push("/admin/products/collections");
  }

  async function handleDelete() {
    if (!slugParam) return;
    try {
      await fetch(
        `/api/admin/collections/${encodeURIComponent(slugParam)}`,
        { method: "DELETE" }
      );
    } catch {
      // Fallback cleanly
    }
    try {
      const raw = window.localStorage.getItem(ADMIN_COLLECTIONS_STORAGE_KEY);
      const list: AdminCollection[] = raw
        ? JSON.parse(raw)
        : [...INITIAL_ADMIN_COLLECTIONS];
      window.localStorage.setItem(
        ADMIN_COLLECTIONS_STORAGE_KEY,
        JSON.stringify(list.filter((c) => c.slug !== slugParam))
      );
    } catch {
      // Ignore
    }
    router.push("/admin/products/collections");
  }

  if (!loaded) {
    return (
      <div className="zg-card" style={{ padding: "24px", color: "#616161" }}>
        Loading collection...
      </div>
    );
  }

  if (mode === "edit" && notFound) {
    return (
      <div className="zg-card" style={{ padding: "28px" }}>
        <h1 className="zg-admin-page-title" style={{ marginBottom: "8px" }}>
          Collection not found
        </h1>
        <Link
          href="/admin/products/collections"
          className="zg-btn zg-btn--primary"
        >
          Back to Collections
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave}>
      {/* Top Breadcrumb + Utility Action Bar */}
      <div className="zg-product-form-header" style={{ marginBottom: "18px" }}>
        <div className="zg-product-breadcrumb" style={{ marginBottom: 0 }}>
          <Link
            href="/admin/products/collections"
            className="zg-circle-back-btn"
            aria-label="Back to Collections"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 3.5L5.5 8L10 12.5" />
            </svg>
          </Link>
          <ProductsIcon size={15} />
          <Link
            href="/admin/products/collections"
            style={{ color: "#616161", textDecoration: "none" }}
          >
            Collections
          </Link>
          <span>/</span>
          <span style={{ color: "#101010", fontWeight: 500 }}>
            {title || "Add collection"}
          </span>
        </div>

        <div className="zg-admin-actions-row">
          <Link
            href="/shop"
            target="_blank"
            className="zg-btn zg-btn--secondary"
            title="View in Online Store"
          >
            View
          </Link>
          {mode === "edit" ? (
            <button
              type="button"
              className="zg-btn zg-btn--secondary"
              style={{ color: "#b91c1c" }}
              onClick={handleDelete}
            >
              Delete
            </button>
          ) : null}
          <button type="submit" className="zg-btn zg-btn--primary">
            Save
          </button>
        </div>
      </div>

      <div className="zg-product-form-grid">
        {/* Left Main Column */}
        <div className="zg-product-form-col">
          {/* 1. Collection Hero + Description Card */}
          <section className="zg-card" aria-label="Collection details">
            <div style={{ display: "flex", gap: "16px", alignItems: "flex-start", marginBottom: "16px", flexWrap: "wrap" }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleImageUpload}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  width: "96px",
                  height: "96px",
                  borderRadius: "12px",
                  border: "1px dashed rgba(0, 0, 0, 0.2)",
                  background: "#fafafa",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  cursor: "pointer",
                  overflow: "hidden",
                  padding: 0,
                  flex: "0 0 96px",
                }}
              >
                {image ? (
                  <img
                    src={image}
                    alt={title || "Collection image"}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <>
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="#616161" strokeWidth="1.5">
                      <rect x="3" y="4" width="14" height="12" rx="2" />
                      <path d="M6.5 13L9 10L11.5 12.5L13.5 10.5L16 13.5" />
                    </svg>
                    <span style={{ fontSize: "12px", color: "#303030", fontWeight: 500 }}>
                      {isUploadingImage ? "Uploading..." : "Add image"}
                    </span>
                  </>
                )}
              </button>

              <div style={{ flex: "1 1 240px", minWidth: 0 }}>
                <label htmlFor="collection-title" style={{ display: "block", fontSize: "12px", color: "#616161", marginBottom: "2px" }}>
                  Collection title
                </label>
                <input
                  id="collection-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Summer rituals, Under AED 150"
                  style={{
                    width: "100%",
                    border: 0,
                    outline: "none",
                    fontSize: "20px",
                    fontWeight: 600,
                    color: "#101010",
                    background: "transparent",
                    padding: "2px 0 8px",
                  }}
                />
                <div style={{ display: "flex", alignItems: "center", gap: "14px", fontSize: "12px", color: "#616161", flexWrap: "wrap" }}>
                  <span>{salesChannels} channels</span>
                  <span>{themeTemplate}</span>
                </div>
              </div>
            </div>

            <div className="zg-rte-box">
              <div className="zg-rte-toolbar">
                <div className="zg-rte-tools">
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
                className="zg-rte-textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a collection description"
              />
            </div>
          </section>

          {/* 2. Collection items card */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
              <h2 className="zg-section-heading" style={{ margin: 0 }}>
                Collection items{" "}
                <span style={{ color: "#616161", fontWeight: 400 }}>
                  {selectedProducts.length}
                </span>
              </h2>
              <button
                type="button"
                className="zg-btn zg-btn--secondary"
                style={{ height: "28px" }}
                onClick={() => setProductPickerOpen((prev) => !prev)}
              >
                + Add products
              </button>
            </div>

            <section className="zg-card" aria-label="Collection items">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", flexWrap: "wrap", marginBottom: "12px" }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <div style={{ display: "inline-flex", background: "#f2f2f2", borderRadius: "8px", padding: "2px" }}>
                    <button
                      type="button"
                      className={`zg-tab-pill${viewMode === "grid" ? " is-active" : ""}`}
                      style={{ padding: "4px 8px" }}
                      onClick={() => setViewMode("grid")}
                      aria-label="Grid view"
                    >
                      ⊞
                    </button>
                    <button
                      type="button"
                      className={`zg-tab-pill${viewMode === "list" ? " is-active" : ""}`}
                      style={{ padding: "4px 8px" }}
                      onClick={() => setViewMode("list")}
                      aria-label="List view"
                    >
                      ≡
                    </button>
                  </div>

                  {viewMode === "grid" ? (
                    <select
                      className="zg-select"
                      value={gridCols}
                      onChange={(e) => setGridCols(Number(e.target.value))}
                      style={{ width: "64px", height: "28px" }}
                      aria-label="Columns"
                    >
                      <option value={2}>2</option>
                      <option value={3}>3</option>
                      <option value={4}>4</option>
                    </select>
                  ) : null}
                </div>

                <select
                  className="zg-select"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  style={{ width: "auto", height: "28px" }}
                  aria-label="Sort products"
                >
                  <option value="most-relevant">⇅ Most relevant</option>
                  <option value="alpha-asc">Alphabetical A–Z</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>

              {statusChipVisible ? (
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", flexWrap: "wrap" }}>
                  <span className="zg-pill-toggle" style={{ background: "#f4f4f4" }}>
                    Status: Active, Draft, Unlisted, and Suspended
                    <button
                      type="button"
                      onClick={() => setStatusChipVisible(false)}
                      style={{ border: 0, background: "transparent", cursor: "pointer", padding: "0 2px" }}
                      aria-label="Dismiss filter"
                    >
                      ×
                    </button>
                  </span>
                  <button
                    type="button"
                    onClick={() => setStatusChipVisible(false)}
                    style={{ border: 0, background: "transparent", fontSize: "12px", fontWeight: 500, cursor: "pointer", color: "#101010" }}
                  >
                    Clear all
                  </button>
                </div>
              ) : null}

              {productPickerOpen ? (
                <div style={{ marginBottom: "14px", padding: "10px", borderRadius: "10px", background: "#f7f7f7", display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "12px", fontWeight: 600 }}>
                    Select products for this collection
                  </span>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {allProducts.map((p) => {
                      const active = selectedSlugs.includes(p.slug);
                      return (
                        <button
                          key={p.slug}
                          type="button"
                          onClick={() => toggleProductSlug(p.slug)}
                          className={`zg-btn ${
                            active ? "zg-btn--primary" : "zg-btn--secondary"
                          }`}
                          style={{ height: "28px", fontSize: "12px" }}
                        >
                          {active ? "✓ " : "+ "}
                          {p.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {selectedProducts.length === 0 ? (
                <div style={{ padding: "28px 16px", textAlign: "center", color: "#616161", border: "1px dashed rgba(0,0,0,0.12)", borderRadius: "12px" }}>
                  No products in this collection yet. Click{" "}
                  <strong>+ Add products</strong> to add Eeras essentials.
                </div>
              ) : viewMode === "grid" ? (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
                    gap: "12px",
                  }}
                >
                  {selectedProducts.map((p) => (
                    <div
                      key={p.slug}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                        position: "relative",
                      }}
                    >
                      <div
                        style={{
                          aspectRatio: "1 / 1",
                          borderRadius: "12px",
                          background: "#f5f5f6",
                          overflow: "hidden",
                          border: "1px solid rgba(0,0,0,0.06)",
                          position: "relative",
                        }}
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                        <button
                          type="button"
                          onClick={() => toggleProductSlug(p.slug)}
                          aria-label={`Remove ${p.name}`}
                          style={{
                            position: "absolute",
                            top: "6px",
                            right: "6px",
                            width: "20px",
                            height: "20px",
                            borderRadius: "9999px",
                            border: 0,
                            background: "rgba(0,0,0,0.65)",
                            color: "#fff",
                            fontSize: "12px",
                            cursor: "pointer",
                          }}
                        >
                          ×
                        </button>
                      </div>
                      <span style={{ fontSize: "12.5px", fontWeight: 500, color: "#101010" }}>
                        {p.name}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {selectedProducts.map((p) => (
                    <div
                      key={p.slug}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "8px 10px",
                        borderRadius: "10px",
                        border: "1px solid rgba(0,0,0,0.07)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <img
                          src={p.image}
                          alt={p.name}
                          style={{ width: "34px", height: "34px", borderRadius: "6px", objectFit: "cover" }}
                        />
                        <span style={{ fontWeight: 500 }}>{p.name}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={{ color: "#616161" }}>AED {p.priceAed}</span>
                        <button
                          type="button"
                          className="zg-btn zg-btn--subtle"
                          style={{ height: "24px", fontSize: "11.5px" }}
                          onClick={() => toggleProductSlug(p.slug)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "6px", marginTop: "14px", fontSize: "12px", color: "#616161" }}>
                <span style={{ padding: "3px 10px", border: "1px solid rgba(0,0,0,0.12)", borderRadius: "8px", color: "#101010" }}>
                  60
                </span>
                <span>per page</span>
              </div>
            </section>
          </div>

          {/* 3. Search engine listing */}
          <section className="zg-card" aria-label="Search engine listing">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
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

            <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px", borderRadius: "12px", background: "#f7f7f7" }}>
              <div style={{ width: "44px", height: "44px", borderRadius: "8px", background: "#ffffff", border: "1px solid rgba(0,0,0,0.06)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flex: "0 0 44px" }}>
                {image ? (
                  <img src={image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <span style={{ color: "#9e9e9e", fontSize: "12px" }}>🖼</span>
                )}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: "12px", color: "#616161" }}>
                  eeras.com/collections/{resolvedSlug}
                </div>
                <div style={{ fontSize: "13.5px", fontWeight: 600, color: "#101010" }}>
                  {seoTitle || title || "Collection title"}
                </div>
                {seoDescription || description ? (
                  <div style={{ fontSize: "12px", color: "#616161" }}>
                    {seoDescription || description}
                  </div>
                ) : null}
              </div>
            </div>

            {editingSeo ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "12px" }}>
                <div>
                  <label className="zg-field-label">Page title</label>
                  <input
                    type="text"
                    className="zg-input"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder={title}
                  />
                </div>
                <div>
                  <label className="zg-field-label">Meta description</label>
                  <input
                    type="text"
                    className="zg-input"
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                  />
                </div>
                <div>
                  <label className="zg-field-label">URL handle</label>
                  <input
                    type="text"
                    className="zg-input"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder={resolvedSlug}
                  />
                </div>
              </div>
            ) : null}
          </section>
        </div>

        {/* Right Rail */}
        <aside className="zg-product-form-col">
          <section className="zg-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
              <select
                className="zg-select"
                value={collectionType}
                onChange={(e) =>
                  setCollectionType(
                    e.target.value === "automated" ? "automated" : "manual"
                  )
                }
                style={{ width: "auto", height: "28px", fontWeight: 500 }}
                aria-label="Collection type"
              >
                <option value="manual">Products (Manual)</option>
                <option value="automated">Products (Automated)</option>
              </select>
              <span className="zg-status-pill">{selectedProducts.length}</span>
            </div>

            {conditions.map((cond, idx) => (
              <div
                key={idx}
                style={{ display: "flex", gap: "6px", alignItems: "center" }}
              >
                <select
                  className="zg-select"
                  value={cond.field}
                  onChange={(e) =>
                    setConditions((prev) =>
                      prev.map((c, i) =>
                        i === idx
                          ? {
                              ...c,
                              field: e.target.value as AdminCollectionCondition["field"],
                            }
                          : c
                      )
                    )
                  }
                  style={{ height: "28px", fontSize: "12px" }}
                >
                  <option value="title">Title</option>
                  <option value="category">Category</option>
                  <option value="price">Price</option>
                </select>
                <input
                  type="text"
                  className="zg-input"
                  value={cond.value}
                  onChange={(e) =>
                    setConditions((prev) =>
                      prev.map((c, i) =>
                        i === idx ? { ...c, value: e.target.value } : c
                      )
                    )
                  }
                  style={{ height: "28px", fontSize: "12px" }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setConditions((prev) => prev.filter((_, i) => i !== idx))
                  }
                  style={{ border: 0, background: "transparent", cursor: "pointer" }}
                  aria-label="Remove condition"
                >
                  ×
                </button>
              </div>
            ))}

            <button
              type="button"
              className="zg-btn zg-btn--secondary"
              style={{ width: "100%", justifyContent: "flex-start" }}
              onClick={addCondition}
            >
              + Add condition
            </button>
          </section>

          <button
            type="button"
            className="zg-card"
            onClick={() => setProductPickerOpen(true)}
            style={{
              border: 0,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px",
              fontSize: "16px",
              color: "#303030",
            }}
            aria-label="Quick add products"
          >
            +
          </button>
        </aside>
      </div>
    </form>
  );
}
