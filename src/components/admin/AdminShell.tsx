"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { signOut } from "@/lib/auth-client";
import {
  AnalyticsIcon,
  BellIcon,
  ContentIcon,
  CustomersIcon,
  DiscountsIcon,
  GrowthIcon,
  HomeIcon,
  MarketsIcon,
  OrdersIcon,
  ProductsIcon,
  SearchIcon,
  SettingsIcon,
  ShopifyBagIcon,
  SidekickBadgeIcon,
  StoreIcon,
} from "./AdminIcons";
import "./admin.css";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  subItems?: { label: string; href: string }[];
}

const PRIMARY_NAV: NavItem[] = [
  { label: "Home", href: "/admin", icon: <HomeIcon /> },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: <OrdersIcon />,
    subItems: [{ label: "Drafts", href: "/admin/orders?view=drafts" }],
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: <ProductsIcon />,
    subItems: [
      { label: "Collections", href: "/admin/products/collections" },
      { label: "Inventory", href: "/admin/products?view=inventory" },
    ],
  },
  {
    label: "Customers",
    href: "/admin/customers",
    icon: <CustomersIcon />,
  },
  { label: "Growth", href: "/admin/growth", icon: <GrowthIcon /> },
  { label: "Discounts", href: "/admin/discounts", icon: <DiscountsIcon /> },
  { label: "Content", href: "/admin/content", icon: <ContentIcon /> },
  { label: "Markets", href: "/admin/markets", icon: <MarketsIcon /> },
  { label: "Analytics", href: "/admin/analytics", icon: <AnalyticsIcon /> },
];

const COMMAND_LINKS = [
  { label: "Home Dashboard", href: "/admin", section: "Navigation" },
  { label: "Orders", href: "/admin/orders", section: "Navigation" },
  { label: "Products Catalog (4 SKUs)", href: "/admin/products", section: "Navigation" },
  { label: "Collections", href: "/admin/products/collections", section: "Navigation" },
  { label: "Customers", href: "/admin/customers", section: "Navigation" },
  { label: "Growth & Attribution", href: "/admin/growth", section: "Navigation" },
  { label: "Discounts", href: "/admin/discounts", section: "Navigation" },
  { label: "Content & Policies", href: "/admin/content", section: "Navigation" },
  { label: "Markets (UAE & GCC)", href: "/admin/markets", section: "Navigation" },
  { label: "Analytics & Sales", href: "/admin/analytics", section: "Navigation" },
  { label: "Online Store Theme", href: "/admin/online-store", section: "Sales channels" },
  { label: "Store Settings", href: "/admin/settings", section: "Settings" },
  { label: "View Live Storefront (/)", href: "/", section: "Storefront" },
];

interface AdminShellProps {
  children: React.ReactNode;
  authEnabled?: boolean;
  initialUser?: { name?: string; email?: string; role?: string } | null;
}

