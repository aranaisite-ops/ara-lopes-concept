import { NextResponse } from "next/server";
import { assertSameOrigin, isAdminAuthenticated } from "@/lib/admin-auth";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sessão administrativa inválida." }, { status: 401 });
  }

  try {
    assertSameOrigin(request);
    const apiKey = process.env.OPENAI_API_KEY;
    const model = process.env.OPENAI_MODEL;
    if (!apiKey || !model) {
      return NextResponse.json(
        { error: "Configure OPENAI_API_KEY e OPENAI_MODEL no servidor para habilitar a assistência de IA." },
        { status: 503 },
      );
    }

    const body: unknown = await request.json();
    const caption =
      typeof body === "object" && body !== null && "caption" in body && typeof body.caption === "string"
        ? body.caption.trim()
        : "";
    if (!caption || caption.length > 5000) {
      return NextResponse.json({ error: "A publicação precisa ter uma legenda de até 5.000 caracteres." }, { status: 400 });
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        instructions:
          "Escreva uma breve história editorial em português do Brasil para uma peça de moda. Use somente fatos explicitamente presentes na legenda fornecida. Não deduza nem invente materiais, modelagem, cores, tamanhos, técnicas, disponibilidade, origem ou outros atributos. Se a legenda não trouxer fatos sobre a peça, produza uma apresentação neutra baseada apenas nas palavras e no sentimento explicitamente descritos, sem acrescentar características. Não repita hashtags nem alegações promocionais não verificáveis.",
        input: caption,
        max_output_tokens: 180,
      }),
    });
    const result: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      console.error("A assistência editorial de IA retornou uma falha.", response.status);
      return NextResponse.json({ error: "Não foi possível gerar a história editorial agora." }, { status: 502 });
    }

    const text =
      typeof result === "object" &&
      result !== null &&
      "output" in result &&
      Array.isArray(result.output)
        ? result.output
            .flatMap((item) =>
              item && typeof item === "object" && "content" in item && Array.isArray(item.content)
                ? item.content
                : [],
            )
            .map((item) =>
              item && typeof item === "object" && "text" in item && typeof item.text === "string"
                ? item.text
                : "",
            )
            .filter(Boolean)
            .join("\n")
            .trim()
        : "";
    if (!text) {
      return NextResponse.json({ error: "A IA não retornou uma história editorial utilizável." }, { status: 502 });
    }
    return NextResponse.json({ story: text });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível gerar a história editorial.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
