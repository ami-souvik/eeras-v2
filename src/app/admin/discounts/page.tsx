"use client";

import { FormEvent, useState } from "react";
import { DiscountsIcon } from "@/components/admin/AdminIcons";
import {
  AdminDiscount,
  INITIAL_ADMIN_DISCOUNTS,
} from "@/data/admin/storeData";

export default function AdminDiscountsPage() {
  const [discounts, setDiscounts] = useState<AdminDiscount[]>(
    INITIAL_ADMIN_DISCOUNTS
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [code, setCode] = useState("");
  const [valueLabel, setValueLabel] = useState("20% off");

  function toggleStatus(targetCode: string) {
    setDiscounts((prev) =>
      prev.map((d) =>
        d.code === targetCode
          ? { ...d, status: d.status === "Active" ? "Expired" : "Active" }
          : d
      )
    );
  }

  function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setDiscounts((prev) => [
      {
        code: code.trim().toUpperCase(),
        title: `Custom promotion (${valueLabel})`,
        type: "Percentage",
        valueLabel,
        uses: 0,
        status: "Active",
      },
      ...prev,
    ]);
    setCode("");
    setModalOpen(false);
  }

  return (
    <div>
      <div className="zg-admin-page-header">
        <div className="zg-admin-page-title-wrap">
          <DiscountsIcon size={18} />
          <h1 className="zg-admin-page-title">Discounts</h1>
        </div>
        <div className="zg-admin-actions-row">
          <button
            type="button"
            className="zg-btn zg-btn--primary"
            onClick={() => setModalOpen(true)}
          >
            + Create discount
          </button>
        </div>
      </div>

      <div className="zg-table-card">
        <div className="zg-table-scroll">
          <table className="zg-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Details</th>
                <th>Type</th>
                <th>Uses</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {discounts.map((d) => (
                <tr key={d.code}>
                  <td style={{ fontWeight: 600 }}>{d.code}</td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{d.title}</div>
                    <div style={{ fontSize: "11.5px", color: "#616161" }}>
                      {d.valueLabel}
                    </div>
                  </td>
                  <td>{d.type}</td>
                  <td>{d.uses} used</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => toggleStatus(d.code)}
                      className={`zg-badge ${
                        d.status === "Active"
                          ? "zg-badge--success"
                          : d.status === "Scheduled"
                            ? "zg-badge--info"
                            : "zg-badge--neutral"
                      }`}
                      style={{ border: 0, cursor: "pointer" }}
                    >
                      {d.status}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen ? (
        <div
          className="zg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Create discount"
          onClick={() => setModalOpen(false)}
        >
          <form
            className="zg-modal-panel"
            style={{ padding: "18px", display: "flex", flexDirection: "column", gap: "12px" }}
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0, fontSize: "16px" }}>Create discount</h2>
              <button
                type="button"
                className="zg-btn zg-btn--subtle"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
            </div>
            <label style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <span style={{ fontWeight: 500 }}>Discount code</span>
              <input
                required
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. NILA20"
                className="zg-filter-input"
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <span style={{ fontWeight: 500 }}>Discount summary</span>
              <input
                required
                type="text"
                value={valueLabel}
                onChange={(e) => setValueLabel(e.target.value)}
                className="zg-filter-input"
              />
            </label>
            <button type="submit" className="zg-btn zg-btn--primary" style={{ alignSelf: "flex-end" }}>
              Save discount
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
