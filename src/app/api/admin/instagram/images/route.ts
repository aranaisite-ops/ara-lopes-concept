import { NextResponse } from "next/server";
import { assertSameOrigin, isAdminAuthenticated } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

const imageTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);
const maximumImageSize = 5 * 1024 * 1024;
const maximumAdditionalImages = 4;

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sessão administrativa inválida." }, { status: 401 });
  }

  try {
    assertSameOrigin(request);
    const formData = await request.formData();
    const draftId = formData.get("draftId");
    const files = formData.getAll("files");
    if (typeof draftId !== "string" || files.length === 0 || files.length > maximumAdditionalImages) {
      return NextResponse.json({ error: "Selecione de uma a quatro fotografias para anexar." }, { status: 400 });
    }

    const client = createSupabaseAdminClient();
    const { data: draft, error: lookupError } = await client
      .from("instagram_imports")
      .select("id,media_id,status,product_json")
      .eq("id", draftId)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (!draft || draft.status !== "draft") {
      return NextResponse.json({ error: "As fotografias só podem ser anexadas a um rascunho." }, { status: 409 });
    }

    const currentProduct = (draft.product_json ?? {}) as Record<string, unknown>;
    const currentImages = Array.isArray(currentProduct.additionalImages)
      ? currentProduct.additionalImages.filter((value): value is string => typeof value === "string")
      : [];
    if (currentImages.length + files.length > maximumAdditionalImages) {
      return NextResponse.json({ error: "O produto pode ter no máximo quatro fotografias complementares." }, { status: 400 });
    }

    const addedImages: string[] = [];
    for (const [index, entry] of files.entries()) {
      if (!(entry instanceof File)) {
        return NextResponse.json({ error: "O arquivo enviado não é uma fotografia válida." }, { status: 400 });
      }
      const extension = imageTypes.get(entry.type);
      if (!extension || entry.size <= 0 || entry.size > maximumImageSize) {
        return NextResponse.json({ error: "Use fotografias JPG, PNG ou WEBP com até 5 MB cada." }, { status: 400 });
      }
      const path = `${draft.media_id}/complementar-${crypto.randomUUID()}-${index}.${extension}`;
      const { error } = await client.storage
        .from("instagram-products")
        .upload(path, Buffer.from(await entry.arrayBuffer()), {
          contentType: entry.type,
          upsert: false,
        });
      if (error) throw error;
      const { data } = client.storage.from("instagram-products").getPublicUrl(path);
      addedImages.push(data.publicUrl);
    }

    const { error: updateError } = await client
      .from("instagram_imports")
      .update({
        product_json: { ...currentProduct, additionalImages: [...currentImages, ...addedImages] },
        updated_at: new Date().toISOString(),
      })
      .eq("id", draft.id)
      .eq("status", "draft");
    if (updateError) throw updateError;

    return NextResponse.json({ images: addedImages });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível enviar as fotografias.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
