"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { LEGAL_TABS, LegalTabKey } from "@/data/zeyraglow/legal";
import { SiteHeader } from "./SiteHeader";
import { InnerFooter } from "./SiteFooter";
import "./legal.css";

function normalizeTab(raw: string | null): LegalTabKey {
  if (raw === "privacy" || raw === "terms" || raw === "shipping") {
    return raw;
  }
  return "shipping";
}

export function LegalPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeKey = normalizeTab(searchParams.get("tab"));
  const activeTab =
    LEGAL_TABS.find((t) => t.key === activeKey) ?? LEGAL_TABS[0];

  function handleSelectTab(key: LegalTabKey) {
    router.replace(`/legal?tab=${key}`, { scroll: false });
  }

  return (
    <div className="zg-legal-page">
      <SiteHeader mode="sticky" />

      <main id="content" className="zg-legal-main">
        <div className="zg-outer-section">
          <div className="zg-inner-section zg-legal-container">
            <div
              className="zg-legal-tabs"
              role="tablist"
              aria-label="Legal sections"
            >
              {LEGAL_TABS.map((tab) => {
                const isSelected = tab.key === activeTab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    id={`tab-${tab.key}`}
                    aria-selected={isSelected}
                    aria-controls={`tabpanel-${tab.key}`}
                    className={`zg-body zg-legal-tab${
                      isSelected ? " is-selected" : ""
                    }`}
                    onClick={() => handleSelectTab(tab.key)}
                  >
                    {tab.labelLines.map((line, idx) => (
                      <span key={idx}>{line}</span>
                    ))}
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              id={`tabpanel-${activeTab.key}`}
              aria-labelledby={`tab-${activeTab.key}`}
              className="zg-legal-content"
            >
              {activeTab.sections.map((section, idx) => (
                <div key={`${activeTab.key}-${idx}`} className="zg-legal-row">
                  {section.heading ? (
                    <h3 className="zg-body zg-legal-row-heading">
                      {section.heading}
                    </h3>
                  ) : null}
                  <div className="zg-legal-row-copy">
                    {section.paragraphs.map((paragraph, pIdx) => (
                      <p key={pIdx} className="zg-body">
                        {paragraph}
                      </p>
                    ))}
                    {section.emailLink ? (
                      <p className="zg-body">
                        <a
                          href={`mailto:${section.emailLink}`}
                          className="zg-legal-email-link"
                        >
                          {section.emailLink}
                        </a>
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <InnerFooter />
    </div>
  );
}
