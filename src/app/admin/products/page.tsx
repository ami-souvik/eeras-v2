"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  buttonClasses,
  Card,
  DeleteConfirmModal,
  EmptyState,
  Input,
  PageLayout,
  ProductsIcon,
  SearchIcon,
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
  TableTab,
  TableToolbar,
} from "@polaris-frame/ui";
import {
  AdminProductRow,
  INITIAL_ADMIN_PRODUCTS,
} from "@/data/admin/storeData";

const STORAGE_KEY = "zg_admin_products_v1";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState<"All" | "Active" | "Draft">("All");
  const [query, setQuery] = useState("");
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<AdminProductRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      try {
        const res = await fetch("/api/admin/products");
        const data = await res.json();
        if (active && data?.source === "supabase" && Array.isArray(data.products)) {
          setProducts(data.products);
          setHydrated(true);
          return;
        }
      } catch {
        // Fallback to localStorage
      }

      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (active && raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setProducts(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      } finally {
        if (active) setHydrated(true);
      }
    }
    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  function persistLocal(next: AdminProductRow[]) {
    setProducts(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }

  async function loadCatalog() {
    setViewMenuOpen(false);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed" }),
      });
      const data = await res.json();
      if (data?.source === "supabase" && Array.isArray(data.products)) {
        setProducts(data.products);
        return;
      }
    } catch {
      // Fallback
    }
    persistLocal(INITIAL_ADMIN_PRODUCTS);
  }

  async function resetToBlank() {
    setViewMenuOpen(false);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear" }),
      });
      const data = await res.json();
      if (data?.source === "supabase" && Array.isArray(data.products)) {
        setProducts(data.products);
        return;
      }
    } catch {
      // Fallback
    }
    persistLocal([]);
  }

  async function toggleStatus(slug: string) {
    const target = products.find((p) => p.slug === slug);
    const nextStatus = target?.status === "Active" ? "Draft" : "Active";
    persistLocal(
      products.map((p) =>
        p.slug === slug ? { ...p, status: nextStatus } : p
      )
    );
    if (target) {
      try {
        await fetch(
          `/api/admin/products/${encodeURIComponent(target.sku || target.slug)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: nextStatus }),
          }
        );
      } catch {
        // Ignore network errors in local mode
      }
    }
  }

  async function confirmDeleteProduct() {
    if (!pendingDelete) return;
    setIsDeleting(true);
    const key = pendingDelete.sku || pendingDelete.slug;
    persistLocal(
      products.filter((p) => (p.sku || p.slug) !== key)
    );
    try {
      await fetch(`/api/admin/products/${encodeURIComponent(key)}`, {
        method: "DELETE",
      });
    } catch {
      // Ignore network errors in local mode
    } finally {
      setIsDeleting(false);
      setPendingDelete(null);
    }
  }

  const filtered = products.filter((p) => {
    const matchesTab = tab === "All" || p.status === tab;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    return matchesTab && matchesQuery;
  });

  const isBlank = hydrated && products.length === 0;

  return (
    <PageLayout
      icon={<ProductsIcon size={18} />}
      title="Products"
      actions={
        <div className="relative flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => setViewMenuOpen((prev) => !prev)}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M2.5 10C4.5 6.5 7 5 10 5C13 5 15.5 6.5 17.5 10C15.5 13.5 13 15 10 15C7 15 4.5 13.5 2.5 10Z" />
              <circle cx="10" cy="10" r="2.2" />
            </svg>
            View as
          </Button>

          {!isBlank ? (
            <Link
              href="/admin/products/new"
              className={buttonClasses({ variant: "primary" })}
            >
              + Add product
            </Link>
          ) : null}

          {viewMenuOpen ? (
            <Card className="absolute top-9 right-0 z-30 flex w-[210px] flex-col gap-1 p-1.5">
              <TableTab
                onClick={resetToBlank}
                className="w-full text-left"
              >
                Blank state (0 products)
              </TableTab>
              <TableTab
                onClick={loadCatalog}
                className="w-full text-left"
              >
                Eeras catalog (4 SKUs)
              </TableTab>
            </Card>
          ) : null}
        </div>
      }
    >
      {isBlank || !hydrated ? (
        <TableCard>
          <TableToolbar>
            <div className="flex items-center gap-1.5">
              <TableTab active>All</TableTab>
              <Link
                href="/admin/products/new"
                className="inline-flex items-center rounded-lg px-2.5 py-[5px] text-[12.5px] font-medium text-[#616161] no-underline hover:bg-[#f4f4f4] hover:text-[#101010]"
                aria-label="Create new view"
              >
                +
              </Link>
            </div>
            <span className="inline-flex items-center rounded-lg bg-[#f7f7f7] px-2 py-1 text-[#9e9e9e]">
              <SearchIcon size={14} />
            </span>
          </TableToolbar>

          <div className="p-5">
            <EmptyState
              icon={<ProductsIcon size={22} />}
              title="Add your products"
              description="Start by stocking your store with products your customers will love"
              action={
                <>
                  <Link
                    href="/admin/products/new"
                    className={buttonClasses({ variant: "primary" })}
                  >
                    + Add product
                  </Link>
                  <Button variant="subtle" onClick={loadCatalog}>
                    Import
                  </Button>
                </>
              }
            />
          </div>

          <div className="border-t border-black/8 bg-[#fafafa] px-5 py-4">
            <h3 className="m-0 mb-1 text-sm font-semibold text-[#101010]">
              Find products to sell
            </h3>
            <p className="m-0 mb-3 max-w-[560px] text-[12.5px] text-[#616161]">
              Have dropshipping or print on demand products shipped directly from
              the supplier to your customer, and only pay for what you sell.
            </p>
            <Button variant="subtle" onClick={loadCatalog}>
              Discover products to sell
            </Button>
          </div>
        </TableCard>
      ) : (
        <TableCard>
          <TableToolbar>
            <div className="flex flex-wrap items-center gap-1.5">
              {(["All", "Active", "Draft"] as const).map((item) => (
                <TableTab
                  key={item}
                  active={tab === item}
                  onClick={() => setTab(item)}
                >
                  {item}
                </TableTab>
              ))}
            </div>
            <div className="w-full max-w-[240px]">
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                prefix={<SearchIcon size={14} />}
              />
            </div>
          </TableToolbar>

          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Product</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Inventory</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead align="right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableEmpty colSpan={6} title="No matching products" />
              ) : (
                filtered.map((product) => {
                  const editHref = `/admin/products/edit?sku=${encodeURIComponent(
                    product.sku || product.slug
                  )}`;
                  return (
                    <TableRow
                      key={`${product.sku || product.slug}-${product.name}`}
                    >
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-11 w-[38px] rounded-lg bg-[#f2f2f2] object-cover"
                          />
                          <div>
                            <Link
                              href={editHref}
                              className="font-medium text-[#101010] no-underline hover:underline"
                            >
                              {product.name}
                            </Link>
                            <div className="text-[11.5px] text-[#616161]">
                              {product.size}
                              {product.sku ? ` · ${product.sku}` : ""}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <button
                          type="button"
                          onClick={() => toggleStatus(product.slug)}
                          className="cursor-pointer border-0 bg-transparent p-0"
                          title="Click to toggle status"
                        >
                          <Badge
                            tone={
                              product.status === "Active"
                                ? "success"
                                : "neutral"
                            }
                          >
                            {product.status}
                          </Badge>
                        </button>
                      </TableCell>
                      <TableCell>{product.inventory} in stock</TableCell>
                      <TableCell muted>{product.category}</TableCell>
                      <TableCell numeric className="font-medium">
                        AED {product.priceAed}
                      </TableCell>
                      <TableCell align="right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={editHref}
                            className={buttonClasses({
                              variant: "primary",
                              size: "sm",
                            })}
                          >
                            Edit
                          </Link>
                          <Link
                            href={`/product/${product.slug}`}
                            prefetch={false}
                            className={buttonClasses({
                              variant: "secondary",
                              size: "sm",
                            })}
                          >
                            Preview
                          </Link>
                          <Button
                            variant="danger-soft"
                            size="sm"
                            onClick={() => setPendingDelete(product)}
                            aria-label={`Delete ${product.name}`}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableCard>
      )}

      <DeleteConfirmModal
        open={Boolean(pendingDelete)}
        itemName={pendingDelete?.name || "this product"}
        isDeleting={isDeleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDeleteProduct}
      />
    </PageLayout>
  );
}
