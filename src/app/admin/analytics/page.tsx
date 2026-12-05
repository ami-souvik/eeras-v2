"use client";

import {
  AnalyticsIcon,
  Card,
  KpiCard,
  KpiGrid,
  PageLayout,
  StatusPill,
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableToolbar,
} from "@polaris-frame/ui";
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
    <PageLayout
      icon={<AnalyticsIcon size={18} />}
      title="Analytics"
      actions={
        <div className="flex items-center gap-2">
          <StatusPill>Last 30 days</StatusPill>
          <StatusPill>AED</StatusPill>
        </div>
      }
    >
      <KpiGrid columns={4}>
        <KpiCard
          label="Gross sales"
          value="AED 12,658"
          delta="+18.4%"
          deltaTone="positive"
        />
        <KpiCard
          label="Returning customer rate"
          value="34.2%"
          delta="+4.1%"
          deltaTone="positive"
        />
        <KpiCard
          label="Orders fulfilled"
          value="124"
          delta="98.4% fulfillment rate"
        />
        <KpiCard label="Orders" value="126" delta="+14 this week" />
      </KpiGrid>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <div className="mb-2.5 flex items-baseline justify-between">
            <div>
              <div className="text-[13px] font-semibold text-[#101010]">
                Total sales over time
              </div>
              <div className="mt-1 text-xl font-semibold text-[#101010] tabular-nums">
                AED 12,658.00
              </div>
            </div>
            <span className="text-[11.5px] text-[#616161]">
              Nov 2 – Dec 2, 2026
            </span>
          </div>

          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="block h-auto w-full"
          >
            <line
              x1={padX}
              y1={svgH - padY}
              x2={svgW - padX}
              y2={svgH - padY}
              stroke="#e5e7eb"
              strokeWidth="1"
            />
            <line
              x1={padX}
              y1={svgH / 2}
              x2={svgW - padX}
              y2={svgH / 2}
              stroke="#f1f5f9"
              strokeWidth="1"
            />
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

          <div className="mt-1 flex justify-between text-[11px] text-[#7a7a7a]">
            {ANALYTICS_SERIES.map((pt) => (
              <span key={pt.label}>{pt.label}</span>
            ))}
          </div>
        </Card>

        <Card>
          <div className="mb-3 text-[13px] font-semibold text-[#101010]">
            Total sales breakdown
          </div>
          <div className="flex flex-col gap-2.5 text-[13px]">
            <div className="flex justify-between">
              <span className="text-[#2563eb]">Gross sales</span>
              <span className="tabular-nums">AED 12,658.00</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#2563eb]">Discounts</span>
              <span className="tabular-nums">-AED 742.00</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#2563eb]">Net sales</span>
              <span className="tabular-nums">AED 11,916.00</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#2563eb]">Shipping charges (UAE)</span>
              <span className="tabular-nums">AED 578.00</span>
            </div>
            <div className="flex justify-between border-t border-black/8 pt-2.5 font-semibold">
              <span>Total sales</span>
              <span className="tabular-nums">AED 12,494.00</span>
            </div>
          </div>
        </Card>
      </div>

      <TableCard>
        <TableToolbar>
          <strong className="text-[13.5px] font-semibold text-[#101010]">
            Total sales by product
          </strong>
        </TableToolbar>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Product</TableHead>
              <TableHead>Units sold</TableHead>
              <TableHead align="right">Gross revenue</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PRODUCT_SALES_BREAKDOWN.map((row) => (
              <TableRow key={row.slug}>
                <TableCell className="font-medium">{row.name}</TableCell>
                <TableCell numeric>{row.units}</TableCell>
                <TableCell align="right" numeric className="font-medium">
                  AED {row.revenueAed.toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableCard>
    </PageLayout>
  );
}
