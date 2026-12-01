"use client";

import { AnalyticsIcon } from "@/components/admin/AdminIcons";
import {
  ANALYTICS_SERIES,
  PRODUCT_SALES_BREAKDOWN,
} from "@/data/admin/storeData";

export default function AdminAnalyticsPage() {
  const maxVal = Math.max(...ANALYTICS_SERIES.map((d) => d.current), 1800);
  const svgW = 640;
  const svgH = 190;
  const padX = 20;
  const padY = 18;

  const currentPoints = ANALYTICS_SERIES.map((d, i) => {
    const x = padX + (i / (ANALYTICS_SERIES.length - 1)) * (svgW - padX * 2);
    const y = svgH - padY - (d.current / maxVal) * (svgH - padY * 2);
    return `${x},${y}`;
  }).join(" ");

  const prevPoints = ANALYTICS_SERIES.map((d, i) => {
    const x = padX + (i / (ANALYTICS_SERIES.length - 1)) * (svgW - padX * 2);
    const y = svgH - padY - (d.previous / maxVal) * (svgH - padY * 2);
    return `${x},${y}`;
  }).join(" ");

  return (
    <div>
      <div className="zg-admin-page-header">
        <div className="zg-admin-page-title-wrap">
          <AnalyticsIcon size={18} />
          <h1 className="zg-admin-page-title">Analytics</h1>
        </div>
        <div className="zg-admin-actions-row">
          <span className="zg-status-pill">Last 30 days</span>
          <span className="zg-status-pill">AED</span>
        </div>
      </div>

      <div className="zg-kpi-grid">
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">Gross sales</span>
          <span className="zg-kpi-value">AED 12,658</span>
          <span className="zg-kpi-delta">+18.4%</span>
        </div>
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">Returning customer rate</span>
          <span className="zg-kpi-value">34.2%</span>
          <span className="zg-kpi-delta">+4.1%</span>
        </div>
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">Orders fulfilled</span>
          <span className="zg-kpi-value">124</span>
          <span className="zg-kpi-delta">98.4% fulfillment rate</span>
        </div>
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">Orders</span>
          <span className="zg-kpi-value">126</span>
          <span className="zg-kpi-delta">+14 this week</span>
        </div>
      </div>

      <div className="zg-analytics-split">
        <div className="zg-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "10px" }}>
            <div>
              <div style={{ fontSize: "13px", fontWeight: 600 }}>Total sales over time</div>
              <div style={{ fontSize: "20px", fontWeight: 600, marginTop: "4px" }}>
                AED 12,658.00
              </div>
            </div>
            <span style={{ fontSize: "11.5px", color: "#616161" }}>
              Nov 2 – Dec 2, 2026
            </span>
          </div>

          <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: "100%", height: "auto", display: "block" }}>
            <line x1={padX} y1={svgH - padY} x2={svgW - padX} y2={svgH - padY} stroke="#e5e7eb" strokeWidth="1" />
            <line x1={padX} y1={svgH / 2} x2={svgW - padX} y2={svgH / 2} stroke="#f1f5f9" strokeWidth="1" />
            <polyline
              fill="none"
              stroke="#93c5fd"
              strokeWidth="2"
              strokeDasharray="4 4"
              points={prevPoints}
            />
            <polyline
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={currentPoints}
            />
          </svg>

          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "#7a7a7a", marginTop: "4px" }}>
            {ANALYTICS_SERIES.map((pt) => (
              <span key={pt.label}>{pt.label}</span>
            ))}
          </div>
        </div>

        <div className="zg-card">
          <div style={{ fontSize: "13px", fontWeight: 600, marginBottom: "12px" }}>
            Total sales breakdown
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "13px" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#2563eb" }}>Gross sales</span>
              <span>AED 12,658.00</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#2563eb" }}>Discounts</span>
              <span>-AED 742.00</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#2563eb" }}>Net sales</span>
              <span>AED 11,916.00</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#2563eb" }}>Shipping charges (UAE)</span>
              <span>AED 578.00</span>
            </div>
            <div style={{ borderTop: "1px solid rgba(0,0,0,0.08)", paddingTop: "10px", display: "flex", justifyContent: "space-between", fontWeight: 600 }}>
              <span>Total sales</span>
              <span>AED 12,494.00</span>
            </div>
          </div>
        </div>
      </div>

      <div className="zg-table-card">
        <div className="zg-table-toolbar">
          <strong style={{ fontSize: "13.5px" }}>Total sales by product</strong>
        </div>
        <div className="zg-table-scroll">
          <table className="zg-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Units sold</th>
                <th>Gross revenue</th>
              </tr>
            </thead>
            <tbody>
              {PRODUCT_SALES_BREAKDOWN.map((row) => (
                <tr key={row.slug}>
                  <td style={{ fontWeight: 500 }}>{row.name}</td>
                  <td>{row.units}</td>
                  <td style={{ fontWeight: 500 }}>AED {row.revenueAed.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
