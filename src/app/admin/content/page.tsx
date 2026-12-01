import Link from "next/link";
import { ContentIcon } from "@/components/admin/AdminIcons";
import { LEGAL_TABS } from "@/data/zeyraglow/legal";
import { STORY_FAQS } from "@/data/zeyraglow/ourStory";

const STORE_PAGES = [
  { title: "Homepage", route: "/", type: "Landing page", status: "Active" },
  { title: "Our Story & FAQ", route: "/our-story", type: "Editorial page", status: "Active" },
  { title: "Shop Collection", route: "/shop", type: "Collection page", status: "Active" },
  ...LEGAL_TABS.map((t) => ({
    title: t.fullLabel,
    route: `/legal?tab=${t.key}`,
    type: "Policy entry",
    status: "Active",
  })),
];

export default function AdminContentPage() {
  return (
    <div>
      <div className="zg-admin-page-header">
        <div className="zg-admin-page-title-wrap">
          <ContentIcon size={18} />
          <h1 className="zg-admin-page-title">Content</h1>
        </div>
      </div>

      <div className="zg-kpi-grid">
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">Available on storefront</span>
          <span className="zg-kpi-value">{STORE_PAGES.length}</span>
        </div>
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">FAQ metaobjects</span>
          <span className="zg-kpi-value">{STORY_FAQS.length}</span>
        </div>
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">Active</span>
          <span className="zg-kpi-value">{STORE_PAGES.length}</span>
        </div>
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">Draft</span>
          <span className="zg-kpi-value">0</span>
        </div>
      </div>

      <div className="zg-table-card">
        <div className="zg-table-toolbar">
          <strong style={{ fontSize: "13.5px" }}>Storefront pages &amp; policies</strong>
        </div>
        <div className="zg-table-scroll">
          <table className="zg-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Status</th>
                <th>Route</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {STORE_PAGES.map((page) => (
                <tr key={page.route}>
                  <td style={{ fontWeight: 500 }}>{page.title}</td>
                  <td style={{ color: "#616161" }}>{page.type}</td>
                  <td>
                    <span className="zg-badge zg-badge--success">{page.status}</span>
                  </td>
                  <td>
                    <code>{page.route}</code>
                  </td>
                  <td>
                    <Link
                      href={page.route}
                      className="zg-btn zg-btn--secondary"
                      style={{ height: "26px", fontSize: "12px" }}
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
