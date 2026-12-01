"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { signIn, signUp } from "@/lib/auth-client";
import { SiteHeader } from "@/components/sites/zeyraglow/SiteHeader";
import { InnerFooter } from "@/components/sites/zeyraglow/SiteFooter";
import "@/components/sites/zeyraglow/checkout.css";

function StorefrontLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/account";

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "signin") {
        const res = await signIn.email({
          email: email.trim(),
          password,
        });
        if (res.error) {
          setError(res.error.message || "Invalid email or password.");
          setLoading(false);
          return;
        }
      } else {
        const res = await signUp.email({
          name: name.trim() || "Zeyra Guest",
          email: email.trim(),
          password,
        });
        if (res.error) {
          setError(res.error.message || "Could not create account.");
          setLoading(false);
          return;
        }
      }
      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Authentication service unavailable. Ensure DATABASE_URL is configured.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="zg-commerce-page">
      <SiteHeader mode="sticky" />

      <main
        id="content"
        className="zg-outer-section zg-commerce-main"
      >
        <div
          className="zg-inner-section"
          style={{ maxWidth: "560px", marginInline: "auto" }}
        >
          <div style={{ marginBottom: "24px" }}>
            <p className="zg-body" style={{ margin: "0 0 8px", color: "var(--zg-grey)" }}>
              Account
            </p>
            <h1 className="zg-heading-b" style={{ margin: 0 }}>
              {mode === "signin" ? "Sign in to Zeyra Glow" : "Create your account"}
            </h1>
          </div>

          <hr className="zg-long-dash-divider" style={{ marginBottom: "28px" }} />

          <div
            style={{
              display: "flex",
              gap: "24px",
              marginBottom: "28px",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError(null);
              }}
              className="zg-body"
              style={{
                background: "transparent",
                border: 0,
                padding: "0 0 4px",
                cursor: "pointer",
                color: mode === "signin" ? "#000" : "var(--zg-grey)",
                borderBottom: mode === "signin" ? "1px solid #000" : "1px solid transparent",
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
              }}
              className="zg-body"
              style={{
                background: "transparent",
                border: 0,
                padding: "0 0 4px",
                cursor: "pointer",
                color: mode === "signup" ? "#000" : "var(--zg-grey)",
                borderBottom: mode === "signup" ? "1px solid #000" : "1px solid transparent",
              }}
            >
              Create account
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            style={{
              background: "var(--zg-grey-bg)",
              padding: "32px",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            {mode === "signup" ? (
              <label style={{ display: "flex", flexDirection: "column", gap: "8px" }} className="zg-body">
                <span>Full name</span>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Amira Al Maktoum"
                  style={{
                    padding: "12px 14px",
                    border: "1px solid rgba(0, 0, 0, 0.16)",
                    background: "#fff",
                    font: "inherit",
                  }}
                />
              </label>
            ) : null}

            <label style={{ display: "flex", flexDirection: "column", gap: "8px" }} className="zg-body">
              <span>Email</span>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={{
                  padding: "12px 14px",
                  border: "1px solid rgba(0, 0, 0, 0.16)",
                  background: "#fff",
                  font: "inherit",
                }}
              />
            </label>

            <label style={{ display: "flex", flexDirection: "column", gap: "8px" }} className="zg-body">
              <span>Password</span>
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                style={{
                  padding: "12px 14px",
                  border: "1px solid rgba(0, 0, 0, 0.16)",
                  background: "#fff",
                  font: "inherit",
                }}
              />
            </label>

            {error ? (
              <p className="zg-body" style={{ margin: 0, color: "#b91c1c" }}>
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="zg-body"
              style={{
                marginTop: "6px",
                background: "#000",
                color: "#fff",
                border: 0,
                padding: "14px 20px",
                cursor: loading ? "wait" : "pointer",
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading
                ? "Please wait..."
                : mode === "signin"
                  ? "Sign in"
                  : "Create account"}
            </button>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", paddingTop: "8px", borderTop: "1px dashed rgba(0,0,0,0.16)" }}>
              <Link
                href="/shop"
                className="zg-body"
                style={{ color: "var(--zg-grey)", textDecoration: "none" }}
              >
                Continue shopping
              </Link>
              <Link
                href="/admin/login"
                className="zg-body"
                style={{ color: "var(--zg-blue)", textDecoration: "underline", textUnderlineOffset: "3px" }}
              >
                Admin portal login
              </Link>
            </div>
          </form>
        </div>
      </main>

      <InnerFooter />
    </div>
  );
}

export default function StorefrontLoginPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#fff" }} />}>
      <StorefrontLoginContent />
    </Suspense>
  );
}
