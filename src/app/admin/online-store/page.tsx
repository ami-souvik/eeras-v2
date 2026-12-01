import Link from "next/link";
import { StoreIcon } from "@/components/admin/AdminIcons";

export default function AdminOnlineStorePage() {
  return (
    <div>
      <div className="zg-admin-page-header">
        <div className="zg-admin-page-title-wrap">
          <StoreIcon size={18} />
          <h1 className="zg-admin-page-title">Online Store</h1>
        </div>
        <Link href="/" className="zg-btn zg-btn--primary">
          View your online store
        </Link>
      </div>

      <div className="zg-card" style={{ marginBottom: "16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <span className="zg-badge zg-badge--success" style={{ marginBottom: "8px" }}>
              Current theme
            </span>
            <h2 style={{ margin: "0 0 4px", fontSize: "16px", fontWeight: 600 }}>
              Zeyra Glow Editorial v2.0
            </h2>
            <p style={{ margin: 0, color: "#616161", fontSize: "13px" }}>
              TikTok Sans &amp; Outfit typography · Moroccan Nila story scroll ·
              Live slide-over Cart Drawer
            </p>
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <Link href="/" className="zg-btn zg-btn--secondary">
              Homepage
            </Link>
            <Link href="/our-story" className="zg-btn zg-btn--secondary">
              Our story
            </Link>
            <Link href="/shop" className="zg-btn zg-btn--secondary">
              Shop
            </Link>
          </div>
        </div>
      </div>

      <div className="zg-card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(0,0,0,0.08)", fontSize: "12.5px", color: "#616161" }}>
          Live storefront preview
        </div>
        <iframe
          src="/"
          title="Zeyra Glow storefront preview"
          style={{ width: "100%", height: "540px", border: 0, display: "block" }}
        />
      </div>
    </div>
  );
}
