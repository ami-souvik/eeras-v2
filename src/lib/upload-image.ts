export async function uploadImagesToSupabase(
  files: FileList,
  folder: "products" | "collections" = "products"
): Promise<{ urls: string[]; error?: string }> {
  const formData = new FormData();
  formData.append("folder", folder);
  for (const file of Array.from(files)) {
    formData.append("file", file);
  }

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) {
    return {
      urls: [],
      error: data?.error || "Failed to upload to Supabase Storage.",
    };
  }

  return {
    urls: Array.isArray(data?.urls) ? data.urls : [],
  };
}
