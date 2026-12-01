import { GrowthIcon } from "@/components/admin/AdminIcons";

const CHANNELS = [
  { channel: "Direct", sessions: 1420, orders: 54, conversion: "3.8%", salesAed: 5640 },
  { channel: "Instagram (@zeyra.glow)", sessions: 980, orders: 42, conversion: "4.3%", salesAed: 4390 },
  { channel: "TikTok (@tsulangeyor / creators)", sessions: 640, orders: 30, conversion: "4.7%", salesAed: 2628 },
];

export default function AdminGrowthPage() {
  return (
    <div>
      <div className="zg-admin-page-header">
        <div className="zg-admin-page-title-wrap">
          <GrowthIcon size={18} />
          <h1 className="zg-admin-page-title">Growth</h1>
        </div>
        <span className="zg-status-pill">Last 30 days</span>
      </div>

      <div className="zg-card" style={{ marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
        <div style={{ maxWidth: "540px" }}>
          <h2 style={{ margin: "0 0 6px", fontSize: "18px", fontWeight: 600 }}>
            Run your marketing on autopilot
          </h2>
          <p style={{ margin: 0, color: "#616161", fontSize: "13px" }}>
            Track social attribution from Instagram &amp; TikTok creators and boost
            high-converting Moroccan Nila rituals across UAE audiences.
          </p>
        </div>
        <span className="zg-badge zg-badge--success" style={{ padding: "6px 12px" }}>
          3 active channels
        </span>
      </div>

      <div className="zg-kpi-grid">
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">Sales attributed to marketing</span>
          <span className="zg-kpi-value">AED 12,658</span>
          <span className="zg-kpi-delta">Across 3,040 sessions</span>
        </div>
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">Direct traffic</span>
          <span className="zg-kpi-value">1,420</span>
          <span className="zg-kpi-delta">AED 5,640 sales</span>
        </div>
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">Instagram</span>
          <span className="zg-kpi-value">980</span>
          <span className="zg-kpi-delta">AED 4,390 sales</span>
        </div>
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">TikTok</span>
          <span className="zg-kpi-value">640</span>
          <span className="zg-kpi-delta">4.7% conversion</span>
        </div>
      </div>

      <div className="zg-table-card">
        <div className="zg-table-toolbar">
          <strong style={{ fontSize: "13.5px" }}>Sessions by traffic type</strong>
        </div>
        <div className="zg-table-scroll">
          <table className="zg-table">
            <thead>
              <tr>
                <th>Channel</th>
                <th>Sessions</th>
                <th>Orders</th>
                <th>Conversion rate</th>
                <th>Sales</th>
              </tr>
            </thead>
            <tbody>
              {CHANNELS.map((row) => (
                <tr key={row.channel}>
                  <td style={{ fontWeight: 500 }}>{row.channel}</td>
                  <td>{row.sessions.toLocaleString()}</td>
                  <td>{row.orders}</td>
                  <td>{row.conversion}</td>
                  <td style={{ fontWeight: 500 }}>AED {row.salesAed.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
