"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { signIn } from "@/lib/auth-client";
import { ShopifyBagIcon } from "@/components/admin/AdminIcons";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn.email({
        email: email.trim(),
        password,
      });
      if (res.error) {
        setError(res.error.message || "Invalid admin credentials.");
        setLoading(false);
        return;
      }

      const meRes = await fetch("/api/admin/me", { cache: "no-store" });
      const me = await meRes.json();
      if (!me?.authenticated) {
        setError("Session cookie was not stored. Check BETTER_AUTH_URL in .env.local.");
        setLoading(false);
        return;
      }
      if (me.role !== "admin") {
        setError(
          `Signed in as ${me.email}, but this account has role "${me.role}" instead of "admin".`
        );
        setLoading(false);
        return;
      }

      window.location.assign("/admin");
    } catch {
      setError(
        "Authentication service unavailable. Add DATABASE_URL to .env.local and run npm run db:migrate && npm run db:seed."
      );
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundColor: "#0a0a0a",
        backgroundImage:
          "radial-gradient(360px 240px at 14% 95%, rgba(44, 114, 44, 0.34), transparent 74%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        fontFamily:
          '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "#ffffff",
          borderRadius: "20px",
          boxShadow:
            "0 20px 50px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.08)",
          padding: "28px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: 600, fontSize: "15px", color: "#101010" }}>
            <ShopifyBagIcon size={22} />
            <span>Zeyra Glow Admin</span>
          </div>
          <Link
            href="/"
            style={{ fontSize: "12.5px", color: "#616161", textDecoration: "none" }}
          >
            Storefront ↗
          </Link>
        </div>

        <h1 style={{ margin: "0 0 6px", fontSize: "20px", fontWeight: 600, color: "#101010" }}>
          Log in
        </h1>
        <p style={{ margin: "0 0 20px", fontSize: "13px", color: "#616161" }}>
          Continue to Zeyra Glow store administration
        </p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <label htmlFor="admin-email" className="zg-field-label">
              Email
            </label>
            <input
              id="admin-email"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@zeyraglow.com"
              className="zg-input"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="zg-field-label">
              Password
            </label>
            <input
              id="admin-password"
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="zg-input"
            />
          </div>

          {error ? (
            <p style={{ margin: 0, fontSize: "12.5px", color: "#b91c1c" }}>
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="zg-btn zg-btn--primary"
            style={{ height: "36px", width: "100%", marginTop: "4px" }}
          >
            {loading ? "Signing in..." : "Continue to Admin"}
          </button>
        </form>

        <div style={{ marginTop: "18px", paddingTop: "14px", borderTop: "1px solid rgba(0,0,0,0.08)", display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#616161" }}>
          <span>Protected by Better Auth</span>
          <Link href="/login" style={{ color: "#101010", textDecoration: "underline" }}>
            Customer login
          </Link>
        </div>
      </div>
    </div>
  );
}
