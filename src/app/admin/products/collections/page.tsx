"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  buttonClasses,
  Checkbox,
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
    <PageLayout
      icon={<ProductsIcon size={18} />}
      title="Collections"
      actions={
        <Link
          href="/admin/products/collections/new"
          className={buttonClasses({ variant: "primary" })}
        >
          Add collection
        </Link>
      }
    >
      <TableCard>
        <TableToolbar>
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <TableTab active>All ⌄</TableTab>
            <div className="w-full max-w-[360px] flex-1">
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search and filter"
                aria-label="Search and filter collections"
                prefix={<SearchIcon size={14} />}
              />
            </div>
          </div>
        </TableToolbar>

        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-9">
                <Checkbox aria-label="Select all collections" />
              </TableHead>
              <TableHead className="w-[52px]" />
              <TableHead>Title</TableHead>
              <TableHead align="right">Products</TableHead>
              <TableHead>Conditions</TableHead>
              <TableHead align="right">Sales channels</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableEmpty colSpan={6} title="No matching collections" />
            ) : (
              filtered.map((col) => (
                <TableRow key={col.slug}>
                  <TableCell>
                    <Checkbox aria-label={`Select ${col.title}`} />
                  </TableCell>
                  <TableCell>
                    <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-black/8 bg-[#f4f4f5]">
                      {col.image ? (
                        <img
                          src={col.image}
                          alt={col.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-[13px] text-[#9e9e9e]">🖼</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/admin/products/collections/${encodeURIComponent(
                        col.slug
                      )}`}
                      className="font-medium text-[#101010] no-underline hover:underline"
                    >
                      {col.title}
                    </Link>
                  </TableCell>
                  <TableCell align="right" numeric>
                    {col.productSlugs?.length ?? 0}
                  </TableCell>
                  <TableCell muted>
                    {col.conditions && col.conditions.length > 0
                      ? col.conditions
                          .map((c) => `${c.field} ${c.operator} ${c.value}`)
                          .join(", ")
                      : ""}
                  </TableCell>
                  <TableCell align="right" numeric>
                    {col.salesChannels}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableCard>
    </PageLayout>
  );
}
