"use client";

import { useState } from "react";
import {
  Button,
  Card,
  Field,
  Input,
  PageLayout,
  SettingsIcon,
  StatusPill,
  TableTab,
} from "@polaris-frame/ui";

type SettingsSection =
  | "General"
  | "Shipping and delivery"
  | "Payments"
  | "Policies"
  | "Users";

const SETTINGS_TABS: SettingsSection[] = [
  "General",
  "Shipping and delivery",
  "Payments",
  "Policies",
  "Users",
];

export default function AdminSettingsPage() {
  const [active, setActive] = useState<SettingsSection>("General");
  const [storeName, setStoreName] = useState("Eeras");
  const [contactEmail, setContactEmail] = useState("info@eeras.com");
  const [savedNotice, setSavedNotice] = useState(false);

  return (
    <PageLayout
      icon={<SettingsIcon size={18} />}
      title="Settings"
      actions={<StatusPill dot="green">eeras.com</StatusPill>}
    >
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[220px_minmax(0,1fr)]">
        <Card className="p-2" aria-label="Settings categories">
          <nav className="flex flex-col gap-1">
            {SETTINGS_TABS.map((tab) => (
              <TableTab
                key={tab}
                active={active === tab}
                onClick={() => setActive(tab)}
                className="w-full px-2.5 py-2 text-left"
              >
                {tab}
              </TableTab>
            ))}
          </nav>
        </Card>

        <Card className="flex flex-col gap-4">
          {active === "General" ? (
            <>
              <h2 className="m-0 text-base font-semibold text-[#101010]">
                Store details
              </h2>
              <Field label="Store name" htmlFor="store-name">
                <Input
                  id="store-name"
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                />
              </Field>
              <Field label="Contact email" htmlFor="contact-email">
                <Input
                  id="contact-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </Field>
              <div className="text-[12.5px] text-[#616161]">
                <strong>Store defaults:</strong> United Arab Emirates Dirham
                (AED) · Dubai / UAE timezone
              </div>
              <div className="flex items-center gap-2.5">
                <Button
                  variant="primary"
                  onClick={() => {
                    setSavedNotice(true);
                    setTimeout(() => setSavedNotice(false), 2000);
                  }}
                >
                  Save changes
                </Button>
                {savedNotice ? (
                  <span className="text-xs font-medium text-[#136835]">
                    Saved locally
                  </span>
                ) : null}
              </div>
            </>
          ) : active === "Shipping and delivery" ? (
            <>
              <h2 className="m-0 text-base font-semibold text-[#101010]">
                UAE Courier Rates
              </h2>
              <p className="m-0 text-[13px] text-[#616161]">
                Standard delivery across all 7 Emirates: <strong>AED 17</strong>
              </p>
              <p className="m-0 text-[13px] text-[#616161]">
                Complimentary UAE delivery threshold: <strong>AED 199+</strong>
              </p>
            </>
          ) : active === "Payments" ? (
            <>
              <h2 className="m-0 text-base font-semibold text-[#101010]">
                Payments
              </h2>
              <p className="m-0 text-[13px] text-[#616161]">
                Accepted methods configured for AED checkout: Visa, Mastercard,
                Apple Pay, and Cash on Delivery (UAE).
              </p>
            </>
          ) : active === "Policies" ? (
            <>
              <h2 className="m-0 text-base font-semibold text-[#101010]">
                Store Policies
              </h2>
              <p className="m-0 text-[13px] text-[#616161]">
                Synced with{" "}
                <code className="rounded bg-[#f2f2f2] px-1 py-0.5 text-xs">
                  /legal?tab=shipping
                </code>
                ,{" "}
                <code className="rounded bg-[#f2f2f2] px-1 py-0.5 text-xs">
                  /legal?tab=privacy
                </code>
                , and{" "}
                <code className="rounded bg-[#f2f2f2] px-1 py-0.5 text-xs">
                  /legal?tab=terms
                </code>
                .
              </p>
            </>
          ) : (
            <>
              <h2 className="m-0 text-base font-semibold text-[#101010]">
                Users &amp; Permissions
              </h2>
              <p className="m-0 text-[13px] text-[#616161]">
                Store Owner: Souvik Dey (dsouvik141@gmail.com)
              </p>
            </>
          )}
        </Card>
      </div>
    </PageLayout>
  );
}
