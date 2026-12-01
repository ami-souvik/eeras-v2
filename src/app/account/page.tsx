"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth-client";
import { SiteHeader } from "@/components/sites/zeyraglow/SiteHeader";
import { InnerFooter } from "@/components/sites/zeyraglow/SiteFooter";
import "@/components/sites/zeyraglow/checkout.css";

export default function AccountPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const user = session?.user as
    | { name?: string; email?: string; role?: string }
    | undefined;

  async function handleSignOut() {
    await signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="zg-commerce-page">
      <SiteHeader mode="sticky" />

      <main id="content" className="zg-outer-section zg-commerce-main">
        <div className="zg-inner-section" style={{ maxWidth: "720px", marginInline: "auto" }}>
          <h1 className="zg-heading-b" style={{ margin: "0 0 20px" }}>
            Your Account
          </h1>
          <hr className="zg-long-dash-divider" style={{ marginBottom: "28px" }} />

          {isPending ? (
            <p className="zg-body" style={{ color: "var(--zg-grey)" }}>
              Loading session...
            </p>
          ) : !user ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <p className="zg-body" style={{ margin: 0, color: "var(--zg-grey)" }}>
                You are not currently signed in.
              </p>
              <Link
                href="/login"
                className="zg-body"
                style={{
                  background: "#000",
                  color: "#fff",
                  padding: "12px 24px",
                  width: "fit-content",
                  textDecoration: "none",
                }}
              >
                Sign in or create account
              </Link>
            </div>
          ) : (
            <div
              style={{
                background: "var(--zg-grey-bg)",
                padding: "28px",
                display: "flex",
                flexDirection: "column",
                gap: "16px",
              }}
            >
              <div className="zg-body">
                <strong>Name:</strong> {user.name}
              </div>
              <div className="zg-body">
                <strong>Email:</strong> {user.email}
              </div>
              <div className="zg-body">
                <strong>Role:</strong> {user.role || "customer"}
              </div>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "8px" }}>
                {user.role === "admin" ? (
                  <Link
                    href="/admin"
                    className="zg-body"
                    style={{
                      background: "#000",
                      color: "#fff",
                      padding: "12px 20px",
                      textDecoration: "none",
                    }}
                  >
                    Open Admin Portal
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="zg-body"
                  style={{
                    background: "#fff",
                    color: "#000",
                    border: "1px solid rgba(0,0,0,0.2)",
                    padding: "12px 20px",
                    cursor: "pointer",
                  }}
                >
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <InnerFooter />
    </div>
  );
}
