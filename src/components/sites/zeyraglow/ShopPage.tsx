"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { PRODUCTS, ProductData } from "@/data/zeyraglow/products";
import { SiteHeader } from "./SiteHeader";
import { InnerFooter } from "./SiteFooter";
import "./shop.css";

function ShopProductCard({
  product,
  priority = false,
}: {
  product: ProductData;
  priority?: boolean;
}) {
  const displayPrice =
    product.variants && product.variants.length > 0
      ? Math.min(...product.variants.map((v) => v.price))
      : product.price;
  const swatchValues = (product.options ?? [])
    .flatMap((o) => o.values)
    .filter((v) => Boolean(v.colorHex));
  const variantCount = product.variants?.length ?? 0;

  return (
    <Link
      href={`/product/${product.slug}`}
      className="zg-shop-card"
    >
      <div className="zg-shop-card-media">
        <img
          src={product.primaryImage}
          alt={product.name}
          className="zg-shop-card-img-primary"
          decoding="async"
          loading={priority ? "eager" : "lazy"}
        />
        <img
          src={product.hoverImage}
          alt={product.name}
          className="zg-shop-card-img-hover"
          decoding="async"
          loading="lazy"
        />
      </div>
      <div className="zg-shop-card-meta">
        <div className="zg-shop-card-copy">
          <h3 className="zg-body zg-shop-card-title">{product.name}</h3>
          <p className="zg-body zg-shop-card-desc">{product.shopSubtitle}</p>
          {swatchValues.length > 0 ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "5px",
                marginTop: "6px",
              }}
              aria-label={`${swatchValues.length} color options`}
            >
              {swatchValues.slice(0, 5).map((sw) => (
                <span
                  key={sw.label}
                  title={sw.label}
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "999px",
                    backgroundColor: sw.colorHex,
                    border: "1px solid rgba(0,0,0,0.22)",
                    display: "inline-block",
                  }}
                />
              ))}
              {swatchValues.length > 5 ? (
                <span style={{ fontSize: "10px", color: "#6F6F6F" }}>
                  +{swatchValues.length - 5}
                </span>
              ) : null}
            </div>
          ) : variantCount > 0 ? (
            <span
              style={{
                display: "block",
                marginTop: "4px",
                fontSize: "10px",
                color: "#6F6F6F",
              }}
            >
              {variantCount} {variantCount === 1 ? "option" : "options"}
            </span>
          ) : null}
        </div>
        <h4 className="zg-body zg-shop-card-price">
          <span>
            <span>AED</span>&nbsp;{displayPrice}
          </span>
        </h4>
      </div>
    </Link>
  );
}

  export function ShopPage({ products = PRODUCTS }: { products?: ProductData[] }) {
    const logoRef = useRef<HTMLAnchorElement | null>(null);
    const imgRef = useRef<HTMLImageElement | null>(null);

  const dailyProducts = products.filter(
      (p) => p.slug === "glow-nila-body-cream" || p.slug === "glow-nila-body-scrub"
    );
  const collectionProducts = products.filter(
        (p) => p.slug !== "glow-nila-body-cream" && p.slug !== "glow-nila-body-scrub"
      );

    useEffect(() => {
      const logo = logoRef.current;
      const image = imgRef.current;
      if (!logo || !image) return;

      const footerLogo = document.querySelector<HTMLElement>(
        ".zg-footer-logo-target, footer .zg-shop-footer-logo"
      );
      const footer = footerLogo
        ? footerLogo.closest("footer") || footerLogo.parentElement
        : null;

      let ticking = false;
      let resizeTimer: number | undefined;
      let cachedLogoWidth = 0;
      let cachedLogoHeight = 0;

      function clamp01(v: number) {
        return Math.max(0, Math.min(1, v));
      }

      function readCSSPixelVariable(name: string, fallback: number): number {
        const styles = getComputedStyle(document.documentElement);
        const value = styles.getPropertyValue(name).trim();
        if (value && !value.includes("clamp") && !value.includes("calc")) {
          const parsed = parseFloat(value);
          if (Number.isFinite(parsed)) return parsed;
        }
        const tester = document.createElement("div");
        tester.style.position = "absolute";
        tester.style.visibility = "hidden";
        tester.style.pointerEvents = "none";
        tester.style.width = `var(${name})`;
        document.body.appendChild(tester);
        const calculated = parseFloat(getComputedStyle(tester).width);
        tester.remove();
        return Number.isFinite(calculated) ? calculated : fallback;
      }

      function getContentLeft(): number {
        const viewportWidth = window.innerWidth;
        if (viewportWidth <= 1019) {
          return readCSSPixelVariable("--zg-pad-tablet-to-mob", 20);
        }
        const maxWidth = readCSSPixelVariable("--zg-site-max-w", 1680);
        const padding = readCSSPixelVariable("--zg-pad-wide-and-desktop", 20);
        return viewportWidth > maxWidth
          ? (viewportWidth - maxWidth) / 2 + padding
          : padding;
      }

      function cacheLogoDimensions() {
        if (!logo || !image) return;
        const previousTransform = logo.style.transform;
        logo.style.transform = "none";
        const rect = image.getBoundingClientRect();
        cachedLogoWidth = image.offsetWidth || rect.width || 106;
        cachedLogoHeight = image.offsetHeight || rect.height || 70;
        logo.style.transform = previousTransform;
      }

      function updateLogo() {
        ticking = false;
        if (!logo || !image) return;

        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const baseWidth =
          cachedLogoWidth || image.getBoundingClientRect().width || 106;
        const baseHeight =
          cachedLogoHeight || image.getBoundingClientRect().height || 70;
        const startX = getContentLeft();
        const bottomGap = viewportWidth <= 640 ? 24 : 40;
        const startY = viewportHeight - bottomGap - baseHeight;

        let x = startX;
        let y = startY;
        let scale = 1;

        if (footerLogo && footer) {
          const footerRect = footer.getBoundingClientRect();
          const targetRect = footerLogo.getBoundingClientRect();
          let progress = 0;

          if (footerRect.top < viewportHeight) {
            progress = clamp01(
              (viewportHeight - footerRect.top) / (viewportHeight * 0.65)
            );
          }

          const targetX = targetRect.left;
          const targetY = targetRect.top;
          const fallbackWidth =
            viewportWidth <= 640 ? 62 : viewportWidth <= 1019 ? 92 : 106;
          const targetWidth =
            targetRect.width > 0 ? targetRect.width : fallbackWidth;
          const targetScale = targetWidth / baseWidth;

          x = startX + (targetX - startX) * progress;
          y = startY + (targetY - startY) * progress;
          scale = 1 + (targetScale - 1) * progress;
        }

        logo.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;

        const logoCenterY = y + (baseHeight * scale) / 2;
        let activeColor = "black";
        document
          .querySelectorAll<HTMLElement>("[data-logo-color]")
          .forEach((section) => {
            const rect = section.getBoundingClientRect();
            if (logoCenterY >= rect.top && logoCenterY <= rect.bottom) {
              activeColor = section.getAttribute("data-logo-color") || "black";
            }
          });

        logo.classList.toggle("logo--white", activeColor === "white");
        logo.classList.toggle("logo--grey", activeColor === "grey");
      }

      function handleScroll() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(updateLogo);
      }

      function handleResize() {
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          cacheLogoDimensions();
          updateLogo();
        }, 160);
      }

      window.addEventListener("scroll", handleScroll, { passive: true });
      window.addEventListener("resize", handleResize, { passive: true });
      if (!image.complete) {
        image.addEventListener(
          "load",
          () => {
            cacheLogoDimensions();
            updateLogo();
          },
          { once: true }
        );
      }

      cacheLogoDimensions();
      updateLogo();

      return () => {
        window.removeEventListener("scroll", handleScroll);
        window.removeEventListener("resize", handleResize);
        if (resizeTimer) window.clearTimeout(resizeTimer);
      };
    }, []);

    return (
      <div className="zg-shop-page">
        <SiteHeader mode="sticky" />

        <main id="content" className="site-main">
          {/* Built for everyday use header */}
          <section className="zg-outer-section zg-shop-top-wrap">
            <div className="zg-inner-section zg-shop-section-header">
              <h2 className="zg-body zg-shop-kicker">
                Built for&nbsp;everyday use
              </h2>
              <hr className="zg-long-dash-divider" />
            </div>
          </section>

          {/* Daily essentials loop grid */}
          <section className="zg-outer-section zg-shop-grid-wrap--top">
            <div className="zg-inner-section zg-shop-grid-inner">
              <div className="zg-shop-loop-grid" role="list">
                {dailyProducts.map((product) => (
                  <div key={product.slug} role="listitem">
                    <ShopProductCard product={product} priority />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Moroccan Nila story feature band */}
          <section
            className="zg-outer-section zg-shop-story-band"
            data-logo-color="black"
          >
            <div className="zg-inner-section zg-shop-story-inner">
              <div className="zg-shop-story-left">
                <img
                  src="/sites/zeyraglow/media/ChatGPT-Image-Jun-27-2026-at-06_00_20-PM-2.png"
                  alt="Moroccan Blue Nila mineral stone"
                  width={307}
                  height={354}
                  className="zg-shop-story-img-desktop"
                  decoding="async"
                />
                <h2 className="zg-heading-b zg-shop-story-heading">
                  A blue Moroccan <br />
                  beauty secret
                </h2>
                <img
                  src="/sites/zeyraglow/media/ChatGPT-Image-Jun-27-2026-at-06_00_20-PM-2-1.png"
                  alt="Moroccan Blue Nila mineral stone"
                  width={342}
                  height={200}
                  className="zg-shop-story-img-mobile"
                  decoding="async"
                  loading="lazy"
                />
              </div>

              <div className="zg-shop-story-right">
                <img
                  src="/sites/zeyraglow/media/ChatGPT-Image-Jun-27-2026-at-06_00_20-PM-3.png"
                  alt="Blue Nila indigo pigment texture"
                  width={635}
                  height={354}
                  className="zg-shop-story-img-desktop"
                  decoding="async"
                  loading="lazy"
                />
                <p className="zg-body zg-shop-story-text">
                  Passed through generations, now admired <br />
                  worldwide. Nila is a symbol of softness, <br />
                  tradition, and timeless beauty.
                </p>
                <img
                  src="/sites/zeyraglow/media/ChatGPT-Image-Jun-27-2026-at-06_00_20-PM-3-1.png"
                  alt="Blue Nila indigo pigment texture"
                  width={342}
                  height={200}
                  className="zg-shop-story-img-mobile"
                  decoding="async"
                  loading="lazy"
                />
              </div>
            </div>
          </section>

          {/* Discover the Collection header */}
          <section className="zg-outer-section zg-shop-bottom-wrap">
            <div className="zg-inner-section zg-shop-section-header">
              <h2 className="zg-body zg-shop-kicker zg-shop-kicker--right">
                Discover the Collection
              </h2>
              <hr className="zg-long-dash-divider" />
            </div>
          </section>

          {/* Collection loop grid */}
          <section className="zg-outer-section zg-shop-grid-wrap--bottom">
            <div className="zg-inner-section zg-shop-grid-inner zg-shop-grid-inner--end">
              <div className="zg-shop-loop-grid" role="list">
                {collectionProducts.map((product) => (
                  <div key={product.slug} role="listitem">
                    <ShopProductCard product={product} />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Floating scroll logo that docks into footer */}
          <Link
            ref={logoRef}
            href="/"
            className="zg-scroll-logo"
            aria-label="Eeras Home"
          >
            <img
              ref={imgRef}
              src="/sites/eeras/media/site-logo-black.svg"
              alt="Eeras"
            />
          </Link>
        </main>

        <InnerFooter hideLogoSlot />
      </div>
    );
  }
