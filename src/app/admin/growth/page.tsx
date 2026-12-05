import {
  Badge,
  Card,
  GrowthIcon,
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

const CHANNELS = [
  {
    channel: "Direct",
    sessions: 1420,
    orders: 54,
    conversion: "3.8%",
    salesAed: 5640,
  },
  {
    channel: "Instagram (@eeras)",
    sessions: 980,
    orders: 42,
    conversion: "4.3%",
    salesAed: 4390,
  },
  {
    channel: "TikTok (@tsulangeyor / creators)",
    sessions: 640,
    orders: 30,
    conversion: "4.7%",
    salesAed: 2628,
  },
];

export default function AdminGrowthPage() {
  return (
    <PageLayout
      icon={<GrowthIcon size={18} />}
      title="Growth"
      actions={<StatusPill>Last 30 days</StatusPill>}
    >
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-[540px]">
            <h2 className="m-0 mb-1.5 text-base font-semibold text-[#101010]">
              Run your marketing on autopilot
            </h2>
            <p className="m-0 text-[13px] text-[#616161]">
              Track social attribution from Instagram &amp; TikTok creators and
              boost high-converting Moroccan Nila rituals across UAE audiences.
            </p>
          </div>
          <Badge tone="success" className="px-3 py-1">
            3 active channels
          </Badge>
        </div>
      </Card>

      <KpiGrid columns={4}>
        <KpiCard
          label="Sales attributed to marketing"
          value="AED 12,658"
          delta="Across 3,040 sessions"
          deltaTone="positive"
        />
        <KpiCard
          label="Direct traffic"
          value="1,420"
          delta="AED 5,640 sales"
        />
        <KpiCard
          label="Instagram"
          value="980"
          delta="AED 4,390 sales"
        />
        <KpiCard label="TikTok" value="640" delta="4.7% conversion" />
      </KpiGrid>

      <TableCard>
        <TableToolbar>
          <strong className="text-[13.5px] font-semibold text-[#101010]">
            Sessions by traffic type
          </strong>
        </TableToolbar>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Channel</TableHead>
              <TableHead>Sessions</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Conversion rate</TableHead>
              <TableHead align="right">Sales</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {CHANNELS.map((row) => (
              <TableRow key={row.channel}>
                <TableCell className="font-medium">{row.channel}</TableCell>
                <TableCell numeric>{row.sessions.toLocaleString()}</TableCell>
                <TableCell numeric>{row.orders}</TableCell>
                <TableCell numeric>{row.conversion}</TableCell>
                <TableCell align="right" numeric className="font-medium">
                  AED {row.salesAed.toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableCard>
    </PageLayout>
  );
}
