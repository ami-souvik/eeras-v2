"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PageSkeleton } from "@polaris-frame/ui";
import { ProductForm } from "@/components/admin/ProductForm";

function EditProductContent() {
  const searchParams = useSearchParams();
  const sku = searchParams.get("sku");
  return <ProductForm mode="edit" skuParam={sku} />;
}

export default function AdminEditProductPage() {
  return (
    <Suspense fallback={<PageSkeleton cards={2} />}>
      <EditProductContent />
    </Suspense>
  );
}
