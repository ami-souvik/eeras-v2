import {
  Badge,
  MarketsIcon,
  PageLayout,
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@polaris-frame/ui";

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
    <PageLayout icon={<MarketsIcon size={18} />} title="Markets">
      <TableCard>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Market</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Currency</TableHead>
              <TableHead>Shipping rule</TableHead>
              <TableHead>Regions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MARKETS.map((m) => (
              <TableRow key={m.name}>
                <TableCell className="font-semibold">{m.name}</TableCell>
                <TableCell>
                  <Badge tone={m.status === "Active" ? "success" : "neutral"}>
                    {m.status}
                  </Badge>
                </TableCell>
                <TableCell>{m.currency}</TableCell>
                <TableCell>{m.shipping}</TableCell>
                <TableCell muted>{m.regions}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableCard>
    </PageLayout>
  );
}
