import Link from "next/link";
import {
  Badge,
  buttonClasses,
  ContentIcon,
  KpiCard,
  KpiGrid,
  PageLayout,
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableToolbar,
} from "@polaris-frame/ui";
import { LEGAL_TABS } from "@/data/zeyraglow/legal";
import { STORY_FAQS } from "@/data/zeyraglow/ourStory";

const STORE_PAGES = [
  { title: "Homepage", route: "/", type: "Landing page", status: "Active" },
  {
    title: "Our Story & FAQ",
    route: "/our-story",
    type: "Editorial page",
    status: "Active",
  },
  {
    title: "Shop Collection",
    route: "/shop",
    type: "Collection page",
    status: "Active",
  },
  ...LEGAL_TABS.map((t) => ({
    title: t.fullLabel,
    route: `/legal?tab=${t.key}`,
    type: "Policy entry",
    status: "Active",
  })),
];

export default function AdminContentPage() {
  return (
    <PageLayout icon={<ContentIcon size={18} />} title="Content">
      <KpiGrid columns={4}>
        <KpiCard
          label="Available on storefront"
          value={STORE_PAGES.length}
        />
        <KpiCard label="FAQ metaobjects" value={STORY_FAQS.length} />
        <KpiCard label="Active" value={STORE_PAGES.length} />
        <KpiCard label="Draft" value={0} />
      </KpiGrid>

      <TableCard>
        <TableToolbar>
          <strong className="text-[13.5px] font-semibold text-[#101010]">
            Storefront pages &amp; policies
          </strong>
        </TableToolbar>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Title</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Route</TableHead>
              <TableHead align="right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {STORE_PAGES.map((page) => (
              <TableRow key={page.route}>
                <TableCell className="font-medium">{page.title}</TableCell>
                <TableCell muted>{page.type}</TableCell>
                <TableCell>
                  <Badge tone="success">{page.status}</Badge>
                </TableCell>
                <TableCell>
                  <code className="rounded bg-[#f2f2f2] px-1.5 py-0.5 text-xs text-[#303030]">
                    {page.route}
                  </code>
                </TableCell>
                <TableCell align="right">
                  <Link
                    href={page.route}
                    className={buttonClasses({ variant: "secondary", size: "sm" })}
                  >
                    Open
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableCard>
    </PageLayout>
  );
}
