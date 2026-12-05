"use client";

import { FormEvent, useState } from "react";
import {
  Badge,
  Button,
  DiscountsIcon,
  Field,
  Input,
  Modal,
  PageLayout,
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@polaris-frame/ui";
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
    <PageLayout
      icon={<DiscountsIcon size={18} />}
      title="Discounts"
      actions={
        <Button variant="primary" onClick={() => setModalOpen(true)}>
          + Create discount
        </Button>
      }
    >
      <TableCard>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Code</TableHead>
              <TableHead>Details</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Uses</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {discounts.map((d) => (
              <TableRow key={d.code}>
                <TableCell className="font-semibold">{d.code}</TableCell>
                <TableCell>
                  <div className="font-medium text-[#101010]">{d.title}</div>
                  <div className="text-[11.5px] text-[#616161]">
                    {d.valueLabel}
                  </div>
                </TableCell>
                <TableCell>{d.type}</TableCell>
                <TableCell>{d.uses} used</TableCell>
                <TableCell>
                  <button
                    type="button"
                    onClick={() => toggleStatus(d.code)}
                    className="cursor-pointer border-0 bg-transparent p-0"
                    title="Click to toggle status"
                  >
                    <Badge
                      tone={
                        d.status === "Active"
                          ? "success"
                          : d.status === "Scheduled"
                            ? "info"
                            : "neutral"
                      }
                    >
                      {d.status}
                    </Badge>
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableCard>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create discount"
        ariaLabel="Create discount"
      >
        <form onSubmit={handleCreate} className="flex flex-col gap-3">
          <Field label="Discount code" htmlFor="discount-code" required>
            <Input
              id="discount-code"
              required
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. NILA20"
            />
          </Field>
          <Field label="Discount summary" htmlFor="discount-summary" required>
            <Input
              id="discount-summary"
              required
              type="text"
              value={valueLabel}
              onChange={(e) => setValueLabel(e.target.value)}
            />
          </Field>
          <div className="mt-2 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save discount
            </Button>
          </div>
        </form>
      </Modal>
    </PageLayout>
  );
}
