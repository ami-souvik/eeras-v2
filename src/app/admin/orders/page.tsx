"use client";

import { useEffect, useState } from "react";
import { OrdersIcon } from "@/components/admin/AdminIcons";
import {
  AdminOrder,
  INITIAL_ADMIN_ORDERS,
} from "@/data/admin/storeData";

type OrderFilter = "All" | "Unfulfilled" | "In transit" | "Fulfilled";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>(INITIAL_ADMIN_ORDERS);
  const [tab, setTab] = useState<OrderFilter>("All");
  const [query, setQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  useEffect(() => {
    fetch("/api/admin/orders")
      .then((res) => res.json())
      .then((data) => {
        if (data?.source === "supabase" && Array.isArray(data.orders)) {
          setOrders(data.orders);
        }
      })
      .catch(() => {
        // Keep initial seed state
      });
  }, []);

  const visibleOrders = orders.filter((order) => {
    const matchesTab = tab === "All" || order.fulfillmentStatus === tab;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      order.id.toLowerCase().includes(q) ||
      order.customer.toLowerCase().includes(q) ||
      order.emirate.toLowerCase().includes(q);
    return matchesTab && matchesQuery;
  });

  async function markFulfilled(orderId: string) {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, fulfillmentStatus: "Fulfilled" } : o
      )
    );
    setSelectedOrder((prev) =>
      prev && prev.id === orderId
        ? { ...prev, fulfillmentStatus: "Fulfilled" }
        : prev
    );
    try {
      await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fulfillmentStatus: "Fulfilled" }),
      });
    } catch {
      // Ignore network errors in local fallback mode
    }
  }

  return (
    <div>
      <div className="zg-admin-page-header">
        <div className="zg-admin-page-title-wrap">
          <OrdersIcon size={18} />
          <h1 className="zg-admin-page-title">Orders</h1>
        </div>
        <div className="zg-admin-actions-row">
          <button
            type="button"
            className="zg-btn zg-btn--secondary"
            onClick={() => {
              const csv = [
                "Order,Date,Customer,Emirate,Total AED,Payment,Fulfillment",
                ...orders.map(
                  (o) =>
                    `${o.id},"${o.date}","${o.customer}","${o.emirate}",${o.totalAed},${o.paymentStatus},${o.fulfillmentStatus}`
                ),
              ].join("\n");
              const blob = new Blob([csv], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "zeyra-glow-orders.csv";
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Export
          </button>
        </div>
      </div>

      <div className="zg-table-card">
        <div className="zg-table-toolbar">
          <div className="zg-tab-row" role="tablist" aria-label="Order filters">
            {(["All", "Unfulfilled", "In transit", "Fulfilled"] as OrderFilter[]).map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={tab === item}
                  className={`zg-tab-pill${tab === item ? " is-active" : ""}`}
                  onClick={() => setTab(item)}
                >
                  {item}
                </button>
              )
            )}
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search orders or emirate..."
            className="zg-filter-input"
            aria-label="Search orders"
          />
        </div>

        <div className="zg-table-scroll">
          <table className="zg-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Channel</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Fulfillment</th>
                <th>Items</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visibleOrders.map((order) => (
                <tr key={order.id}>
                  <td style={{ fontWeight: 600 }}>{order.id}</td>
                  <td style={{ color: "#616161" }}>{order.date}</td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{order.customer}</div>
                    <div style={{ fontSize: "11.5px", color: "#616161" }}>
                      {order.emirate}, UAE
                    </div>
                  </td>
                  <td>{order.channel}</td>
                  <td style={{ fontWeight: 500 }}>AED {order.totalAed}</td>
                  <td>
                    <span
                      className={`zg-badge ${
                        order.paymentStatus === "Paid"
                          ? "zg-badge--success"
                          : "zg-badge--warning"
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`zg-badge ${
                        order.fulfillmentStatus === "Fulfilled"
                          ? "zg-badge--success"
                          : order.fulfillmentStatus === "In transit"
                            ? "zg-badge--info"
                            : "zg-badge--warning"
                      }`}
                    >
                      {order.fulfillmentStatus}
                    </span>
                  </td>
                  <td>{order.itemCount} items</td>
                  <td>
                    <button
                      type="button"
                      className="zg-btn zg-btn--secondary"
                      style={{ height: "26px", fontSize: "12px" }}
                      onClick={() => setSelectedOrder(order)}
                    >
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder ? (
        <div
          className="zg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Order ${selectedOrder.id}`}
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="zg-modal-panel"
            style={{ padding: "18px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <h2 style={{ margin: 0, fontSize: "16px" }}>
                Order {selectedOrder.id}
              </h2>
              <button
                type="button"
                className="zg-btn zg-btn--subtle"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "13px" }}>
              <div>
                <strong>Customer:</strong> {selectedOrder.customer} ({selectedOrder.email})
              </div>
              <div>
                <strong>Delivery:</strong> {selectedOrder.emirate}, UAE
              </div>
              <div>
                <strong>Items:</strong> {selectedOrder.itemsSummary}
              </div>
              <div>
                <strong>Total:</strong> AED {selectedOrder.totalAed} ({selectedOrder.paymentStatus})
              </div>
              <div>
                <strong>Fulfillment:</strong> {selectedOrder.fulfillmentStatus}
              </div>
            </div>
            {selectedOrder.fulfillmentStatus !== "Fulfilled" ? (
              <div style={{ marginTop: "16px", display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="zg-btn zg-btn--primary"
                  onClick={() => markFulfilled(selectedOrder.id)}
                >
                  Mark as fulfilled
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
