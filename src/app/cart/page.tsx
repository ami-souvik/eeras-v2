"use client";

import Link from "next/link";
import { useCart } from "@/components/sites/zeyraglow/CartProvider";
import { SiteHeader } from "@/components/sites/zeyraglow/SiteHeader";
import { InnerFooter } from "@/components/sites/zeyraglow/SiteFooter";
import "@/components/sites/zeyraglow/checkout.css";

const FREE_SHIPPING_THRESHOLD = 199;
const STANDARD_SHIPPING_FEE = 17;

export default function CartRoute() {
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart();
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shipping =
    items.length === 0 || freeShippingRemaining === 0
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = subtotal + shipping;

  return (
    <div className="zg-commerce-page">
      <SiteHeader mode="sticky" />

      <main
        id="content"
        className="zg-outer-section zg-commerce-main"
      >
        <div className="zg-inner-section">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "24px" }}>
            <h1 className="zg-heading-b" style={{ margin: 0 }}>
              Cart
            </h1>
            {items.length > 0 ? (
              <button
                type="button"
                onClick={clearCart}
                className="zg-body"
                style={{
                  background: "transparent",
                  border: 0,
                  color: "var(--zg-grey)",
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                Clear cart
              </button>
            ) : null}
          </div>

          <hr className="zg-long-dash-divider" style={{ marginBottom: "32px" }} />

          {items.length === 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "460px" }}>
              <p className="zg-body" style={{ margin: 0, color: "var(--zg-grey)" }}>
                Your cart is currently empty.
              </p>
              <Link
                href="/shop"
                className="zg-body"
                style={{
                  color: "var(--zg-blue)",
                  textDecoration: "underline",
                  textUnderlineOffset: "4px",
                  width: "fit-content",
                }}
              >
                Explore the collection
              </Link>
            </div>
          ) : (
            <div className="zg-commerce-grid">
              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                {items.map((item) => {
                  const itemKey = item.cartKey ?? item.slug;
                  return (
                  <div
                    key={itemKey}
                    className="zg-commerce-item"
                  >
                    <Link href={`/product/${item.slug}`}>
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{
                          width: "96px",
                          height: "118px",
                          objectFit: "cover",
                          background: "var(--zg-grey-bg)",
                          display: "block",
                        }}
                      />
                    </Link>

                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <Link
                        href={`/product/${item.slug}`}
                        className="zg-body"
                        style={{ color: "#000", fontWeight: 500, textDecoration: "none" }}
                      >
                        {item.name}
                      </Link>
                      {item.variantTitle || item.size ? (
                        <span className="zg-body" style={{ color: "var(--zg-grey)" }}>
                          {item.variantTitle || item.size}
                        </span>
                      ) : null}
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "6px" }}>
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() => updateQuantity(itemKey, item.quantity - 1)}
                          style={{
                            width: "28px",
                            height: "28px",
                            border: "1px solid rgba(0,0,0,0.2)",
                            background: "#fff",
                            cursor: "pointer",
                          }}
                        >
                          -
                        </button>
                        <span className="zg-body" style={{ minWidth: "20px", textAlign: "center" }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => updateQuantity(itemKey, item.quantity + 1)}
                          style={{
                            width: "28px",
                            height: "28px",
                            border: "1px solid rgba(0,0,0,0.2)",
                            background: "#fff",
                            cursor: "pointer",
                          }}
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(itemKey)}
                          className="zg-body"
                          style={{
                            border: 0,
                            background: "transparent",
                            color: "var(--zg-grey)",
                            cursor: "pointer",
                            marginLeft: "8px",
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="zg-body zg-commerce-item-total" style={{ whiteSpace: "nowrap" }}>
                      AED {item.price * item.quantity}
                    </div>
                  </div>
                  );
                })}
              </div>

              <div
                style={{
                  background: "var(--zg-grey-bg)",
                  padding: "28px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                }}
              >
                <p className="zg-body" style={{ margin: 0, color: "var(--zg-grey)" }}>
                  {freeShippingRemaining === 0
                    ? "Your order qualifies for complimentary UAE delivery."
                    : `Add AED ${freeShippingRemaining} more for complimentary UAE delivery.`}
                </p>

                <div style={{ display: "flex", justifyContent: "space-between" }} className="zg-body">
                  <span>Subtotal</span>
                  <span>AED {subtotal}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }} className="zg-body">
                  <span>Delivery (UAE)</span>
                  <span>{shipping === 0 ? "Free" : `AED ${shipping}`}</span>
                </div>
                <hr className="zg-long-dash-divider" />
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 500 }} className="zg-body">
                  <span>Total</span>
                  <span>AED {total}</span>
                </div>

                <Link
                  href="/checkout"
                  className="zg-body"
                  style={{
                    marginTop: "8px",
                    background: "#000",
                    color: "#fff",
                    textAlign: "center",
                    padding: "14px 20px",
                    textDecoration: "none",
                  }}
                >
                  Proceed to checkout
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      <InnerFooter />
    </div>
  );
}
