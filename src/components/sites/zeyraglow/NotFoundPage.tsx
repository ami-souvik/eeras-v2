"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { InnerFooter } from "./SiteFooter";
import "./not-found.css";

const FEATURED_404_PRODUCTS = [
  {
    href: "/product/glow-nila-body-scrub",
    label: "View Glow Nila Body Scrub",
    image: "/sites/zeyraglow/media/Rectangle-1739338298.png",
  },
  {
    href: "/product/glow-nila-body-cream",
    label: "View Glow Nila Body Cream",
    image: "/sites/zeyraglow/media/Rectangle-1739338299.png",
  },
  {
    href: "/product/glow-nila-powder",
    label: "View Glow Nila Powder",
    image: "/sites/zeyraglow/media/Rectangle-1739338300-1.png",
  },
  {
    href: "/product/signature-bag",
    label: "View Signature Bag",
    image: "/sites/zeyraglow/media/Rectangle-1739338301.png",
  },
];

function FourPointStar({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M32 2C33.6 22.8 41.2 30.4 62 32C41.2 33.6 33.6 41.2 32 62C30.4 41.2 22.8 33.6 2 32C22.8 30.4 30.4 22.8 32 2Z" />
    </svg>
  );
}

export function NotFoundPage() {
  const logoRef = useRef<HTMLAnchorElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const logo = logoRef.current;
    const image = imgRef.current;
    if (!logo || !image) return;

    const footerLogo = document.querySelector<HTMLElement>(
      "footer .zg-shop-footer-logo"
    );
    const footer = footerLogo?.closest("footer") || null;

    let rafId = 0;

    function updateLogo() {
      rafId = 0;
      if (!logo || !image) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const baseW = image.offsetWidth || (vw <= 1019 ? 62 : 106);
      const baseH = image.offsetHeight || (vw <= 1019 ? 38 : 66);
      const startX = vw <= 1019 ? 18 : 32;
      const startY = vh - (vw <= 1019 ? 24 : 36) - baseH;

      let x = startX;
      let y = startY;
      let scale = 1;

      if (footer && footerLogo) {
        const footerRect = footer.getBoundingClientRect();
        const targetRect = footerLogo.getBoundingClientRect();
        if (footerRect.top < vh) {
          const progress = Math.max(
            0,
            Math.min(1, (vh - footerRect.top) / (vh * 0.65))
          );
          const targetW = targetRect.width > 0 ? targetRect.width : baseW;
          const targetScale = targetW / baseW;
          x = startX + (targetRect.left - startX) * progress;
          y = startY + (targetRect.top - startY) * progress;
          scale = 1 + (targetScale - 1) * progress;
        }
      }

      logo.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    }

    function schedule() {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateLogo);
    }

    updateLogo();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div className="zg-404-wrapper">
      <section className="zg-404-page" aria-labelledby="zg-404-title">
        <div className="zg-404-stars" aria-hidden="true">
          <img
            src="/sites/zeyraglow/media/front.png"
            alt=""
            className="zg-404-star-deco"
            style={{ bottom: "7%", left: "26%", width: "18px" }}
          />
          <img
            src="/sites/zeyraglow/media/front.png"
            alt=""
            className="zg-404-star-deco"
            style={{ top: "54%", right: "18%", width: "22px", animationDelay: "1.5s" }}
          />
        </div>

        <main className="zg-404-content">
          <div className="zg-404-top-row">
            <h1 id="zg-404-title" className="zg-404-code" aria-label="404">
              <span>4</span>
              <FourPointStar className="zg-404-code-star" />
              <span>4</span>
            </h1>

            <p className="zg-404-message">
              We couldn&apos;t find this page,
              <br />
              but we found something better
            </p>
          </div>

          <hr className="zg-404-divider" />

          <div className="zg-404-products">
            {FEATURED_404_PRODUCTS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="zg-404-product"
                aria-label={item.label}
              >
                <img src={item.image} alt={item.label} />
              </Link>
            ))}
          </div>

          <Link href="/shop" className="zg-404-cta">
            <FourPointStar className="zg-404-cta-star" />
            <span>Shop our products</span>
          </Link>
        </main>

        <Link
          ref={logoRef}
          href="/"
          className="zg-404-dock-logo"
          aria-label="Go to the Zeyra Glow homepage"
        >
          <img
            ref={imgRef}
            src="/sites/zeyraglow/media/site-logo-black.svg"
            alt="Zeyra Glow"
          />
        </Link>
      </section>

      <InnerFooter hideLogoSlot />
    </div>
  );
}
