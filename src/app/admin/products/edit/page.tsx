"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";

function EditProductContent() {
  const searchParams = useSearchParams();
  const sku = searchParams.get("sku");
  return <ProductForm mode="edit" skuParam={sku} />;
}

export default function AdminEditProductPage() {
  return (
    <Suspense
      fallback={
        <div className="zg-card" style={{ padding: "24px", color: "#616161" }}>
          Loading product...
        </div>
      }
    >
      <EditProductContent />
    </Suspense>
  );
}
