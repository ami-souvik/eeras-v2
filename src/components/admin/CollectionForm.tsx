"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import {
  Button,
  buttonClasses,
  Card,
  Field,
  Input,
  PageSkeleton,
  ProductsIcon,
  Select,
  StatusPill,
  TableTab,
} from "@polaris-frame/ui";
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
    return <PageSkeleton cards={2} />;
  }

  if (mode === "edit" && notFound) {
    return (
      <Card className="p-7">
        <h1 className="m-0 mb-2 text-lg font-semibold text-[#101010]">
          Collection not found
        </h1>
        <Link
          href="/admin/products/collections"
          className={buttonClasses({ variant: "primary" })}
        >
          Back to Collections
        </Link>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#616161]">
          <Link
            href="/admin/products/collections"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-black/15 bg-white text-[#101010] no-underline hover:bg-[#f7f7f7]"
            aria-label="Back to Collections"
          >
            ←
          </Link>
          <ProductsIcon size={15} />
          <Link
            href="/admin/products/collections"
            className="text-[#616161] no-underline hover:text-[#101010]"
          >
            Collections
          </Link>
          <span>/</span>
          <span className="font-medium text-[#101010]">
            {title || "Add collection"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/shop"
            target="_blank"
            className={buttonClasses({ variant: "secondary" })}
            title="View in Online Store"
          >
            View
          </Link>
          {mode === "edit" ? (
            <Button variant="danger-soft" onClick={handleDelete}>
              Delete
            </Button>
          ) : null}
          <Button type="submit" variant="primary">
            Save
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <div className="flex flex-col gap-4">
          <Card className="space-y-4" aria-label="Collection details">
            <div className="flex flex-wrap items-start gap-4">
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
                className="flex h-24 w-24 shrink-0 cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl border border-dashed border-black/20 bg-[#fafafa] p-0 hover:bg-[#f2f2f2]"
              >
                {image ? (
                  <img
                    src={image}
                    alt={title || "Collection image"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="#616161"
                      strokeWidth="1.5"
                    >
                      <rect x="3" y="4" width="14" height="12" rx="2" />
                      <path d="M6.5 13L9 10L11.5 12.5L13.5 10.5L16 13.5" />
                    </svg>
                    <span className="text-xs font-medium text-[#303030]">
                      {isUploadingImage ? "Uploading..." : "Add image"}
                    </span>
                  </>
                )}
              </button>

              <div className="min-w-0 flex-[1_1_240px]">
                <label
                  htmlFor="collection-title"
                  className="mb-0.5 block text-xs text-[#616161]"
                >
                  Collection title
                </label>
                <input
                  id="collection-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Summer rituals, Under AED 150"
                  className="w-full border-0 bg-transparent pt-0.5 pb-2 text-xl font-semibold text-[#101010] outline-none"
                />
                <div className="flex flex-wrap items-center gap-3.5 text-xs text-[#616161]">
                  <span>{salesChannels} channels</span>
                  <span>{themeTemplate}</span>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-black/15 bg-white">
              <div className="flex items-center justify-between gap-2 border-b border-black/8 bg-[#fafafa] px-2.5 py-1.5">
                <div className="flex flex-wrap items-center gap-1">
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
                className="min-h-[126px] w-full resize-y border-0 bg-white p-3 text-[13px] leading-5 text-[#101010] outline-none"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a collection description"
              />
            </div>
          </Card>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="m-0 text-[15px] font-semibold text-[#101010]">
                Collection items{" "}
                <span className="font-normal text-[#616161]">
                  {selectedProducts.length}
                </span>
              </h2>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setProductPickerOpen((prev) => !prev)}
              >
                + Add products
              </Button>
            </div>

            <Card aria-label="Collection items">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5">
                  <div className="inline-flex rounded-lg bg-[#f2f2f2] p-0.5">
                    <TableTab
                      active={viewMode === "grid"}
                      onClick={() => setViewMode("grid")}
                      aria-label="Grid view"
                      className="px-2 py-1"
                    >
                      ⊞
                    </TableTab>
                    <TableTab
                      active={viewMode === "list"}
                      onClick={() => setViewMode("list")}
                      aria-label="List view"
                      className="px-2 py-1"
                    >
                      ≡
                    </TableTab>
                  </div>

                  {viewMode === "grid" ? (
                    <div className="w-16">
                      <Select
                        value={gridCols}
                        onChange={(e) => setGridCols(Number(e.target.value))}
                        aria-label="Columns"
                      >
                        <option value={2}>2</option>
                        <option value={3}>3</option>
                        <option value={4}>4</option>
                      </Select>
                    </div>
                  ) : null}
                </div>

                <div className="w-44">
                  <Select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    aria-label="Sort products"
                  >
                    <option value="most-relevant">⇅ Most relevant</option>
                    <option value="alpha-asc">Alphabetical A–Z</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </Select>
                </div>
              </div>

              {statusChipVisible ? (
                <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f4f4f4] px-2.5 py-1 text-xs font-medium text-[#303030]">
                    Status: Active, Draft, Unlisted, and Suspended
                    <button
                      type="button"
                      onClick={() => setStatusChipVisible(false)}
                      className="cursor-pointer border-0 bg-transparent px-0.5 text-[#616161]"
                      aria-label="Dismiss filter"
                    >
                      ×
                    </button>
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setStatusChipVisible(false)}
                  >
                    Clear all
                  </Button>
                </div>
              ) : null}

              {productPickerOpen ? (
                <div className="mb-3.5 flex flex-col gap-1.5 rounded-lg bg-[#f7f7f7] p-2.5">
                  <span className="text-xs font-semibold text-[#101010]">
                    Select products for this collection
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {allProducts.map((p) => {
                      const active = selectedSlugs.includes(p.slug);
                      return (
                        <Button
                          key={p.slug}
                          variant={active ? "primary" : "secondary"}
                          size="sm"
                          onClick={() => toggleProductSlug(p.slug)}
                        >
                          {active ? "✓ " : "+ "}
                          {p.name}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {selectedProducts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-black/15 px-4 py-7 text-center text-[13px] text-[#616161]">
                  No products in this collection yet. Click{" "}
                  <strong>+ Add products</strong> to add Eeras essentials.
                </div>
              ) : viewMode === "grid" ? (
                <div
                  className="grid gap-3"
                  style={{
                    gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
                  }}
                >
                  {selectedProducts.map((p) => (
                    <div
                      key={p.slug}
                      className="relative flex flex-col gap-1.5"
                    >
                      <div className="relative aspect-square overflow-hidden rounded-xl border border-black/8 bg-[#f5f5f6]">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => toggleProductSlug(p.slug)}
                          aria-label={`Remove ${p.name}`}
                          className="absolute top-1.5 right-1.5 h-5 w-5 cursor-pointer rounded-full border-0 bg-black/65 text-xs text-white"
                        >
                          ×
                        </button>
                      </div>
                      <span className="text-[12.5px] font-medium text-[#101010]">
                        {p.name}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {selectedProducts.map((p) => (
                    <div
                      key={p.slug}
                      className="flex items-center justify-between rounded-lg border border-black/8 px-2.5 py-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-[34px] w-[34px] rounded-md object-cover"
                        />
                        <span className="font-medium text-[#101010]">
                          {p.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-[#616161]">AED {p.priceAed}</span>
                        <Button
                          variant="subtle"
                          size="sm"
                          onClick={() => toggleProductSlug(p.slug)}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3.5 flex items-center justify-end gap-1.5 text-xs text-[#616161]">
                <span className="rounded-lg border border-black/12 px-2.5 py-0.5 text-[#101010]">
                  60
                </span>
                <span>per page</span>
              </div>
            </Card>
          </div>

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
            <div className="flex items-center gap-3 rounded-xl bg-[#f7f7f7] p-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/8 bg-white">
                {image ? (
                  <img
                    src={image}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-xs text-[#9e9e9e]">🖼</span>
                )}
              </div>
              <div className="min-w-0">
                <div className="text-xs text-[#616161]">
                  eeras.com/collections/{resolvedSlug}
                </div>
                <div className="text-[13.5px] font-semibold text-[#101010]">
                  {seoTitle || title || "Collection title"}
                </div>
                {seoDescription || description ? (
                  <div className="text-xs text-[#616161]">
                    {seoDescription || description}
                  </div>
                ) : null}
              </div>
            </div>

            {editingSeo ? (
              <div className="mt-3 flex flex-col gap-2.5">
                <Field label="Page title">
                  <Input
                    type="text"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder={title}
                  />
                </Field>
                <Field label="Meta description">
                  <Input
                    type="text"
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                  />
                </Field>
                <Field label="URL handle">
                  <Input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder={resolvedSlug}
                  />
                </Field>
              </div>
            ) : null}
          </Card>
        </div>

        <aside className="flex flex-col gap-4">
          <Card className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1">
                <Select
                  value={collectionType}
                  onChange={(e) =>
                    setCollectionType(
                      e.target.value === "automated" ? "automated" : "manual"
                    )
                  }
                  aria-label="Collection type"
                >
                  <option value="manual">Products (Manual)</option>
                  <option value="automated">Products (Automated)</option>
                </Select>
              </div>
              <StatusPill>{selectedProducts.length}</StatusPill>
            </div>

            {conditions.map((cond, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <Select
                  value={cond.field}
                  onChange={(e) =>
                    setConditions((prev) =>
                      prev.map((c, i) =>
                        i === idx
                          ? {
                              ...c,
                              field: e.target
                                .value as AdminCollectionCondition["field"],
                            }
                          : c
                      )
                    )
                  }
                  className="w-28"
                >
                  <option value="title">Title</option>
                  <option value="category">Category</option>
                  <option value="price">Price</option>
                </Select>
                <Input
                  type="text"
                  value={cond.value}
                  onChange={(e) =>
                    setConditions((prev) =>
                      prev.map((c, i) =>
                        i === idx ? { ...c, value: e.target.value } : c
                      )
                    )
                  }
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setConditions((prev) => prev.filter((_, i) => i !== idx))
                  }
                  aria-label="Remove condition"
                >
                  ×
                </Button>
              </div>
            ))}

            <Button
              variant="secondary"
              onClick={addCondition}
              className="w-full justify-start"
            >
              + Add condition
            </Button>
          </Card>

          <Card>
            <Button
              variant="ghost"
              onClick={() => setProductPickerOpen(true)}
              className="w-full"
              aria-label="Quick add products"
            >
              + Add products
            </Button>
          </Card>
        </aside>
      </div>
    </form>
  );
}
