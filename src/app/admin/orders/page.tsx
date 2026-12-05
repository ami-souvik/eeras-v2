"use client";

import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Modal,
  OrdersIcon,
  PageLayout,
  SearchIcon,
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
  TableTab,
  TableToolbar,
  Input,
} from "@polaris-frame/ui";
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
    <PageLayout
      icon={<OrdersIcon size={18} />}
      title="Orders"
      actions={
        <Button
          variant="secondary"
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
            a.download = "eeras-orders.csv";
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          Export
        </Button>
      }
    >
      <TableCard>
        <TableToolbar>
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Order filters"
          >
            {(["All", "Unfulfilled", "In transit", "Fulfilled"] as OrderFilter[]).map(
              (item) => (
                <TableTab
                  key={item}
                  role="tab"
                  aria-selected={tab === item}
                  active={tab === item}
                  onClick={() => setTab(item)}
                >
                  {item}
                </TableTab>
              )
            )}
          </div>
          <div className="w-full max-w-[260px]">
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search orders or emirate..."
              aria-label="Search orders"
              prefix={<SearchIcon size={14} />}
            />
          </div>
        </TableToolbar>

        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Order</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Channel</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Fulfillment</TableHead>
              <TableHead>Items</TableHead>
              <TableHead align="right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleOrders.length === 0 ? (
              <TableEmpty colSpan={9} title="No matching orders" />
            ) : (
              visibleOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-semibold">{order.id}</TableCell>
                  <TableCell muted>{order.date}</TableCell>
                  <TableCell>
                    <div className="font-medium text-[#101010]">
                      {order.customer}
                    </div>
                    <div className="text-[11.5px] text-[#616161]">
                      {order.emirate}, UAE
                    </div>
                  </TableCell>
                  <TableCell>{order.channel}</TableCell>
                  <TableCell numeric className="font-medium">
                    AED {order.totalAed}
                  </TableCell>
                  <TableCell>
                    <Badge
                      tone={
                        order.paymentStatus === "Paid" ? "success" : "warning"
                      }
                    >
                      {order.paymentStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      tone={
                        order.fulfillmentStatus === "Fulfilled"
                          ? "success"
                          : order.fulfillmentStatus === "In transit"
                            ? "info"
                            : "warning"
                      }
                    >
                      {order.fulfillmentStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>{order.itemCount} items</TableCell>
                  <TableCell align="right">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedOrder(order)}
                    >
                      Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableCard>

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.id}` : undefined}
        ariaLabel={selectedOrder ? `Order ${selectedOrder.id}` : "Order details"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelectedOrder(null)}>
              Close
            </Button>
            {selectedOrder && selectedOrder.fulfillmentStatus !== "Fulfilled" ? (
              <Button
                variant="primary"
                onClick={() => markFulfilled(selectedOrder.id)}
              >
                Mark as fulfilled
              </Button>
            ) : null}
          </>
        }
      >
        {selectedOrder ? (
          <div className="flex flex-col gap-2 text-[13px] text-[#101010]">
            <div>
              <strong>Customer:</strong> {selectedOrder.customer} (
              {selectedOrder.email})
            </div>
            <div>
              <strong>Delivery:</strong> {selectedOrder.emirate}, UAE
            </div>
            <div>
              <strong>Items:</strong> {selectedOrder.itemsSummary}
            </div>
            <div>
              <strong>Total:</strong> AED {selectedOrder.totalAed} (
              {selectedOrder.paymentStatus})
            </div>
            <div>
              <strong>Fulfillment:</strong> {selectedOrder.fulfillmentStatus}
            </div>
          </div>
        ) : null}
      </Modal>
    </PageLayout>
  );
}
