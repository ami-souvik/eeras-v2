"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useCart } from "@/components/sites/zeyraglow/CartProvider";
import { SiteHeader } from "@/components/sites/zeyraglow/SiteHeader";
import { InnerFooter } from "@/components/sites/zeyraglow/SiteFooter";
import "@/components/sites/zeyraglow/checkout.css";

const FREE_SHIPPING_THRESHOLD = 199;
const STANDARD_SHIPPING_FEE = 17;

export default function CheckoutRoute() {
  const { items, subtotal, clearCart } = useCart();
  const [submitted, setSubmitted] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [emirate, setEmirate] = useState("Dubai");

  const shipping =
    items.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = subtotal + shipping;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const itemsSummary = items
        .map((item) =>
          item.quantity > 1 ? `${item.name} × ${item.quantity}` : item.name
        )
        .join(", ");
      const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

      await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          emirate,
          itemsSummary,
          itemCount,
          totalAed: total,
        }),
      });
    } catch {
      // Fallback gracefully when DB is not configured
    }
    clearCart();
    setSubmitted(true);
  }

  return (
    <div className="zg-commerce-page">
      <SiteHeader mode="sticky" />

      <main
        id="content"
        className="zg-outer-section zg-commerce-main"
      >
        <div className="zg-inner-section">
          <h1 className="zg-heading-b" style={{ margin: "0 0 24px" }}>
            Checkout
          </h1>
          <hr className="zg-long-dash-divider" style={{ marginBottom: "32px" }} />

          {submitted ? (
            <div style={{ maxWidth: "520px", display: "flex", flexDirection: "column", gap: "16px" }}>
              <h2 className="zg-heading-b" style={{ margin: 0 }}>
                Order preview confirmed
              </h2>
              <p className="zg-body" style={{ margin: 0, color: "var(--zg-grey)" }}>
                This is a local storefront clone preview — no real payment or shipment was created for{" "}
                {fullName || "your order"} ({emirate}, UAE).
              </p>
              <Link
                href="/shop"
                className="zg-body"
                style={{ color: "var(--zg-blue)", textDecoration: "underline", width: "fit-content" }}
              >
                Return to Shop
              </Link>
            </div>
          ) : items.length === 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <p className="zg-body" style={{ margin: 0, color: "var(--zg-grey)" }}>
                Your cart is empty. Add a ritual essential before checking out.
              </p>
              <Link
                href="/shop"
                className="zg-body"
                style={{ color: "var(--zg-blue)", textDecoration: "underline", width: "fit-content" }}
              >
                Browse collection
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="zg-commerce-grid"
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <p className="zg-body" style={{ margin: 0, color: "var(--zg-grey)" }}>
                  Local clone preview — delivery details are simulated only and no live payment is processed.
                </p>

                <label style={{ display: "flex", flexDirection: "column", gap: "8px" }} className="zg-body">
                  <span>Full name</span>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Amira Al Maktoum"
                    style={{ padding: "12px", border: "1px solid rgba(0,0,0,0.2)", font: "inherit" }}
                  />
                </label>

                <label style={{ display: "flex", flexDirection: "column", gap: "8px" }} className="zg-body">
                  <span>Email</span>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hello@example.com"
                    style={{ padding: "12px", border: "1px solid rgba(0,0,0,0.2)", font: "inherit" }}
                  />
                </label>

                <label style={{ display: "flex", flexDirection: "column", gap: "8px" }} className="zg-body">
                  <span>Emirate</span>
                  <select
                    value={emirate}
                    onChange={(e) => setEmirate(e.target.value)}
                    style={{ padding: "12px", border: "1px solid rgba(0,0,0,0.2)", font: "inherit", background: "#fff" }}
                  >
                    <option value="Dubai">Dubai</option>
                    <option value="Abu Dhabi">Abu Dhabi</option>
                    <option value="Sharjah">Sharjah</option>
                    <option value="Ajman">Ajman</option>
                    <option value="Ras Al Khaimah">Ras Al Khaimah</option>
                    <option value="Fujairah">Fujairah</option>
                    <option value="Umm Al Quwain">Umm Al Quwain</option>
                  </select>
                </label>
              </div>

              <div
                style={{
                  background: "var(--zg-grey-bg)",
                  padding: "28px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
              >
                <h2 className="zg-body" style={{ margin: 0, color: "var(--zg-grey)" }}>
                  Order summary
                </h2>
                {items.map((item) => (
                  <div key={item.slug} style={{ display: "flex", justifyContent: "space-between", gap: "12px" }} className="zg-body">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span style={{ whiteSpace: "nowrap" }}>AED {item.price * item.quantity}</span>
                  </div>
                ))}
                <hr className="zg-long-dash-divider" />
                <div style={{ display: "flex", justifyContent: "space-between" }} className="zg-body">
                  <span>Delivery (UAE)</span>
                  <span>{shipping === 0 ? "Free" : `AED ${shipping}`}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 500 }} className="zg-body">
                  <span>Total</span>
                  <span>AED {total}</span>
                </div>
                <button
                  type="submit"
                  className="zg-body"
                  style={{
                    marginTop: "8px",
                    background: "#000",
                    color: "#fff",
                    border: 0,
                    padding: "14px 20px",
                    cursor: "pointer",
                  }}
                >
                  Place preview order
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      <InnerFooter />
    </div>
  );
}
