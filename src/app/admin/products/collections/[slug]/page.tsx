import { CollectionForm } from "@/components/admin/CollectionForm";

export default async function AdminCollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CollectionForm mode="edit" slugParam={decodeURIComponent(slug)} />;
}
