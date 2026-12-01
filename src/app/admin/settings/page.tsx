"use client";

import { useState } from "react";
import { SettingsIcon } from "@/components/admin/AdminIcons";

type SettingsSection =
  | "General"
  | "Shipping and delivery"
  | "Payments"
  | "Policies"
  | "Users";

const SETTINGS_TABS: SettingsSection[] = [
  "General",
  "Shipping and delivery",
  "Payments",
  "Policies",
  "Users",
];

export default function AdminSettingsPage() {
  const [active, setActive] = useState<SettingsSection>("General");
  const [storeName, setStoreName] = useState("Zeyra Glow");
  const [contactEmail, setContactEmail] = useState("info@zeyraglow.com");
  const [savedNotice, setSavedNotice] = useState(false);

  return (
    <div>
      <div className="zg-admin-page-header">
        <div className="zg-admin-page-title-wrap">
          <SettingsIcon size={18} />
          <h1 className="zg-admin-page-title">Settings</h1>
        </div>
        <span className="zg-status-pill">
          <span className="zg-dot zg-dot--green" />
          zeyraglow.com
        </span>
      </div>

      <div className="zg-settings-layout">
        <nav className="zg-card zg-settings-nav" aria-label="Settings categories">
          {SETTINGS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`zg-tab-pill${active === tab ? " is-active" : ""}`}
              style={{ textAlign: "left", width: "100%", padding: "8px 10px" }}
              onClick={() => setActive(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>

        <div className="zg-card" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {active === "General" ? (
            <>
              <h2 style={{ margin: 0, fontSize: "16px" }}>Store details</h2>
              <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <span style={{ fontWeight: 500 }}>Store name</span>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="zg-filter-input"
                />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <span style={{ fontWeight: 500 }}>Contact email</span>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="zg-filter-input"
                />
              </label>
              <div style={{ fontSize: "12.5px", color: "#616161" }}>
                <strong>Store defaults:</strong> United Arab Emirates Dirham (AED) ·
                Dubai / UAE timezone
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <button
                  type="button"
                  className="zg-btn zg-btn--primary"
                  onClick={() => {
                    setSavedNotice(true);
                    setTimeout(() => setSavedNotice(false), 2000);
                  }}
                >
                  Save changes
                </button>
                {savedNotice ? (
                  <span style={{ fontSize: "12px", color: "#136835" }}>
                    Saved locally
                  </span>
                ) : null}
              </div>
            </>
          ) : active === "Shipping and delivery" ? (
            <>
              <h2 style={{ margin: 0, fontSize: "16px" }}>UAE Courier Rates</h2>
              <p style={{ margin: 0, color: "#616161" }}>
                Standard delivery across all 7 Emirates: <strong>AED 17</strong>
              </p>
              <p style={{ margin: 0, color: "#616161" }}>
                Complimentary UAE delivery threshold: <strong>AED 199+</strong>
              </p>
            </>
          ) : active === "Payments" ? (
            <>
              <h2 style={{ margin: 0, fontSize: "16px" }}>Payments</h2>
              <p style={{ margin: 0, color: "#616161" }}>
                Accepted methods configured for AED checkout: Visa, Mastercard,
                Apple Pay, and Cash on Delivery (UAE).
              </p>
            </>
          ) : active === "Policies" ? (
            <>
              <h2 style={{ margin: 0, fontSize: "16px" }}>Store Policies</h2>
              <p style={{ margin: 0, color: "#616161" }}>
                Synced with <code>/legal?tab=shipping</code>,{" "}
                <code>/legal?tab=privacy</code>, and{" "}
                <code>/legal?tab=terms</code>.
              </p>
            </>
          ) : (
            <>
              <h2 style={{ margin: 0, fontSize: "16px" }}>Users &amp; Permissions</h2>
              <p style={{ margin: 0, color: "#616161" }}>
                Store Owner: Souvik Dey (dsouvik141@gmail.com)
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
