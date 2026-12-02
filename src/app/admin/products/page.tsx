"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductsIcon, SearchIcon } from "@/components/admin/AdminIcons";
import { DeleteConfirmModal } from "@/components/admin/DeleteConfirmModal";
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
    <div>
      <div className="zg-admin-page-header">
        <div className="zg-admin-page-title-wrap">
          <ProductsIcon size={18} />
          <h1 className="zg-admin-page-title">Products</h1>
        </div>

        <div className="zg-admin-actions-row" style={{ position: "relative" }}>
          <button
            type="button"
            className="zg-btn zg-btn--secondary"
            onClick={() => setViewMenuOpen((prev) => !prev)}
          >
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M2.5 10C4.5 6.5 7 5 10 5C13 5 15.5 6.5 17.5 10C15.5 13.5 13 15 10 15C7 15 4.5 13.5 2.5 10Z" />
              <circle cx="10" cy="10" r="2.2" />
            </svg>
            View as
          </button>

          {!isBlank ? (
            <Link href="/admin/products/new" className="zg-btn zg-btn--primary">
              + Add product
            </Link>
          ) : null}

          {viewMenuOpen ? (
            <div
              className="zg-card"
              style={{
                position: "absolute",
                top: "36px",
                right: 0,
                width: "210px",
                padding: "6px",
                zIndex: 30,
                display: "flex",
                flexDirection: "column",
                gap: "4px",
              }}
            >
              <button
                type="button"
                className="zg-tab-pill"
                style={{ textAlign: "left", width: "100%" }}
                onClick={resetToBlank}
              >
                Blank state (0 products)
              </button>
              <button
                type="button"
                className="zg-tab-pill"
                style={{ textAlign: "left", width: "100%" }}
                onClick={loadCatalog}
              >
                Eeras catalog (4 SKUs)
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {isBlank || !hydrated ? (
        /* Blank Products State matching https://admin.shopify.com/store/kws4hx-a0/products */
        <div className="zg-table-card">
          <div className="zg-table-toolbar">
            <div className="zg-tab-row">
              <button type="button" className="zg-tab-pill is-active">
                All
              </button>
              <Link
                href="/admin/products/new"
                className="zg-tab-pill"
                aria-label="Create new view"
                style={{ textDecoration: "none" }}
              >
                +
              </Link>
            </div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#9e9e9e" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "4px 8px",
                  borderRadius: "8px",
                  background: "#f7f7f7",
                }}
              >
                <SearchIcon size={14} />
              </span>
            </div>
          </div>

          <div className="zg-products-empty-wrap">
            <div className="zg-products-empty-copy">
              <h2 className="zg-products-empty-title">Add your products</h2>
              <p className="zg-products-empty-sub">
                Start by stocking your store with products your customers will love
              </p>
              <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <Link href="/admin/products/new" className="zg-btn zg-btn--primary">
                  + Add product
                </Link>
                <button
                  type="button"
                  className="zg-btn zg-btn--subtle"
                  onClick={loadCatalog}
                >
                  Import
                </button>
              </div>
            </div>

            <div className="zg-products-empty-art" aria-hidden="true">
              <div className="zg-products-art-tile">
                <svg width="56" height="36" viewBox="0 0 64 40" fill="none">
                  <path d="M10 28C10 22 18 14 26 12L36 20L52 24C56 25 58 28 58 31H10V28Z" fill="#e5e7eb" />
                  <path d="M8 31H58V34C58 35.5 56.5 36.5 55 36.5H11C9.5 36.5 8 35.5 8 34V31Z" fill="#9ca3af" />
                  <path d="M25 16L29 22M30 17L34 23" stroke="#2563eb" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
              </div>
              <div className="zg-products-art-tile zg-products-art-tile--tall">
                <svg width="40" height="58" viewBox="0 0 44 64" fill="none">
                  <path d="M16 10H28L25 22C31 28 34 38 30 50C28 54 25 56 22 56C19 56 16 54 14 50C10 38 13 28 19 22L16 10Z" fill="#1e463a" />
                </svg>
              </div>
              <div className="zg-products-art-tile">
                <svg width="58" height="24" viewBox="0 0 64 24" fill="none">
                  <rect x="6" y="6" width="42" height="12" rx="3" fill="#d6b499" />
                  <rect x="48" y="8" width="10" height="8" rx="1.5" fill="#7c563b" />
                  <path d="M14 12L18 10L22 13L26 10L30 12" stroke="#5b3e28" strokeWidth="1.5" />
                </svg>
              </div>
              <div className="zg-products-art-tile">
                <svg width="56" height="24" viewBox="0 0 60 24" fill="none">
                  <circle cx="18" cy="12" r="8" fill="#1f2937" stroke="#6b7280" strokeWidth="2" />
                  <circle cx="42" cy="12" r="8" fill="#1f2937" stroke="#6b7280" strokeWidth="2" />
                  <path d="M26 11H34" stroke="#6b7280" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>

          <div className="zg-products-discover-band">
            <h3 style={{ margin: "0 0 4px", fontSize: "14px", fontWeight: 600 }}>
              Find products to sell
            </h3>
            <p style={{ margin: "0 0 12px", fontSize: "12.5px", color: "#616161", maxWidth: "560px" }}>
              Have dropshipping or print on demand products shipped directly from
              the supplier to your customer, and only pay for what you sell.
            </p>
            <button
              type="button"
              className="zg-btn zg-btn--subtle"
              onClick={loadCatalog}
            >
              Discover products to sell
            </button>
          </div>
        </div>
      ) : (
        /* Populated Products Table */
        <div className="zg-table-card">
          <div className="zg-table-toolbar">
            <div className="zg-tab-row">
              {(["All", "Active", "Draft"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`zg-tab-pill${tab === item ? " is-active" : ""}`}
                  onClick={() => setTab(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="zg-filter-input"
              aria-label="Search products"
            />
          </div>

          <div className="zg-table-scroll">
            <table className="zg-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Status</th>
                  <th>Inventory</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => {
                  const editHref = `/admin/products/edit?sku=${encodeURIComponent(
                    product.sku || product.slug
                  )}`;
                  return (
                  <tr key={`${product.sku || product.slug}-${product.name}`}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <img
                          src={product.image}
                          alt={product.name}
                          style={{
                            width: "38px",
                            height: "44px",
                            objectFit: "cover",
                            borderRadius: "8px",
                            background: "#f2f2f2",
                          }}
                        />
                        <div>
                          <Link
                            href={editHref}
                            style={{ fontWeight: 500, color: "#101010", textDecoration: "none" }}
                          >
                            {product.name}
                          </Link>
                          <div style={{ fontSize: "11.5px", color: "#616161" }}>
                            {product.size}
                            {product.sku ? ` · ${product.sku}` : ""}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => toggleStatus(product.slug)}
                        className={`zg-badge ${
                          product.status === "Active"
                            ? "zg-badge--success"
                            : "zg-badge--neutral"
                        }`}
                        style={{ border: 0, cursor: "pointer" }}
                        title="Click to toggle status"
                      >
                        {product.status}
                      </button>
                    </td>
                    <td>{product.inventory} in stock</td>
                    <td style={{ color: "#616161" }}>{product.category}</td>
                    <td style={{ fontWeight: 500 }}>AED {product.priceAed}</td>
                    <td>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                        <Link
                          href={editHref}
                          className="zg-btn zg-btn--primary"
                          style={{ height: "26px", fontSize: "12px" }}
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/product/${product.slug}`}
                          prefetch={false}
                          className="zg-btn zg-btn--secondary"
                          style={{ height: "26px", fontSize: "12px" }}
                        >
                          Preview
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(product)}
                          className="zg-btn zg-btn--secondary"
                          style={{ height: "26px", fontSize: "12px", color: "#b91c1c" }}
                          aria-label={`Delete ${product.name}`}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );})}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <DeleteConfirmModal
        open={Boolean(pendingDelete)}
        itemName={pendingDelete?.name || "this product"}
        isDeleting={isDeleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDeleteProduct}
      />
    </div>
  );
}
