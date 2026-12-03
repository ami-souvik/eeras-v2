"use client";

import {
  VariantsSection as PolarisVariantsSection,
  type ProductOption,
  type ProductVariantInput,
} from "@polaris-frame/ui/commerce";
import { uploadImagesToSupabase } from "@/lib/upload-image";

interface VariantsSectionProps {
  options: ProductOption[];
  variants: ProductVariantInput[];
  basePrice: number;
  baseSku: string;
  baseInventory: number;
  onChange: (options: ProductOption[], variants: ProductVariantInput[]) => void;
}

export function VariantsSection(props: VariantsSectionProps) {
  return (
    <PolarisVariantsSection
      {...props}
      currencySymbol="AED"
      locationName="Shop location"
      onUploadImage={async (file) => {
        const dt = new DataTransfer();
        dt.items.add(file);
        const { urls } = await uploadImagesToSupabase(dt.files, "products");
        return urls[0];
      }}
    />
  );
}
