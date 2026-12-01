"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { useCart } from "./CartProvider";

interface SiteHeaderProps {
  mode?: "fixed" | "sticky";
}

export function SiteHeader({ mode = "sticky" }: SiteHeaderProps) {
  const { itemCount, isOpen, openCart } = useCart();
  const { data: session } = useSession();

  return (
    <header
      className={`zg-site-header ${
        mode === "fixed" ? "zg-site-header--fixed" : "zg-site-header--sticky"
      }`}
    >
      <div className="zg-site-header__inner">
        <nav aria-label="Menu" className="zg-site-header__nav">
          <ul className="zg-site-header__menu">
            <li>
              <Link href="/our-story" className="zg-site-header__link">
                Our story
              </Link>
            </li>
            <li>
              <Link href="/shop" className="zg-site-header__link">
                Shop
              </Link>
            </li>
          </ul>
        </nav>

        <div style={{ display: "inline-flex", alignItems: "center", gap: "18px" }}>
          <Link
            href={session?.user ? "/account" : "/login"}
            className="zg-site-header__link"
          >
            {session?.user ? "Account" : "Sign in"}
          </Link>
          <button
            type="button"
            className="zg-cart-link"
            data-zeyra-cart-trigger="true"
            aria-controls="zeyra-cart-drawer"
            aria-expanded={isOpen}
            onClick={openCart}
          >
            Cart ({itemCount})
          </button>
        </div>
      </div>
    </header>
  );
}
