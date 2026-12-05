import Link from "next/link";
import {
  Badge,
  buttonClasses,
  Card,
  PageLayout,
  StoreIcon,
} from "@polaris-frame/ui";

export default function AdminOnlineStorePage() {
  return (
    <PageLayout
      icon={<StoreIcon size={18} />}
      title="Online Store"
      actions={
        <Link href="/" className={buttonClasses({ variant: "primary" })}>
          View your online store
        </Link>
      }
    >
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge tone="success" className="mb-2">
              Current theme
            </Badge>
            <h2 className="m-0 mb-1 text-base font-semibold text-[#101010]">
              Eeras Editorial v2.0
            </h2>
            <p className="m-0 text-[13px] text-[#616161]">
              TikTok Sans &amp; Outfit typography · Moroccan Nila story scroll ·
              Live slide-over Cart Drawer
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/" className={buttonClasses({ variant: "secondary" })}>
              Homepage
            </Link>
            <Link
              href="/our-story"
              className={buttonClasses({ variant: "secondary" })}
            >
              Our story
            </Link>
            <Link
              href="/shop"
              className={buttonClasses({ variant: "secondary" })}
            >
              Shop
            </Link>
          </div>
        </div>
      </Card>

      <Card padded={false} className="overflow-hidden">
        <div className="border-b border-black/8 px-4 py-3 text-[12.5px] font-medium text-[#616161]">
          Live storefront preview
        </div>
        <iframe
          src="/"
          title="Eeras storefront preview"
          className="block h-[540px] w-full border-0"
        />
      </Card>
    </PageLayout>
  );
}
