"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect } from "react";
import {
  AdminShell as PolarisAdminShell,
  AnalyticsIcon,
  ContentIcon,
  CustomersIcon,
  DiscountsIcon,
  GrowthIcon,
  HomeIcon,
  MarketsIcon,
  OrdersIcon,
  ProductsIcon,
  SettingsIcon,
  ShopifyBagIcon,
  StoreIcon,
  type AdminCommandLink,
  type AdminNavItem,
} from "@polaris-frame/ui";
import "@polaris-frame/ui/styles.css";
import { signOut } from "@/lib/auth-client";

const PRIMARY_NAV: AdminNavItem[] = [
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
  { label: "Customers", href: "/admin/customers", icon: <CustomersIcon /> },
  { label: "Growth", href: "/admin/growth", icon: <GrowthIcon /> },
  { label: "Discounts", href: "/admin/discounts", icon: <DiscountsIcon /> },
  { label: "Content", href: "/admin/content", icon: <ContentIcon /> },
  { label: "Markets", href: "/admin/markets", icon: <MarketsIcon /> },
  { label: "Analytics", href: "/admin/analytics", icon: <AnalyticsIcon /> },
];

const COMMAND_LINKS: AdminCommandLink[] = [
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

  const isLogin = pathname === "/admin/login";
  const needsAuthRedirect =
    !isLogin && authEnabled && (!initialUser || initialUser.role !== "admin");

  useEffect(() => {
    if (needsAuthRedirect) {
      router.replace("/admin/login");
    }
  }, [needsAuthRedirect, router]);

  if (isLogin) {
    return <>{children}</>;
  }

  if (needsAuthRedirect) {
    return (
      <div
        className="zg-admin-frame"
        style={{ alignItems: "center", justifyContent: "center", color: "#fff" }}
      >
        Redirecting to Admin Login...
      </div>
    );
  }

  function handleSidekickAsk(prompt: string): string {
    const q = prompt.trim().toLowerCase();
    if (q.includes("order") || q.includes("unfulfilled")) {
      return "Eeras currently has 2 unfulfilled UAE orders (#1014 for Amira Al Maktoum in Dubai — AED 248, and #1011 for Sara Al Suwaidi — AED 136).";
    }
    if (q.includes("product") || q.includes("top") || q.includes("sell")) {
      return "Glow Nila Body Cream (200ml, AED 129) leads store revenue at AED 5,418 across 42 units, followed by Glow Nila Body Scrub at AED 4,284.";
    }
    if (q.includes("discount") || q.includes("promo")) {
      return "Active promotions: GLOW15 (15% off first Moroccan Nila ritual, 28 uses) and FREESHIP199 (Free UAE delivery over AED 199, 64 uses).";
    }
    return "Store summary for Eeras: 4 active products, AED 12,658 gross sales over the last 30 days, and primary market UAE (AED).";
  }

  return (
    <PolarisAdminShell
      currentPath={pathname}
      onNavigate={(href) => router.push(href)}
      renderLink={({ href, children: linkChildren, ...rest }) => (
        <Link href={href} {...rest}>
          {linkChildren}
        </Link>
      )}
      brand={{
        name: "Eeras",
        badgeText: "EER",
        href: "/admin",
        icon: <ShopifyBagIcon size={20} />,
      }}
      navItems={PRIMARY_NAV}
      salesChannels={[
        {
          label: "Online Store",
          href: "/admin/online-store",
          previewHref: "/",
          previewLabel: "View Eeras storefront",
          icon: <StoreIcon />,
        },
      ]}
      settingsItem={{
        label: "Settings",
        href: "/admin/settings",
        icon: <SettingsIcon />,
      }}
      commandLinks={COMMAND_LINKS}
      mobileDockItems={[
        { label: "Home", href: "/admin", icon: <HomeIcon size={18} /> },
        { label: "Orders", href: "/admin/orders", icon: <OrdersIcon size={18} /> },
        { label: "Products", href: "/admin/products", icon: <ProductsIcon size={18} /> },
      ]}
      statusBox={{
        text: initialUser?.email || "UAE Storefront Active",
        primaryActionLabel: "Open Storefront",
        primaryActionHref: "/",
        footerSlot: initialUser ? (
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
        ),
      }}
      assistant={{
        enabled: true,
        label: "Work with Sidekick",
        title: "Sidekick for Eeras",
        placeholder: "Ask about orders, top products, or discounts...",
        onAsk: handleSidekickAsk,
      }}
      searchPlaceholder="Search admin sections, products, orders..."
    >
      {children}
    </PolarisAdminShell>
  );
}
