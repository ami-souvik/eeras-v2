"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { PRODUCTS, type ProductData } from "@/data/zeyraglow/products";
import { SiteHeader } from "./SiteHeader";
import "./home.css";

const SOCIAL_CARDS = [
  {
    handle: "@tsulangeyor",
    image: "/sites/zeyraglow/media/Instagram-post-6.png",
  },
  {
    handle: "@38fuel",
    image: "/sites/zeyraglow/media/Instagram-post-7.png",
  },
  {
    handle: "@ringailedemsyte",
    image: "/sites/zeyraglow/media/Instagram-post-8.png",
  },
];

const LOGO_LAYERS = [
  "fallback",
  "white",
  "solid-black",
  "grey",
  "brown",
  "black",
  "footer-black",
  "yellow",
] as const;

export function HomePage({ products = PRODUCTS }: { products?: ProductData[] }) {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const logoStack = page.querySelector<HTMLElement>("#logoStack");
    const marks = Array.from(page.querySelectorAll<HTMLElement>(".brand-mark"));
    const layers = Array.from(page.querySelectorAll<HTMLElement>(".logo-layer"));
    const sections = Array.from(page.querySelectorAll<HTMLElement>("[data-logo]"));
    const gradientZones = Array.from(
      page.querySelectorAll<HTMLElement>("[data-logo-gradient]")
    );
    const hero = page.querySelector<HTMLElement>(".hero");
    const productsInner = page.querySelector<HTMLElement>(".products-inner");
    const footer = page.querySelector<HTMLElement>(".footer");
    const floatingStars = Array.from(
      page.querySelectorAll<HTMLImageElement>(".floating-star")
    );
    const toneSections = Array.from(
      page.querySelectorAll<HTMLElement>("[data-header-tone]")
    );

    if (!logoStack || !hero || !footer) return;

    const clamp = (v: number, min: number, max: number) =>
      Math.max(min, Math.min(max, v));
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;

    function getCanvasBounds(vw: number) {
      if (productsInner) {
        const rect = productsInner.getBoundingClientRect();
        if (rect.width > 0) {
          return {
            left: rect.left,
            right: Math.max(0, vw - rect.right),
          };
        }
      }
      return {
        left: vw < 768 ? 18 : 20,
        right: vw < 768 ? 18 : 20,
      };
    }

    function getLogoColorName() {
      const vh = window.innerHeight;
      if (footer) {
        const footerRect = footer.getBoundingClientRect();
        if (footerRect.top < vh * 0.85) {
          return "#050505";
        }
      }

      const ingredient = page?.querySelector<HTMLElement>(".ingredient-img");
      if (ingredient) {
        const r = ingredient.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) {
          return "#9a9a9a";
        }
      }

      for (const zone of gradientZones) {
        const r = zone.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) {
          const t = clamp((vh * 0.7 - r.top) / r.height, 0, 1);
          if (t < 0.28) return "#9a9a9a";
          if (t < 0.62)
            return "linear-gradient(135deg,#fff7eb 0%,#b67a45 42%,#5b321d 100%)";
          return "linear-gradient(135deg,#70452c 0%,#291811 48%,#050505 100%)";
        }
      }

      return "#050505";
    }

    function logoTransform() {
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const brand = marks[0];
      const canvas = getCanvasBounds(vw);
      const brandHeight = brand ? brand.offsetHeight || 210 : 210;

      const isMobile = vw < 600;
      const isTablet = vw >= 600 && vw < 900;
      const isDesktop = vw >= 1020;

      const initialScale = isDesktop ? 1.24 : 1;
      const finalScale = isMobile ? 0.34 : isTablet ? 0.3 : 0.245;
      const startX = isMobile ? 10 : isTablet ? 18 : canvas.left;
      const bottomGap = vw <= 640 ? 24 : 40;
      const startY = vh - brandHeight * initialScale - bottomGap;
      const endX = isMobile ? 14 : isTablet ? 20 : canvas.left;
      const endY = vh - brandHeight * finalScale - bottomGap;

      const heroH = hero?.offsetHeight || vh;
      const progress = clamp(window.scrollY / (heroH * 0.82), 0, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      let x = mix(startX, endX, ease);
      let y = mix(startY, endY, ease);
      let sc = mix(initialScale, finalScale, ease);

      if (footer) {
        const footerRect = footer.getBoundingClientRect();
        if (footerRect.top < vh) {
          const footerEase = clamp((vh - footerRect.top) / (vh * 0.65), 0, 1);
          const brandWidth = brand ? brand.offsetWidth || 320 : 320;
          const isFooterMobile = vw >= 320 && vw <= 770;
          const footerX = isFooterMobile ? 18 : canvas.left;
          const footerY =
            footerRect.top + (isFooterMobile ? 160 : isTablet ? 214 : 218);
          const footerScale = isFooterMobile
            ? 62 / brandWidth
            : (isTablet ? 92 : 106) / brandWidth;

          x = mix(x, footerX, footerEase);
          y = mix(y, footerY, footerEase);
          sc = mix(sc, footerScale, footerEase);
        }
      }

      return { x, y, sc };
    }

    function setLogo() {
      if (!page || !logoStack) return;
      const { x, y, sc } = logoTransform();
      const canvas = getCanvasBounds(window.innerWidth);

      page.style.setProperty("--zg-content-left", `${Math.round(canvas.left)}px`);
      page.style.setProperty("--zg-content-right", `${Math.round(canvas.right)}px`);

      const intro = page.querySelector<HTMLElement>(".intro");
      if (intro) {
        const introRect = intro.getBoundingClientRect();
        const pageRect = page.getBoundingClientRect();
        if (introRect.width > 0) {
          page.style.setProperty(
            "--zg-intro-left",
            `${Math.round(introRect.left - pageRect.left)}px`
          );
        }
      }

      logoStack.style.setProperty("--fallback-logo-bg", getLogoColorName());

      marks.forEach((mark) => {
        mark.style.transform = `translate(${x}px, ${y}px) scale(${sc})`;
      });

      layers.forEach((layer) => {
        layer.style.opacity = "1";
        layer.classList.remove("is-active");
        if (layer.dataset.match === "fallback") {
          layer.style.clipPath = "inset(0 0 0 0)";
        } else {
          layer.style.clipPath = "inset(0 0 100% 0)";
        }
      });

      logoStack.style.opacity = "1";

      const used: Record<string, number> = {};
      sections.forEach((sec) => {
        const r = sec.getBoundingClientRect();
        const top = clamp(r.top, 0, window.innerHeight);
        const bottom = clamp(r.bottom, 0, window.innerHeight);
        if (bottom <= 0 || top >= window.innerHeight || bottom <= top) return;

        const color = sec.dataset.logo || "";
        used[color] = used[color] || 0;
        const pool = layers.filter((layer) => layer.dataset.match === color);
        const layer = pool[used[color]++];
        if (!layer) return;
        layer.style.clipPath = `inset(${top}px 0 ${window.innerHeight - bottom
          }px 0)`;
      });

      gradientZones.forEach((zone) => {
        const r = zone.getBoundingClientRect();
        const top = clamp(r.top, 0, window.innerHeight);
        const bottom = clamp(r.bottom, 0, window.innerHeight);
        if (bottom <= 0 || top >= window.innerHeight || bottom <= top) return;

        const clip = `inset(${top}px 0 ${window.innerHeight - bottom}px 0)`;
        const greyLayer = layers.find((l) => l.dataset.match === "grey");
        const brownLayer = layers.find((l) => l.dataset.match === "brown");
        const blackLayer = layers.find((l) => l.dataset.match === "black");
        if (!greyLayer || !brownLayer || !blackLayer || !marks[0]) return;

        greyLayer.style.clipPath = clip;
        brownLayer.style.clipPath = clip;
        blackLayer.style.clipPath = clip;

        const logoHeight = marks[0].getBoundingClientRect().height * sc;
        const logoCenterY = y + logoHeight * 0.5;
        const t = clamp((logoCenterY - r.top) / r.height, 0, 1);

        greyLayer.style.opacity = String(clamp(1 - t * 2.1, 0, 1));
        brownLayer.style.opacity = String(
          clamp(1 - Math.abs(t - 0.42) * 3.2, 0, 1)
        );
        blackLayer.style.opacity = String(clamp((t - 0.42) * 2.2, 0, 1));
      });
    }

    function updateHomeHeaderTone() {
      if (!document.body || !toneSections.length) return;
      const sampleY = window.innerWidth <= 767 ? 88 : 44;
      let tone = "dark";

      for (const section of toneSections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= sampleY && rect.bottom > sampleY) {
          tone = section.getAttribute("data-header-tone") || "dark";
          break;
        }
      }

      document.body.classList.remove(
        "zg-story-header-light",
        "zg-story-header-dark",
        "zg-product-header-light",
        "zg-product-header-dark"
      );
      document.body.classList.toggle("zg-home-header-light", tone === "light");
      document.body.classList.toggle("zg-home-header-dark", tone !== "light");
    }

    const rafId = window.requestAnimationFrame(() => {
      setLogo();
      logoStack.classList.add("ready");
      updateHomeHeaderTone();
    });

    const onScroll = () => {
      setLogo();
      updateHomeHeaderTone();
    };
    const onResize = () => {
      setLogo();
      updateHomeHeaderTone();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("load", onResize);

    let ro: ResizeObserver | null = null;
    if (window.ResizeObserver && productsInner) {
      ro = new ResizeObserver(() => setLogo());
      ro.observe(productsInner);
    }

    // Floating Stars
    let cancelled = false;
    const timeouts: number[] = [];

    function getStarSize() {
      const vw = window.innerWidth;
      if (vw >= 1680) return 24;
      if (vw >= 1024) return 16;
      if (vw >= 768) return 20;
      return 16;
    }

    function placeStar(star: HTMLImageElement) {
      const width = Math.max(0, window.innerWidth - 64);
      const height = Math.max(0, window.innerHeight - 64);
      const size = getStarSize();
      const x = 12 + Math.random() * width;
      const y = 12 + Math.random() * height;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.transform = `translate(${x}px, ${y}px)`;
    }

    function animateStar(star: HTMLImageElement) {
      if (cancelled) return;
      placeStar(star);
      const fadeIn = 1200 + Math.random() * 700;
      const hold = 300 + Math.random() * 700;
      const fadeOut = 1200 + Math.random() * 700;
      const total = fadeIn + hold + fadeOut;

      star
        .animate(
          [
            { opacity: 0 },
            { opacity: 1, offset: fadeIn / total },
            { opacity: 1, offset: (fadeIn + hold) / total },
            { opacity: 0 },
          ],
          { duration: total, easing: "ease-in-out", fill: "forwards" }
        )
        .finished.catch(() => { })
        .finally(() => {
          if (cancelled) return;
          const t = window.setTimeout(
            () => animateStar(star),
            200 + Math.random() * 900
          );
          timeouts.push(t);
        });
    }

    floatingStars.forEach((star, index) => {
      const t = window.setTimeout(() => animateStar(star), index * 500);
      timeouts.push(t);
    });

    updateHomeHeaderTone();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      timeouts.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onResize);
      ro?.disconnect();
      document.body.classList.remove(
        "zg-home-header-light",
        "zg-home-header-dark"
      );
    };
  }, []);

  return (
    <>
      <SiteHeader mode="fixed" />
      <div id="zg-elementor-home" data-zg-wide-layout="1" ref={pageRef}>
        <div className="star-overlay" aria-hidden="true">
          <img
            decoding="async"
            className="floating-star"
            src="/sites/zeyraglow/media/star.png"
            alt=""
          />
          <img
            decoding="async"
            className="floating-star"
            src="/sites/zeyraglow/media/star.png"
            alt=""
          />
          <img
            decoding="async"
            className="floating-star"
            src="/sites/zeyraglow/media/star.png"
            alt=""
          />
          <img
            decoding="async"
            className="floating-star"
            src="/sites/zeyraglow/media/star.png"
            alt=""
          />
        </div>

        <div className="logo-stack" id="logoStack" aria-hidden="true">
          {LOGO_LAYERS.map((match) => (
            <div
              key={match}
              className={`logo-layer logo-${match}`}
              data-match={match}
            >
              <div className="brand-mark">
                <span className="brand-logo-shape" />
              </div>
            </div>
          ))}
        </div>

        <section
          className="hero"
          data-logo="white"
          data-header-tone="light"
        >
          <div className="hero-bg" />

          <div className="hero-copy">
            <h1>
              CONFIDENCE
              <br />
              EMPOWER
              <br />
              EXPRESS
            </h1>
            <Link href="/shop">
              <img
                decoding="async"
                className="cta-star"
                src="/sites/zeyraglow/media/front.png"
                alt=""
              />{" "}
              <span>Shop now</span>
            </Link>
          </div>

          <a className="scroll" href="#shop">
            Scroll down
          </a>
        </section>

        <main id="shop">
          <section
            className="products"
            data-logo="solid-black"
            data-header-tone="dark"
          >
            <div className="products-inner">
              <div className="zg-product-loop-embed">
                <div className="zg-product-loop" data-template-id="202">
                  {
                    products.map((product) => (
                      <article
                        className={`p-card${product.slug === "glow-nila-powder"
                          ? " product-logo-card"
                          : ""
                          }`}
                        key={product.slug}
                      >
                        <Link
                          className="p-frame has-hover"
                          href={`/product/${product.slug}`}
                          aria-label={product.name}
                        >
                          <img
                            decoding="async"
                            className="p-img p-img--primary"
                            src={product.primaryImage}
                            alt={product.name}
                          />
                          <img
                            decoding="async"
                            className="p-img p-img--hover"
                            src={product.hoverImage}
                            alt=""
                            aria-hidden="true"
                          />
                        </Link>

                        <div className="p-meta">
                          <h3>
                            <Link href={`/product/${product.slug}`}>
                              {product.name}
                            </Link>
                          </h3>
                          <div className="price">
                            <span className="woocommerce-Price-amount amount">
                              <span
                                className="woocommerce-Price-currencySymbol"
                                dir="auto"
                              >
                                AED
                              </span>
                              &nbsp;
                              {product.variants && product.variants.length > 0
                                ? Math.min(
                                    ...product.variants.map((v) => v.price)
                                  )
                                : product.price}
                            </span>
                          </div>
                          <p>{product.homeSubtitle}</p>
                          {(() => {
                            const swatchValues = (product.options ?? [])
                              .flatMap((o) => o.values)
                              .filter((v) => Boolean(v.colorHex));
                            const variantCount = product.variants?.length ?? 0;
                            if (swatchValues.length > 0) {
                              return (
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
                                    <span
                                      style={{
                                        fontSize: "10px",
                                        color: "#6F6F6F",
                                      }}
                                    >
                                      +{swatchValues.length - 5}
                                    </span>
                                  ) : null}
                                </div>
                              );
                            }
                            if (variantCount > 0) {
                              return (
                                <span
                                  style={{
                                    display: "block",
                                    marginTop: "4px",
                                    fontSize: "10px",
                                    color: "#6F6F6F",
                                  }}
                                >
                                  {variantCount}{" "}
                                  {variantCount === 1 ? "option" : "options"}
                                </span>
                              );
                            }
                            return null;
                          })()}
                        </div>
                      </article>
                    ))
                  }
                </div>
              </div>

              <div className="intro">
                <h2>
                  Some days are
                  <br />
                  quick. Some aren&apos;t
                </h2>
                <p>
                  Our products work individually, and they also sit well
                  together.
                </p>
              </div>
            </div>
          </section>

          <img
            decoding="async"
            data-logo="grey"
            data-header-tone="light"
            className="ingredient-img"
            src="/sites/zeyraglow/media/woodygphoto_1728458946_3474887954097108156_201706637-1.png"
            alt="Blue ingredient powder"
          />

          <section
            id="story"
            className="story-social"
            data-logo-gradient="grey-brown-black"
            data-header-tone="light"
          >
            <div className="story-left">
              <h2 className="story-heading story-heading-mobile">
                Natural ingredients for everyday rituals
              </h2>
              <h2 className="story-heading story-heading-tablet">
                Natural ingredients for everyday rituals
              </h2>
              <h2 className="story-heading story-heading-desktop">
                Natural ingredients for everyday rituals.
              </h2>
            </div>

            <div className="story-right">
              <p>
                Inspired by Moroccan Nila, argan oil and botanicals for soft,
                radiant skin.
              </p>
              <Link href="/our-story">
                <img
                  decoding="async"
                  className="cta-star"
                  src="/sites/zeyraglow/media/front.png"
                  alt=""
                />{" "}
                <span>Learn more</span>
              </Link>
            </div>

            <a
              className="social-handle"
              href="https://www.instagram.com/eeras/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit Eeras on Instagram"
            >
              @eeras
            </a>

            <h2 className="social-title">
              Let&apos;s connect through
              <br />
              <span>#HonestBeauty</span>
            </h2>

            <div className="social-row">
              {SOCIAL_CARDS.map((card) => (
                <a
                  key={card.handle}
                  className="insta"
                  href="https://www.instagram.com/eeras/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open Eeras Instagram post gallery"
                >
                  <div className="dotline">
                    <span className="dot" />
                    {card.handle}
                  </div>
                  <img decoding="async" src={card.image} alt="Social post" />
                </a>
              ))}

              <a
                className="see"
                href="https://www.instagram.com/eeras/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Eeras on Instagram"
              >
                <img
                  decoding="async"
                  className="cta-star"
                  src="/sites/zeyraglow/media/front.png"
                  alt=""
                />{" "}
                <span>See more</span>
              </a>
            </div>
          </section>

          <footer
            className="footer zg-home-official-footer"
            data-logo="footer-black"
            data-header-tone="dark"
            aria-label="Footer"
          >
            <div className="zg-home-footer-inner">
              <img
                decoding="async"
                className="zg-home-footer-sparkle zg-home-footer-sparkle-one"
                src="/sites/zeyraglow/media/Vector-1.png"
                alt=""
                aria-hidden="true"
              />
              <img
                decoding="async"
                className="zg-home-footer-sparkle zg-home-footer-sparkle-two"
                src="/sites/zeyraglow/media/Vector-1.png"
                alt=""
                aria-hidden="true"
              />

              <div className="zg-home-footer-brand">
                <Link href="/" aria-label="Eeras home">
                  <img
                    decoding="async"
                    className="zg-home-footer-logo"
                    src="/sites/eeras/media/site-logo-black.svg"
                    alt="Eeras"
                  />
                </Link>
                <p className="zg-home-footer-copy">
                  &copy; Eeras,
                  <br />
                  All rights reserved
                </p>
              </div>

              <nav
                className="zg-home-footer-nav"
                aria-label="Footer navigation"
              >
                <div className="zg-home-footer-group">
                  <p className="zg-home-footer-label">Products</p>
                  <div className="zg-home-footer-links">
                    <Link
                      className="zg-home-footer-link"
                      href="/product/glow-nila-body-scrub"
                    >
                      Glow Nila Body Scrub
                    </Link>
                    <Link
                      className="zg-home-footer-link"
                      href="/product/glow-nila-body-cream"
                    >
                      Glow Nila Body Cream
                    </Link>
                    <Link
                      className="zg-home-footer-link"
                      href="/product/glow-nila-powder"
                    >
                      Glow Nila Powder
                    </Link>
                    <Link
                      className="zg-home-footer-link"
                      href="/product/signature-bag"
                    >
                      The Eeras Ritual Bag
                    </Link>
                  </div>
                </div>

                <div className="zg-home-footer-group">
                  <p className="zg-home-footer-label">Pages</p>
                  <div className="zg-home-footer-links zg-home-footer-links-pages">
                    <div className="zg-home-footer-link-group">
                      <Link className="zg-home-footer-link" href="/">
                        Home
                      </Link>
                      <Link className="zg-home-footer-link" href="/our-story">
                        Our story
                      </Link>
                      <Link className="zg-home-footer-link" href="/shop">
                        Shop
                      </Link>
                    </div>
                    <div className="zg-home-footer-link-group">
                      <Link
                        className="zg-home-footer-link"
                        href="/legal?tab=shipping"
                      >
                        Shipping &amp; returns
                      </Link>
                      <Link
                        className="zg-home-footer-link"
                        href="/legal?tab=privacy"
                      >
                        Privacy policy
                      </Link>
                      <Link
                        className="zg-home-footer-link"
                        href="/legal?tab=terms"
                      >
                        Terms &amp; conditions
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="zg-home-footer-group">
                  <p className="zg-home-footer-label zg-home-footer-contact-label">
                    <span className="zg-home-contact-label-mobile">
                      Contacts
                    </span>
                    <span className="zg-home-contact-label-desktop">
                      Phone
                      <br />
                      Email
                      <br />
                      Instagram
                    </span>
                  </p>
                  <div className="zg-home-footer-contact">
                    <a
                      className="zg-home-footer-link"
                      href="tel:+971556222014"
                    >
                      +971 50 512 7936
                    </a>
                    <a
                      className="zg-home-footer-link"
                      href="mailto:enquiries@eeras.com"
                    >
                      enquiries@eeras.com
                    </a>
                    <a
                      className="zg-home-footer-link"
                      href="https://www.instagram.com/eeras/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      @eeras
                    </a>
                  </div>
                </div>
              </nav>
            </div>
          </footer>
        </main>
      </div>
    </>
  );
}
