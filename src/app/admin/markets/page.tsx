import { MarketsIcon } from "@/components/admin/AdminIcons";

const MARKETS = [
  {
    name: "United Arab Emirates",
    status: "Active",
    currency: "AED (United Arab Emirates Dirham)",
    shipping: "AED 17 flat rate · Free over AED 199",
    regions: "Dubai, Abu Dhabi, Sharjah, Ajman, RAK, Fujairah, UAQ",
  },
  {
    name: "GCC Expansion",
    status: "Draft",
    currency: "SAR / QAR / KWD",
    shipping: "International courier (planned)",
    regions: "Saudi Arabia, Qatar, Kuwait, Bahrain, Oman",
  },
];

export default function AdminMarketsPage() {
  return (
    <div>
      <div className="zg-admin-page-header">
        <div className="zg-admin-page-title-wrap">
          <MarketsIcon size={18} />
          <h1 className="zg-admin-page-title">Markets</h1>
        </div>
      </div>

      <div className="zg-table-card">
        <div className="zg-table-scroll">
          <table className="zg-table">
            <thead>
              <tr>
                <th>Market</th>
                <th>Status</th>
                <th>Currency</th>
                <th>Shipping rule</th>
                <th>Regions</th>
              </tr>
            </thead>
            <tbody>
              {MARKETS.map((m) => (
                <tr key={m.name}>
                  <td style={{ fontWeight: 600 }}>{m.name}</td>
                  <td>
                    <span
                      className={`zg-badge ${
                        m.status === "Active"
                          ? "zg-badge--success"
                          : "zg-badge--neutral"
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td>{m.currency}</td>
                  <td>{m.shipping}</td>
                  <td style={{ color: "#616161" }}>{m.regions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
