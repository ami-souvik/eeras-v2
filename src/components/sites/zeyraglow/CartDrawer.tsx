"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCart } from "./CartProvider";

export function CartDrawer() {
  const {
    items,
    isOpen,
    itemCount,
    subtotal,
    closeCart,
    updateQuantity,
    removeItem,
  } = useCart();

  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen && closeBtnRef.current) {
      closeBtnRef.current.focus({ preventScroll: true });
    }
  }, [isOpen]);

  return (
    <div
      className={`zeyra-mini-cart${isOpen ? " is-open" : ""}`}
      id="zeyra-cart-drawer"
      aria-hidden={!isOpen}
    >
      <img
        className="cart-scene-brand"
        src="/sites/eeras/media/site-logo-black.svg"
        alt="Eeras"
        aria-hidden="true"
      />
      <img
        className="cart-scene-star cart-scene-star--top"
        src="/sites/zeyraglow/media/star.png"
        alt=""
        aria-hidden="true"
      />
      <img
        className="cart-scene-star cart-scene-star--left"
        src="/sites/zeyraglow/media/star.png"
        alt=""
        aria-hidden="true"
      />
      <button
        className="cart-overlay"
        type="button"
        onClick={closeCart}
        aria-label="Close cart"
      />
      <aside
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        aria-hidden={!isOpen}
        inert={!isOpen || undefined}
      >
        <header className="cart-header">
          <button
            ref={closeBtnRef}
            type="button"
            className="cart-close"
            onClick={closeCart}
          >
            Close
          </button>
          <span className="cart-title">Cart ({itemCount})</span>
        </header>

        {items.length === 0 ? (
          <>
            <div className="cart-body cart-body--empty">
              <div className="cart-empty">
                <div className="cart-empty__title">
                  Your cart is currently empty
                </div>
                <Link
                  className="cart-empty__cta"
                  href="/shop"
                  onClick={closeCart}
                >
                  <span className="cart-empty__cta-text">
                    Shop our products
                  </span>
                </Link>
                <img
                  className="cart-empty__deco-star"
                  src="/sites/zeyraglow/media/star.png"
                  alt=""
                  aria-hidden="true"
                />
              </div>
            </div>
            <footer className="cart-footer cart-footer--empty">
              <img
                className="cart-footer__deco-star"
                src="/sites/zeyraglow/media/star.png"
                alt=""
                aria-hidden="true"
              />
              <p className="cart-note">
                <span>Taxes, shipping and promos are</span>
                <span className="cart-note__nowrap">
                  calculated at checkout.
                </span>
              </p>
            </footer>
          </>
        ) : (
          <>
            <div className="cart-body">
              {items.map((item) => {
                const itemKey = item.cartKey ?? item.slug;
                return (
                <div className="cart-item" key={itemKey}>
                  <Link
                    className="cart-item__image"
                    href={`/product/${item.slug}`}
                    onClick={closeCart}
                  >
                    <img src={item.image} alt={item.name} />
                  </Link>
                  <div className="cart-item__details">
                    <div>
                      <div className="cart-item__row">
                        <div className="cart-item__name">
                          <Link
                            href={`/product/${item.slug}`}
                            onClick={closeCart}
                          >
                            {item.name}
                          </Link>
                        </div>
                        <div className="cart-item__price">
                          AED {item.price * item.quantity}
                        </div>
                      </div>
                      {item.variantTitle || item.size ? (
                        <div className="cart-item__size">
                          {item.variantTitle || item.size}
                        </div>
                      ) : null}
                    </div>
                    <div className="cart-item__actions">
                      <div className="cart-qty">
                        <button
                          type="button"
                          className="cart-qty__btn"
                          aria-label={`Decrease ${item.name} quantity`}
                          onClick={() =>
                            updateQuantity(itemKey, item.quantity - 1)
                          }
                        >
                          -
                        </button>
                        <span className="cart-qty__value">{item.quantity}</span>
                        <button
                          type="button"
                          className="cart-qty__btn"
                          aria-label={`Increase ${item.name} quantity`}
                          onClick={() =>
                            updateQuantity(itemKey, item.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="cart-remove"
                        onClick={() => removeItem(itemKey)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
            <footer className="cart-footer">
              <div className="cart-total">
                <span className="cart-total__label">Estimated total</span>
                <span className="cart-total__price">
                  AED {subtotal.toFixed(2)}
                </span>
              </div>
              <div className="cart-divider" />
              <Link
                className="cart-checkout"
                href="/checkout"
                onClick={closeCart}
              >
                <span className="cart-checkout__star" aria-hidden="true" />
                <span className="cart-checkout__text">
                  Proceed to checkout
                </span>
              </Link>
              <p className="cart-note">
                <span>Taxes, shipping and promos are</span>
                <span className="cart-note__nowrap">
                  calculated at checkout.
                </span>
              </p>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
