"use client";

import { useState } from "react";
import {
  Badge,
  Card,
  CustomersIcon,
  Input,
  PageLayout,
  SearchIcon,
  StatusPill,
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
} from "@polaris-frame/ui";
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
    <PageLayout
      icon={<CustomersIcon size={18} />}
      title="Customers"
      actions={<StatusPill>{customers.length} UAE customers</StatusPill>}
    >
      <Card className="px-3.5 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-[12.5px] text-[#616161]">Segment filter</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {["All", "VIP", "Repeat buyers", "New subscribers"].map((seg) => (
              <TableTab
                key={seg}
                active={segmentFilter === seg}
                onClick={() => setSegmentFilter(seg)}
              >
                {seg}
              </TableTab>
            ))}
          </div>
        </div>
      </Card>

      <TableCard>
        <TableToolbar>
          <div className="w-full max-w-[360px]">
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search customers by name, email, or emirate..."
              aria-label="Search customers"
              prefix={<SearchIcon size={14} />}
            />
          </div>
        </TableToolbar>

        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Customer name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Segment</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead align="right">Amount spent</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableEmpty colSpan={6} title="No matching customers" />
            ) : (
              filtered.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell className="font-medium">{customer.name}</TableCell>
                  <TableCell muted>{customer.email}</TableCell>
                  <TableCell>{customer.location}</TableCell>
                  <TableCell>
                    <Badge tone="neutral">{customer.segment}</Badge>
                  </TableCell>
                  <TableCell numeric>{customer.ordersCount} orders</TableCell>
                  <TableCell align="right" numeric className="font-medium">
                    AED {customer.totalSpentAed}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableCard>
    </PageLayout>
  );
}
