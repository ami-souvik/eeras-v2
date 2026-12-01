import type { Metadata } from "next";
import { Suspense } from "react";
import { LegalPage } from "@/components/sites/zeyraglow/LegalPage";

export const metadata: Metadata = {
  title: "Legal — Zeyra Glow",
  description: "Shipping & returns, Privacy policy, and Terms & conditions for Zeyra Glow.",
};

export default function LegalRoute() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#fff" }} />}>
      <LegalPage />
    </Suspense>
  );
}