export function AdminShell({
  children,
  authEnabled = false,
  initialUser = null,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidekickOpen, setSidekickOpen] = useState(false);
  const [sidekickPrompt, setSidekickPrompt] = useState("");
  const [sidekickReply, setSidekickReply] = useState<string | null>(null);

  const isLogin = pathname === "/admin/login";
  const isHome = pathname === "/admin";
  const needsAuthRedirect =
    !isLogin && authEnabled && (!initialUser || initialUser.role !== "admin");

  useEffect(() => {
    if (needsAuthRedirect) {
      router.replace("/admin/login");
    }
  }, [needsAuthRedirect, router]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setCollapsed((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileMenuOpen(false);
        setSidekickOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredCommands = COMMAND_LINKS.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  function handleSidekickSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = sidekickPrompt.trim().toLowerCase();
    if (!q) return;
    if (q.includes("order") || q.includes("unfulfilled")) {
      setSidekickReply(
        "Eeras currently has 2 unfulfilled UAE orders (#1014 for Amira Al Maktoum in Dubai — AED 248, and #1011 for Sara Al Suwaidi — AED 136)."
      );
    } else if (q.includes("product") || q.includes("top") || q.includes("sell")) {
      setSidekickReply(
        "Glow Nila Body Cream (200ml, AED 129) leads store revenue at AED 5,418 across 42 units, followed by Glow Nila Body Scrub at AED 4,284."
      );
    } else if (q.includes("discount") || q.includes("promo")) {
      setSidekickReply(
        "Active promotions: GLOW15 (15% off first Moroccan Nila ritual, 28 uses) and FREESHIP199 (Free UAE delivery over AED 199, 64 uses)."
      );
    } else {
      setSidekickReply(
        `Store summary for Eeras: 4 active Moroccan Nila products, AED 12,658 gross sales over the last 30 days, and primary market UAE (AED).`
      );
    }
  }

  if (isLogin) {
    return <>{children}</>;
  }

  if (needsAuthRedirect) {
    return (
      <div className="zg-admin-frame" style={{ alignItems: "center", justifyContent: "center", color: "#fff" }}>
        Redirecting to Admin Login...
      </div>
    );
  }

  return (
    <div className="zg-admin-frame">
      {/* Desktop Dark Navigation Sidebar */}
      <aside
        className={`zg-admin-sidebar${collapsed ? " is-collapsed" : ""}`}
        aria-label="Admin navigation"
      >
        <div className="zg-admin-sidebar-top">
          <Link href="/admin" className="zg-admin-brand" title="Eeras Admin">
            <ShopifyBagIcon size={20} />
            {!collapsed ? <span>Eeras</span> : null}
          </Link>

          <button
            type="button"
            className="zg-admin-collapse-btn"
            aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            title="Toggle navigation (Cmd+B)"
            onClick={() => setCollapsed((prev) => !prev)}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2" y="2.5" width="12" height="11" rx="2" />
              <path d="M6 2.5V13.5" />
            </svg>
          </button>
        </div>

        {!collapsed ? (
          <button
            type="button"
            className="zg-admin-search-pill"
            onClick={() => setSearchOpen(true)}
          >
            <span className="zg-admin-search-pill-left">
              <SearchIcon size={14} />
              <span>Search</span>
            </span>
            <span className="zg-admin-kbd">⌘K</span>
          </button>
        ) : (
          <button
            type="button"
            className="zg-admin-collapse-btn"
            style={{ width: "100%", marginBottom: "10px" }}
            aria-label="Search admin"
            onClick={() => setSearchOpen(true)}
          >
            <SearchIcon size={15} />
          </button>
        )}

        <nav className="zg-admin-nav-list">
          {PRIMARY_NAV.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <div key={item.href}>
                <Link
                  href={item.href}
                  className={`zg-admin-nav-link${active ? " is-active" : ""}`}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="zg-admin-nav-link-left">
                    {item.icon}
                    {!collapsed ? <span>{item.label}</span> : null}
                  </span>
                </Link>
                {active && item.subItems && !collapsed ? (
                  <div className="zg-admin-nav-sublist">
                    {item.subItems.map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        className="zg-admin-nav-sublink"
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}

          {!collapsed ? (
            <div className="zg-admin-nav-section-label">Sales channels</div>
          ) : null}

          <div className="zg-admin-nav-link-group" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <Link
              href="/admin/online-store"
              className={`zg-admin-nav-link${
                pathname.startsWith("/admin/online-store") ? " is-active" : ""
              }`}
              style={{ flex: 1 }}
              title={collapsed ? "Online Store" : undefined}
            >
              <span className="zg-admin-nav-link-left">
                <StoreIcon />
                {!collapsed ? <span>Online Store</span> : null}
              </span>
            </Link>
            {!collapsed ? (
              <Link
                href="/"
                target="_blank"
                rel="noreferrer"
                className="zg-admin-collapse-btn"
                title="View Eeras storefront"
                aria-label="View Eeras storefront"
              >
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M2.5 10C4.5 6.5 7 5 10 5C13 5 15.5 6.5 17.5 10C15.5 13.5 13 15 10 15C7 15 4.5 13.5 2.5 10Z" />
                  <circle cx="10" cy="10" r="2.2" />
                </svg>
              </Link>
            ) : null}
          </div>
        </nav>

        <div className="zg-admin-sidebar-footer">
          <Link
            href="/admin/settings"
            className={`zg-admin-nav-link${
              pathname.startsWith("/admin/settings") ? " is-active" : ""
            }`}
            title={collapsed ? "Settings" : undefined}
          >
            <span className="zg-admin-nav-link-left">
              <SettingsIcon />
              {!collapsed ? <span>Settings</span> : null}
            </span>
          </Link>

          {!collapsed ? (
            <>
              <div className="zg-admin-store-row">
                <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "12.5px", fontWeight: 500 }}>
                  <span className="zg-admin-store-badge">EER</span>
                  <span>Eeras</span>
                </span>
                <BellIcon size={15} />
              </div>

              <div className="zg-admin-trial-box">
                <p className="zg-admin-trial-text">
                  {initialUser?.email || "UAE Storefront Active"}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <Link href="/" className="zg-admin-trial-btn">
                    Open Storefront
                  </Link>
                  {initialUser ? (
                    <button
                      type="button"
                      onClick={async () => {
                        await signOut();
                        router.push("/admin/login");
                        router.refresh();
                      }}
                      style={{
                        appearance: "none",
                        background: "transparent",
                        border: "1px solid rgba(255,255,255,0.2)",
                        borderRadius: "9999px",
                        color: "#e3e3e3",
                        fontSize: "12px",
                        padding: "5px 10px",
                        cursor: "pointer",
                      }}
                    >
                      Sign out
                    </button>
                  ) : (
                    <Link
                      href="/admin/login"
                      style={{
                        textAlign: "center",
                        color: "#c5c5c5",
                        fontSize: "11.5px",
                        textDecoration: "none",
                      }}
                    >
                      Admin login
                    </Link>
                  )}
                </div>
              </div>
            </>
          ) : null}
        </div>
      </aside>

      {/* Main White Floating Canvas */}
      <main className="zg-admin-main">
        {/* Mobile Header */}
        <div className="zg-mobile-header">
          <Link
            href="/admin"
            style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "#101010", textDecoration: "none", fontWeight: 600 }}
          >
            <span className="zg-admin-store-badge">EER</span>
            <span>Eeras</span>
          </Link>
          <Link
            href="/"
            className="zg-btn zg-btn--secondary"
            style={{ height: "28px" }}
          >
            Storefront
          </Link>
        </div>

        <div className="zg-admin-canvas-scroll">{children}</div>
      </main>

      {/* Floating Sidekick Bar on secondary desktop views */}
      {!isHome ? (
        <button
          type="button"
          className="zg-floating-sidekick"
          onClick={() => setSidekickOpen(true)}
          style={{ border: 0, cursor: "pointer", textAlign: "left" }}
        >
          <SidekickBadgeIcon size={20} />
          <span style={{ color: "#707070", fontSize: "13px", flex: 1 }}>
            Work with Sidekick
          </span>
          <span style={{ color: "#8a8a8a", fontSize: "12px" }}>Ask AI</span>
        </button>
      ) : null}

      {/* Mobile Floating Bottom Dock */}
      <div className="zg-mobile-dock" aria-label="Quick links">
        <button
          type="button"
          className="zg-mobile-dock-circle"
          aria-label="Search"
          onClick={() => setSearchOpen(true)}
        >
          <SearchIcon size={17} />
        </button>

        <nav className="zg-mobile-dock-pill">
          <Link
            href="/admin"
            className={`zg-mobile-dock-item${pathname === "/admin" ? " is-active" : ""}`}
            aria-label="Home"
          >
            <HomeIcon size={18} />
          </Link>
          <Link
            href="/admin/orders"
            className={`zg-mobile-dock-item${pathname.startsWith("/admin/orders") ? " is-active" : ""}`}
            aria-label="Orders"
          >
            <OrdersIcon size={18} />
          </Link>
          <Link
            href="/admin/products"
            className={`zg-mobile-dock-item${pathname.startsWith("/admin/products") ? " is-active" : ""}`}
            aria-label="Products"
          >
            <ProductsIcon size={18} />
          </Link>
          <button
            type="button"
            className="zg-mobile-dock-item"
            aria-label="Menu"
            onClick={() => setMobileMenuOpen(true)}
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <path d="M3.5 5.5H16.5M3.5 10H16.5M3.5 14.5H16.5" />
            </svg>
          </button>
        </nav>

        <button
          type="button"
          className="zg-mobile-dock-circle"
          aria-label="Sidekick"
          onClick={() => setSidekickOpen(true)}
        >
          <SidekickBadgeIcon size={20} />
        </button>
      </div>

      {/* Command Palette Search Modal (Cmd+K) */}
      {searchOpen ? (
        <div
          className="zg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Search admin"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="zg-modal-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px 16px", borderBottom: "1px solid rgba(0,0,0,0.08)" }}>
              <SearchIcon size={16} />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search admin sections, products, orders..."
                style={{ flex: 1, border: 0, outline: "none", font: "inherit", fontSize: "14px" }}
              />
              <button
                type="button"
                className="zg-btn zg-btn--subtle"
                style={{ height: "24px", fontSize: "11px" }}
                onClick={() => setSearchOpen(false)}
              >
                Esc
              </button>
            </div>
            <div style={{ maxHeight: "340px", overflowY: "auto", padding: "8px" }}>
              {filteredCommands.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery("");
                    router.push(item.href);
                  }}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "9px 12px",
                    borderRadius: "10px",
                    border: 0,
                    background: "transparent",
                    cursor: "pointer",
                    font: "inherit",
                  }}
                >
                  <span style={{ fontWeight: 500, color: "#101010" }}>{item.label}</span>
                  <span style={{ fontSize: "11.5px", color: "#7a7a7a" }}>{item.section}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Mobile Full Navigation Drawer */}
      {mobileMenuOpen ? (
        <div
          className="zg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Admin menu"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="zg-modal-panel"
            style={{ padding: "14px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <strong style={{ fontSize: "14px" }}>Eeras Admin</strong>
              <button
                type="button"
                className="zg-btn zg-btn--subtle"
                onClick={() => setMobileMenuOpen(false)}
              >
                Close
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              {COMMAND_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    padding: "10px 12px",
                    borderRadius: "10px",
                    background: "#f6f6f6",
                    color: "#101010",
                    textDecoration: "none",
                    fontSize: "13px",
                    fontWeight: 500,
                  }}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Sidekick Assistant Modal */}
      {sidekickOpen ? (
        <div
          className="zg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Sidekick assistant"
          onClick={() => setSidekickOpen(false)}
        >
          <div
            className="zg-modal-panel"
            style={{ padding: "16px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: 600, fontSize: "14px" }}>
                <SidekickBadgeIcon size={20} />
                Sidekick for Eeras
              </span>
              <button
                type="button"
                className="zg-btn zg-btn--subtle"
                onClick={() => setSidekickOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleSidekickSubmit} style={{ display: "flex", gap: "8px" }}>
              <input
                autoFocus
                type="text"
                value={sidekickPrompt}
                onChange={(e) => setSidekickPrompt(e.target.value)}
                placeholder="Ask about orders, top products, or discounts..."
                className="zg-filter-input"
                style={{ flex: 1, height: "36px" }}
              />
              <button type="submit" className="zg-btn zg-btn--primary" style={{ height: "36px" }}>
                Ask
              </button>
            </form>
            {sidekickReply ? (
              <div style={{ marginTop: "12px", padding: "12px", borderRadius: "12px", background: "#f7f7f7", fontSize: "13px", lineHeight: "19px" }}>
                {sidekickReply}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
