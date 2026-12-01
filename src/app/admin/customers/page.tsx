"use client";

import { useState } from "react";
import { CustomersIcon } from "@/components/admin/AdminIcons";
import {
  AdminCustomer,
  INITIAL_ADMIN_CUSTOMERS,
} from "@/data/admin/storeData";

export default function AdminCustomersPage() {
  const [customers] = useState<AdminCustomer[]>(INITIAL_ADMIN_CUSTOMERS);
  const [query, setQuery] = useState("");
  const [segmentFilter, setSegmentFilter] = useState("All");

  const filtered = customers.filter((c) => {
    const matchesSegment =
      segmentFilter === "All" || c.segment === segmentFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q);
    return matchesSegment && matchesQuery;
  });

  return (
    <div>
      <div className="zg-admin-page-header">
        <div className="zg-admin-page-title-wrap">
          <CustomersIcon size={18} />
          <h1 className="zg-admin-page-title">Customers</h1>
        </div>
        <div className="zg-admin-actions-row">
          <span className="zg-status-pill">{customers.length} UAE customers</span>
        </div>
      </div>

      <div className="zg-card" style={{ marginBottom: "14px", padding: "12px 14px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
          <span style={{ color: "#616161", fontSize: "12.5px" }}>
            Segment filter
          </span>
          <div className="zg-tab-row">
            {["All", "VIP", "Repeat buyers", "New subscribers"].map((seg) => (
              <button
                key={seg}
                type="button"
                className={`zg-tab-pill${segmentFilter === seg ? " is-active" : ""}`}
                onClick={() => setSegmentFilter(seg)}
              >
                {seg}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="zg-table-card">
        <div className="zg-table-toolbar">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customers by name, email, or emirate..."
            className="zg-filter-input"
            style={{ width: "100%", maxWidth: "360px" }}
            aria-label="Search customers"
          />
        </div>

        <div className="zg-table-scroll">
          <table className="zg-table">
            <thead>
              <tr>
                <th>Customer name</th>
                <th>Email</th>
                <th>Location</th>
                <th>Segment</th>
                <th>Orders</th>
                <th>Amount spent</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((customer) => (
                <tr key={customer.id}>
                  <td style={{ fontWeight: 500 }}>{customer.name}</td>
                  <td style={{ color: "#616161" }}>{customer.email}</td>
                  <td>{customer.location}</td>
                  <td>
                    <span className="zg-badge zg-badge--neutral">
                      {customer.segment}
                    </span>
                  </td>
                  <td>{customer.ordersCount} orders</td>
                  <td style={{ fontWeight: 500 }}>AED {customer.totalSpentAed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
