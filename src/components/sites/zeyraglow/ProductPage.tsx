"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  PRODUCTS,
  type ProductData,
  type StorefrontVariant,
} from "@/data/zeyraglow/products";
import { useCart } from "./CartProvider";
import { SiteHeader } from "./SiteHeader";
import { InnerFooter } from "./SiteFooter";
import "./product.css";

interface ProductPageProps {
  product: ProductData;
  allProducts?: ProductData[];
}

export function ProductPage({
  product,
  allProducts = PRODUCTS,
}: ProductPageProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const [activeImage, setActiveImage] = useState(product.primaryImage);
  const [headerTone, setHeaderTone] = useState<"light" | "dark">("dark");

  const productOptions = useMemo(() => product.options ?? [], [product.options]);
  const productVariants = useMemo(
    () => product.variants ?? [],
    [product.variants]
  );

  const buildInitialSelection = (): Record<string, string> => {
    if (productVariants.length > 0) {
      const firstInStock =
        productVariants.find((v) => v.inventory > 0) ?? productVariants[0];
      return { ...firstInStock.optionValues };
    }
    const init: Record<string, string> = {};
    for (const opt of productOptions) {
      if (opt.values.length > 0) {
        init[opt.name] = opt.values[0].label;
      }
    }
    return init;
  };

  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string>
  >(buildInitialSelection);

  const activeVariant: StorefrontVariant | undefined = useMemo(() => {
    if (productVariants.length === 0) return undefined;
    const exact = productVariants.find((v) =>
      productOptions.every(
        (opt) => v.optionValues[opt.name] === selectedOptions[opt.name]
      )
    );
    return exact ?? productVariants[0];
  }, [productVariants, productOptions, selectedOptions]);

  // Reset active image and selected options when product changes
  useEffect(() => {
    const nextSel = buildInitialSelection();
    setSelectedOptions(nextSel);
    const firstVariant =
      productVariants.find((v) => v.inventory > 0) ?? productVariants[0];
    setActiveImage(firstVariant?.image || product.primaryImage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.primaryImage, product.slug]);

  // Body classes and scroll header-tone tracking (matches source product.js)
  useEffect(() => {
    document.body.classList.add("single-product");
    document.body.classList.toggle(
      "zg-product-header-light",
      headerTone === "light"
    );
    document.body.classList.toggle(
      "zg-product-header-dark",
      headerTone === "dark"
    );
    return () => {
      document.body.classList.remove(
        "single-product",
        "zg-product-header-light",
        "zg-product-header-dark"
      );
    };
  }, [headerTone]);

  useEffect(() => {
    function updateHeaderTone() {
      const header = document.querySelector<HTMLElement>(".zg-site-header");
      const probeY = header
        ? Math.min(header.getBoundingClientRect().height * 0.5, 40)
        : 24;
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>("[data-header-tone]")
      );
      if (!sections.length) {
        setHeaderTone("dark");
        return;
      }

      let activeSection: HTMLElement | null = null;
      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          activeSection = section;
          break;
        }
      }

      if (!activeSection) {
        const firstRect = sections[0].getBoundingClientRect();
        activeSection =
          firstRect.top > probeY
            ? sections[0]
            : sections[sections.length - 1];
      }

      const tone =
        activeSection?.dataset.headerTone === "light" ? "light" : "dark";
      setHeaderTone(tone);
    }

    let rafId: number | null = null;
    function schedule() {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateHeaderTone();
      });
    }

    updateHeaderTone();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [product.slug]);

  function handleSelectOption(optionName: string, valueLabel: string) {
    const nextSelection = {
      ...selectedOptions,
      [optionName]: valueLabel,
    };
    setSelectedOptions(nextSelection);
    if (productVariants.length > 0) {
      const matched =
        productVariants.find((v) =>
          productOptions.every(
            (opt) => v.optionValues[opt.name] === nextSelection[opt.name]
          )
        ) ??
        productVariants.find((v) => v.optionValues[optionName] === valueLabel);
      if (matched?.image) {
        setActiveImage(matched.image);
      }
    }
  }

  function handleAddToCart(e: FormEvent) {
    e.preventDefault();
    if (activeVariant) {
      addItem(product, 1, {
        variantId: activeVariant.id,
        variantTitle: activeVariant.title,
        price: activeVariant.price,
        image: activeVariant.image || activeImage,
      });
    } else {
      addItem(product, 1);
    }
  }

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/shop");
    }
  }

  const pairProduct = product.pairWith
    ? allProducts.find((p) => p.slug === product.pairWith?.slug)
    : undefined;
  const collectionProducts = product.collectionSlugs
    .map((slug) => allProducts.find((p) => p.slug === slug))
    .filter((item): item is ProductData => Boolean(item));

  return (
    <>
      <SiteHeader mode="fixed" />

      <div className="page zeyra-product-page">
        <main>
          <section className="product-section" data-header-tone="dark">
            <div className="main-image image-surface">
              <img
                id="mainProductImage"
                src={activeImage}
                alt={product.name}
                className="product-photo product-photo--hero"
              />
            </div>

            <div className="thumbs" aria-label="Product gallery">
              {product.gallery.map((imgSrc, idx) => {
                const isSelected = activeImage === imgSrc;
                return (
                  <button
                    key={`${imgSrc}-${idx}`}
                    type="button"
                    className={`thumb-card${isSelected ? " is-active" : ""}`}
                    aria-pressed={isSelected}
                    aria-label={`${product.name} image ${idx + 1}`}
                    onClick={() => setActiveImage(imgSrc)}
                  >
                    <img
                      src={imgSrc}
                      alt=""
                      className="product-photo product-photo--thumb"
                      decoding="async"
                      loading={idx === 0 ? "eager" : "lazy"}
                    />
                  </button>
                );
              })}
            </div>

            <div className="product-info">
              <nav className="product-nav" aria-label="Product navigation">
                <button
                  type="button"
                  className="product-back"
                  aria-label="Go back to the previous page"
                  onClick={handleBack}
                >
                  Back
                </button>
              </nav>

              <h1 className="product-title">{product.name}</h1>

              <div className="product-meta">
                <span>{product.pdpSubtitle}</span>
                {activeVariant?.title || product.size ? (
                  <span>{activeVariant?.title || product.size}</span>
                ) : null}
              </div>

              {productOptions.length > 0 ? (
                <div className="variant-picker" aria-label="Product options">
                  {productOptions.map((option) => {
                    const currentVal = selectedOptions[option.name];
                    return (
                      <div key={option.name} className="variant-group">
                        <div className="variant-group__header">
                          <span className="variant-group__name">
                            {option.name}
                          </span>
                          {currentVal ? (
                            <span className="variant-group__selected">
                              {currentVal}
                            </span>
                          ) : null}
                        </div>
                        <div className="variant-group__options">
                          {option.values.map((val) => {
                            const isSelected = currentVal === val.label;
                            return (
                              <button
                                key={val.label}
                                type="button"
                                className={`variant-option${isSelected ? " is-selected" : ""}`}
                                aria-pressed={isSelected}
                                onClick={() =>
                                  handleSelectOption(option.name, val.label)
                                }
                              >
                                {val.colorHex ? (
                                  <span
                                    className="variant-option__swatch"
                                    style={{ backgroundColor: val.colorHex }}
                                    aria-hidden="true"
                                  />
                                ) : null}
                                <span>{val.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              <div className="purchase-block">
                <div className="price">
                  <span className="woocommerce-Price-amount amount">
                    <span className="woocommerce-Price-currencySymbol" dir="auto">
                      AED
                    </span>
                    &nbsp;{activeVariant ? activeVariant.price : product.price}
                  </span>
                </div>
                <div className="cart-dash" />
                <form className="cart" onSubmit={handleAddToCart}>
                  <button
                    type="submit"
                    className="single_add_to_cart_button button alt"
                  >
                    Add to cart
                  </button>
                </form>
              </div>

              {product.pairWith && pairProduct ? (
                <div className="pair">
                  <div className="pair-label">Pair with:</div>
                  <div className="pair-card">
                    <Link
                      className="pair-img"
                      href={`/product/${pairProduct.slug}`}
                    >
                      <img
                        src={product.pairWith.image}
                        alt={product.pairWith.name}
                        className="product-photo product-photo--pair"
                        decoding="async"
                        loading="lazy"
                      />
                    </Link>

                    <div>
                      <Link
                        className="pair-title"
                        href={`/product/${pairProduct.slug}`}
                      >
                        {product.pairWith.name}
                      </Link>
                      <div className="pair-copy">{product.pairWith.copy}</div>
                    </div>

                    <Link
                      className="pair-more"
                      href={`/product/${pairProduct.slug}`}
                    >
                      More
                    </Link>
                  </div>
                </div>
              ) : null}

              {product.benefits && product.benefits.length > 0 ? (
                <div className="benefits">
                  {product.benefits.map((b) => (
                    <div key={b.letter} className="benefit">
                      <span>{b.letter}</span>
                      <span>{b.label}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </section>

          <section className="info-section" data-header-tone="dark">
            {product.goodToKnow ? (
              <div className="info-row">
                <div className="info-label">Good to know</div>
                <div className="info-copy">
                  <p>{product.goodToKnow}</p>
                </div>
              </div>
            ) : null}

            {product.application && product.application.length > 0 ? (
              <div className="info-row">
                <div className="info-label">Application</div>
                <div className="info-copy">
                  {product.application.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>
            ) : null}

            {product.ingredients && product.ingredients.length > 0 ? (
              <div className="ingredients-row">
                <div className="info-label">Ingredients</div>
                <div className="ingredients-list">
                  {product.ingredients.map((item) => (
                    <div key={item.letter} className="ingredient-item">
                      {item.image ? (
                        <div className="ingredient-img">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="ingredient-photo"
                            loading="lazy"
                          />
                        </div>
                      ) : null}
                      <div className="ingredient-text">
                        <div className="ingredient-letter">{item.letter}</div>
                        <div>
                          <div className="ingredient-name">{item.name}</div>
                          <div className="ingredient-desc">
                            {item.description}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {product.bagContents && product.bagContents.length > 0 ? (
              <div className="bag-contents-row">
                <div className="info-label">Contents</div>
                <div className="bag-contents-list">
                  {product.bagContents.map((item) => (
                    <article key={item.slug} className="bag-content-item">
                      <span className="bag-content-number">{item.number}</span>
                      <Link
                        className="bag-content-image"
                        href={`/product/${item.slug}`}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          decoding="async"
                        />
                      </Link>
                      <div className="bag-content-copy">
                        <Link
                          className="bag-content-name"
                          href={`/product/${item.slug}`}
                        >
                          {item.name}
                        </Link>
                        {item.size ? (
                          <span className="bag-content-size">{item.size}</span>
                        ) : null}
                      </div>
                      <Link
                        className="bag-content-more"
                        href={`/product/${item.slug}`}
                      >
                        More
                      </Link>
                    </article>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <section className="collection-section" data-header-tone="dark">
            <div className="collection-head">
              <h2>
                Complete
                <br />
                the collection
              </h2>
              <p>
                Each works on its own, and together they form a simple routine
                you can adjust depending on the day.
              </p>
            </div>

            <div className="collection-grid">
              {collectionProducts.map((item) => (
                <article key={item.slug} className="collection-card">
                  <Link
                    className="collection-img"
                    href={`/product/${item.slug}`}
                  >
                    <img
                      src={item.primaryImage}
                      alt={item.name}
                      className="product-photo product-photo--collection"
                      decoding="async"
                      loading="lazy"
                    />
                  </Link>
                  <div className="collection-info">
                    <Link
                      className="collection-name"
                      href={`/product/${item.slug}`}
                    >
                      {item.name}
                    </Link>
                    <div className="collection-price">
                      <span className="woocommerce-Price-amount amount">
                        <span
                          className="woocommerce-Price-currencySymbol"
                          dir="auto"
                        >
                          AED
                        </span>
                        &nbsp;{item.price}
                      </span>
                    </div>
                    <div className="collection-desc">{item.collectionDesc}</div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </main>
      </div>

      <InnerFooter />
    </>
  );
}
