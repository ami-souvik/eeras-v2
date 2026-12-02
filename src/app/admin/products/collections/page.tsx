"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductsIcon, SearchIcon } from "@/components/admin/AdminIcons";
import { ADMIN_COLLECTIONS_STORAGE_KEY } from "@/components/admin/CollectionForm";
import {
  INITIAL_ADMIN_COLLECTIONS,
  type AdminCollection,
} from "@/data/admin/storeData";

export default function AdminCollectionsPage() {
  const [collections, setCollections] = useState<AdminCollection[]>(
    INITIAL_ADMIN_COLLECTIONS
  );
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/admin/collections");
        const data = await res.json();
        if (
          active &&
          data?.source === "supabase" &&
          Array.isArray(data.collections)
        ) {
          setCollections(data.collections);
          return;
        }
      } catch {
        // Fallback to localStorage
      }

      try {
        const raw = window.localStorage.getItem(ADMIN_COLLECTIONS_STORAGE_KEY);
        if (active && raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setCollections(parsed);
          }
        }
      } catch {
        // Ignore
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = collections.filter((c) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.slug.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="zg-admin-page-header">
        <div className="zg-admin-page-title-wrap">
          <ProductsIcon size={18} />
          <h1 className="zg-admin-page-title">Collections</h1>
        </div>

        <Link
          href="/admin/products/collections/new"
          className="zg-btn zg-btn--primary"
        >
          Add collection
        </Link>
      </div>

      <div className="zg-table-card">
        <div className="zg-table-toolbar">
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1 }}>
            <span className="zg-tab-pill is-active">All ⌄</span>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", flex: 1, maxWidth: "360px" }}>
              <SearchIcon size={14} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search and filter"
                style={{
                  border: 0,
                  outline: "none",
                  background: "transparent",
                  font: "inherit",
                  width: "100%",
                }}
                aria-label="Search and filter collections"
              />
            </div>
          </div>
        </div>

        <div className="zg-table-scroll">
          <table className="zg-table">
            <thead>
              <tr>
                <th style={{ width: "36px" }}>
                  <input type="checkbox" aria-label="Select all collections" />
                </th>
                <th style={{ width: "52px" }}></th>
                <th>Title</th>
                <th style={{ textAlign: "right" }}>Products</th>
                <th>Conditions</th>
                <th style={{ textAlign: "right" }}>Sales channels</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((col) => (
                <tr key={col.slug}>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Select ${col.title}`}
                    />
                  </td>
                  <td>
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "8px",
                        background: "#f4f4f5",
                        border: "1px solid rgba(0,0,0,0.06)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                      }}
                    >
                      {col.image ? (
                        <img
                          src={col.image}
                          alt={col.title}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <span style={{ color: "#9e9e9e", fontSize: "13px" }}>
                          🖼
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <Link
                      href={`/admin/products/collections/${encodeURIComponent(
                        col.slug
                      )}`}
                      style={{
                        fontWeight: 500,
                        color: "#101010",
                        textDecoration: "none",
                      }}
                    >
                      {col.title}
                    </Link>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    {col.productSlugs?.length ?? 0}
                  </td>
                  <td style={{ color: "#616161" }}>
                    {col.conditions && col.conditions.length > 0
                      ? col.conditions
                          .map((c) => `${c.field} ${c.operator} ${c.value}`)
                          .join(", ")
                      : ""}
                  </td>
                  <td style={{ textAlign: "right" }}>{col.salesChannels}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
