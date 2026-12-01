"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";

interface SiteHeaderProps {
  mode?: "fixed" | "sticky";
}

export function SiteHeader({ mode = "sticky" }: SiteHeaderProps) {
  const { itemCount, isOpen, openCart } = useCart();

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
    </header>
  );
}
