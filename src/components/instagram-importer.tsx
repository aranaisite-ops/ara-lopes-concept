"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { categories } from "@/data/products";
import { formatCurrency } from "@/lib/format";

type InstagramMediaItem = {
  id: string;
  draft_id: string;
  media_id: string;
  caption: string;
  media_type: string;
  media_url: string | null;
  thumbnail_url: string | null;
  permalink: string;
  published_at: string;
  children: { id?: string; media_type?: string; media_url?: string; thumbnail_url?: string }[];
  status: "available" | "draft" | "published";
  product_json: Record<string, unknown>;
};

type DashboardData = {
  configured: boolean;
  instagramConfigured: boolean;
  connection: { username: string; expiresAt: string; expired: boolean } | null;
  media: InstagramMediaItem[];
  metrics: { available: number; imported: number; drafts: number; published: number };
};

type ProductForm = {
  name: string;
  story: string;
  price: string;
  sizes: string;
  colors: string;
  stock: string;
  collection: string;
  category: string;
  additionalImages: string[];
};

const emptyProduct: ProductForm = {
  name: "",
  story: "",
  price: "",
  sizes: "",
  colors: "",
  stock: "",
  collection: "",
  category: "",
  additionalImages: [],
};

const authorizationMessages: Record<string, string> = {
  connected: "Conta @aralopesconcept conectada com sucesso.",
  cancelled: "A autorização do Instagram foi cancelada.",
  failed: "Não foi possível concluir a conexão. Verifique a configuração do Meta for Developers.",
  "invalid-state": "A solicitação de conexão expirou. Tente novamente.",
  login: "Entre novamente para conectar a conta.",
  configuration: "A configuração da integração está incompleta.",
};

function mediaPreview(media: InstagramMediaItem) {
  if (media.media_type === "VIDEO") return media.thumbnail_url ?? media.media_url;
  return media.media_url ?? media.thumbnail_url;
}

function splitOptions(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

async function readResponse(response: Response) {
  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof result === "object" && result !== null && "error" in result && typeof result.error === "string"
        ? result.error
        : "Não foi possível concluir a operação.";
    throw new Error(message);
  }
  return result as Record<string, unknown>;
}

export function InstagramImporter({
  authorizationResult,
}: {
  authorizationResult?: string;
}) {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeDraftId, setActiveDraftId] = useState("");
  const [product, setProduct] = useState<ProductForm>(emptyProduct);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [storyPending, setStoryPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(authorizationMessages[authorizationResult ?? ""] ?? "");

  const activeMedia = dashboard?.media.find((item) => item.draft_id === activeDraftId);
  const availableMedia = useMemo(
    () => dashboard?.media.filter((item) => item.status === "available") ?? [],
    [dashboard],
  );

  async function refreshDashboard() {
    const response = await fetch("/api/admin/instagram", { cache: "no-store" });
    const data = await readResponse(response);
    setDashboard(data as unknown as DashboardData);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/instagram", { cache: "no-store" })
      .then(readResponse)
      .then((data) => {
        if (active) setDashboard(data as unknown as DashboardData);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Não foi possível carregar o painel.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function setSelected(mediaId: string, selected: boolean) {
    setSelectedIds((current) =>
      selected ? [...new Set([...current, mediaId])] : current.filter((id) => id !== mediaId),
    );
  }

  async function importSelected() {
    setPending(true);
    setError("");
    setNotice("");
    let importedCount = 0;
    try {
      let firstDraftId = "";
      for (const mediaId of selectedIds) {
        const result = await readResponse(
          await fetch("/api/admin/instagram", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "create-draft", mediaId }),
          }),
        );
        importedCount += 1;
        if (!firstDraftId && typeof result.id === "string") firstDraftId = result.id;
      }
      setSelectedIds([]);
      await refreshDashboard();
      if (firstDraftId) setActiveDraftId(firstDraftId);
      setNotice("Publicação importada como rascunho. Complete os dados antes de publicar.");
    } catch (importError) {
      setSelectedIds([]);
      const message = importError instanceof Error ? importError.message : "Não foi possível importar as publicações.";
      let refreshMessage = "";
      try {
        await refreshDashboard();
      } catch {
        refreshMessage = " Não foi possível atualizar a lista; recarregue o painel.";
      }
      setError(importedCount
        ? `${importedCount} rascunho(s) foram criados antes da falha. ${message}${refreshMessage}`
        : `${message}${refreshMessage}`);
    } finally {
      setPending(false);
    }
  }

  async function synchronize() {
    setPending(true);
    setError("");
    setNotice("");
    try {
      const result = await readResponse(
        await fetch("/api/admin/instagram", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "sync" }),
        }),
      );
      await refreshDashboard();
      setNotice(`${String(result.fetched)} publicações consultadas; ${String(result.added)} novas.`);
    } catch (syncError) {
      setError(syncError instanceof Error ? syncError.message : "Não foi possível sincronizar as publicações.");
    } finally {
      setPending(false);
    }
  }

  function openDraft(media: InstagramMediaItem) {
    setActiveDraftId(media.draft_id);
    setError("");
    setNotice("");
    const saved = media.product_json;
    setProduct({
      name: typeof saved.name === "string" ? saved.name : "",
      story: typeof saved.story === "string" ? saved.story : "",
      price: typeof saved.price === "number" ? String(saved.price) : "",
      sizes: Array.isArray(saved.sizes) ? saved.sizes.join(", ") : "",
      colors: Array.isArray(saved.colors) ? saved.colors.join(", ") : "",
      stock: typeof saved.stock === "number" ? String(saved.stock) : "",
      collection: typeof saved.collection === "string" ? saved.collection : "",
      category: typeof saved.category === "string" ? saved.category : "",
      additionalImages: Array.isArray(saved.additionalImages)
        ? saved.additionalImages.filter((image): image is string => typeof image === "string")
        : [],
    });
  }

  function productPayload() {
    const price = product.price.trim() ? Number(product.price.replace(",", ".")) : null;
    const stock = product.stock.trim() ? Number(product.stock) : null;
    return {
      name: product.name,
      story: product.story,
      price: price !== null && Number.isFinite(price) ? price : null,
      sizes: splitOptions(product.sizes),
      colors: splitOptions(product.colors),
      stock: stock !== null && Number.isInteger(stock) ? stock : null,
      collection: product.collection,
      category: product.category,
      additionalImages: product.additionalImages,
    };
  }

  async function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeDraftId) return;
    setPending(true);
    setError("");
    setNotice("");
    try {
      await readResponse(
        await fetch("/api/admin/instagram", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "save", id: activeDraftId, product: productPayload() }),
        }),
      );
      if (newImages.length) {
        const imageForm = new FormData();
        imageForm.set("draftId", activeDraftId);
        newImages.forEach((file) => imageForm.append("files", file));
        const upload = await readResponse(
          await fetch("/api/admin/instagram/images", { method: "POST", body: imageForm }),
        );
        const uploadedImages = upload.images;
        if (Array.isArray(uploadedImages)) {
          const uploadedUrls = uploadedImages.filter(
            (image: unknown): image is string => typeof image === "string",
          );
          setProduct((current) => ({
            ...current,
            additionalImages: [...current.additionalImages, ...uploadedUrls],
          }));
        }
        setNewImages([]);
      }
      await refreshDashboard();
      setNotice("Rascunho salvo. Ele ainda não está visível na loja.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Não foi possível salvar o rascunho.");
    } finally {
      setPending(false);
    }
  }

  async function publishDraft() {
    if (!activeDraftId || !window.confirm("Publicar este produto na loja? Essa ação torna o produto visível para clientes.")) {
      return;
    }
    setPending(true);
    setError("");
    setNotice("");
    try {
      await readResponse(
        await fetch("/api/admin/instagram", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "publish", id: activeDraftId, product: productPayload() }),
        }),
      );
      setActiveDraftId("");
      setProduct(emptyProduct);
      await refreshDashboard();
      setNotice("Produto publicado na loja.");
    } catch (publishError) {
      setError(publishError instanceof Error ? publishError.message : "Não foi possível publicar o produto.");
    } finally {
      setPending(false);
    }
  }

  async function createStory() {
    if (!activeMedia?.caption) {
      setError("Esta publicação não tem legenda para ajudar a criar a história.");
      return;
    }
    setStoryPending(true);
    setError("");
    try {
      const result = await readResponse(
        await fetch("/api/admin/instagram/story", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ caption: activeMedia.caption }),
        }),
      );
      if (typeof result.story !== "string") throw new Error("A IA não retornou uma história.");
      setProduct((current) => ({ ...current, story: result.story as string }));
      setNotice("Sugestão gerada a partir da legenda. Revise e edite antes de salvar.");
    } catch (storyError) {
      setError(storyError instanceof Error ? storyError.message : "Não foi possível criar a história.");
    } finally {
      setStoryPending(false);
    }
  }

  async function disconnect() {
    if (!window.confirm("Desconectar a conta do Instagram? Os rascunhos existentes serão preservados.")) return;
    setPending(true);
    setError("");
    try {
      await readResponse(await fetch("/api/admin/instagram", { method: "DELETE" }));
      await refreshDashboard();
      setNotice("Conta desconectada. Rascunhos e produtos existentes foram preservados.");
    } catch (disconnectError) {
      setError(disconnectError instanceof Error ? disconnectError.message : "Não foi possível desconectar a conta.");
    } finally {
      setPending(false);
    }
  }

  async function logout() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/admin");
      router.refresh();
    }
  }

  const metrics = dashboard?.metrics ?? { available: 0, imported: 0, drafts: 0, published: 0 };

  return (
    <main className="page-shell admin-page">
      <section className="admin-heading content-wrap">
        <div>
          <p className="eyebrow">ARA LOPES CONCEPT · PAINEL</p>
          <h1>Importar do <em>Instagram.</em></h1>
          <p>Selecione publicações autorizadas, edite os dados e revise cada produto antes de publicar.</p>
        </div>
        <button type="button" className="text-button" onClick={logout}>Sair do painel</button>
      </section>

      {authorizationResult && <p className="admin-feedback content-wrap" role="status">{notice}</p>}
      {error && <p className="admin-feedback admin-feedback-error content-wrap" role="alert">{error}</p>}
      {notice && !authorizationResult && <p className="admin-feedback content-wrap" role="status">{notice}</p>}

      <section className="admin-metrics content-wrap" aria-label="Indicadores do importador">
        <article><span>Publicações disponíveis</span><strong>{metrics.available}</strong></article>
        <article><span>Publicações importadas</span><strong>{metrics.imported}</strong></article>
        <article><span>Produtos em rascunho</span><strong>{metrics.drafts}</strong></article>
        <article><span>Produtos publicados</span><strong>{metrics.published}</strong></article>
      </section>

      {loading ? (
        <p className="content-wrap">Carregando publicações...</p>
      ) : !dashboard?.configured ? (
        <section className="admin-setup-note content-wrap">
          <h2>Configuração pendente</h2>
          <p>Para habilitar a importação, configure o Supabase no servidor e aplique a migração de banco de dados indicada no README.</p>
        </section>
      ) : (
        <>
          <section className="admin-connection content-wrap">
            {dashboard.connection ? (
              <>
                <p>
                  Conta conectada: <strong>@{dashboard.connection.username}</strong>
                  {" · "}
                  {dashboard.connection.expired
                    ? "autorização expirada"
                    : `token válido até ${new Date(dashboard.connection.expiresAt).toLocaleDateString("pt-BR")}`}
                </p>
                <div className="admin-connection-actions">
                  {dashboard.instagramConfigured && (
                    <>
                      <button type="button" className="button button-dark" onClick={synchronize} disabled={pending || dashboard.connection.expired}>
                        {pending ? "Aguarde..." : "Sincronizar publicações"}
                      </button>
                      <a className="underlined-link" href="/api/admin/instagram/connect">Reconectar Instagram</a>
                    </>
                  )}
                  <button type="button" className="text-button" onClick={disconnect} disabled={pending}>Desconectar</button>
                </div>
              </>
            ) : (
              dashboard.instagramConfigured ? (
                <>
                  <p>Conecte a conta profissional <strong>@aralopesconcept</strong> pela autorização oficial do Instagram.</p>
                  <a className="button button-dark" href="/api/admin/instagram/connect">Conectar Instagram</a>
                </>
              ) : (
                <p>Configure as credenciais do Meta for Developers no servidor para conectar o Instagram.</p>
              )
            )}
          </section>

          {dashboard.connection && dashboard.instagramConfigured && (
            <section className="instagram-import-section content-wrap">
              <div className="admin-section-heading">
                <div>
                  <p className="eyebrow">PUBLICAÇÕES DA CONTA</p>
                  <h2>Escolha o que importar.</h2>
                </div>
                {selectedIds.length > 0 && (
                  <button type="button" className="button button-dark" onClick={importSelected} disabled={pending}>
                    {pending ? "Importando..." : `Criar ${selectedIds.length} rascunho${selectedIds.length === 1 ? "" : "s"}`}
                  </button>
                )}
              </div>

              {availableMedia.length === 0 ? (
                <p className="admin-empty">Nenhuma publicação disponível. Sincronize a conta para consultar os posts recentes.</p>
              ) : (
                <div className="instagram-media-grid">
                  {dashboard.media.map((media) => {
                    const preview = mediaPreview(media);
                    return (
                      <article className={`instagram-media-card ${media.status}`} key={media.draft_id}>
                        <div className="instagram-media-image">
                          {media.media_type === "VIDEO" && media.media_url ? (
                            <video
                              src={media.media_url}
                              poster={media.thumbnail_url ?? undefined}
                              controls
                              playsInline
                              preload="metadata"
                              aria-label={`Vídeo publicado em ${new Date(media.published_at).toLocaleDateString("pt-BR")}`}
                            />
                          ) : preview ? (
                            <Image src={preview} alt="" fill sizes="(max-width: 700px) 50vw, 25vw" unoptimized />
                          ) : <span>Prévia indisponível</span>}
                          {media.media_type === "VIDEO" && <span className="instagram-video-tag">VÍDEO</span>}
                        </div>
                        <div className="instagram-media-copy">
                          <div className="instagram-media-meta">
                            <span>{new Date(media.published_at).toLocaleDateString("pt-BR")}</span>
                            <a href={media.permalink} target="_blank" rel="noreferrer">Ver publicação ↗</a>
                          </div>
                          <p>{media.caption || "Publicação sem legenda."}</p>
                          {media.status === "available" ? (
                            <label className="instagram-select">
                              <input
                                type="checkbox"
                                checked={selectedIds.includes(media.media_id)}
                                onChange={(event) => setSelected(media.media_id, event.target.checked)}
                              />
                              Selecionar publicação
                            </label>
                          ) : (
                            <div className="instagram-card-status">
                              <span>{media.status === "draft" ? "RASCUNHO" : "PUBLICADO"}</span>
                              {media.status === "draft" && (
                                <button type="button" className="text-button" onClick={() => openDraft(media)}>Editar</button>
                              )}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {(!dashboard.connection || !dashboard.instagramConfigured) &&
            dashboard.media.some((media) => media.status === "draft") && (
              <section className="instagram-import-section content-wrap">
                <div className="admin-section-heading">
                  <div>
                    <p className="eyebrow">PRODUTOS SALVOS</p>
                    <h2>Rascunhos para revisar.</h2>
                  </div>
                </div>
                <div className="instagram-media-grid">
                  {dashboard.media.filter((media) => media.status === "draft").map((media) => (
                    <article className="instagram-media-card draft" key={media.draft_id}>
                      <div className="instagram-media-image">
                        {mediaPreview(media) && <Image src={mediaPreview(media)!} alt="" fill sizes="(max-width: 700px) 50vw, 25vw" unoptimized />}
                      </div>
                      <div className="instagram-media-copy">
                        <div className="instagram-media-meta">
                          <span>{new Date(media.published_at).toLocaleDateString("pt-BR")}</span>
                          <a href={media.permalink} target="_blank" rel="noreferrer">Ver publicação ↗</a>
                        </div>
                        <p>{media.caption || "Publicação sem legenda."}</p>
                        <div className="instagram-card-status">
                          <span>RASCUNHO</span>
                          <button type="button" className="text-button" onClick={() => openDraft(media)}>Editar</button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

          {activeMedia && activeMedia.status === "draft" && (
            <section className="instagram-editor content-wrap">
              <div className="admin-section-heading">
                <div>
                  <p className="eyebrow">EDIÇÃO MANUAL · RASCUNHO</p>
                  <h2>Revise antes de publicar.</h2>
                </div>
                <a href={activeMedia.permalink} target="_blank" rel="noreferrer" className="underlined-link">Publicação original ↗</a>
              </div>
              <div className="instagram-editor-source">
                {mediaPreview(activeMedia) && (
                  <Image src={mediaPreview(activeMedia)!} alt="" width={140} height={175} unoptimized />
                )}
                <div>
                  <p className="eyebrow">LEGENDA ORIGINAL</p>
                  <p>{activeMedia.caption || "Esta publicação não tem legenda."}</p>
                </div>
              </div>
              <form className="instagram-product-form" onSubmit={saveDraft}>
                <label>
                  Nome comercial
                  <input value={product.name} maxLength={120} onChange={(event) => setProduct({ ...product, name: event.target.value })} />
                </label>
                <label>
                  História editorial da peça
                  <textarea rows={5} maxLength={1500} value={product.story} onChange={(event) => setProduct({ ...product, story: event.target.value })} />
                  <button type="button" className="text-button" onClick={createStory} disabled={storyPending || !activeMedia.caption}>
                    {storyPending ? "Criando sugestão..." : "Sugerir história com IA"}
                  </button>
                </label>
                <div className="instagram-form-row">
                  <label>
                    Preço (R$)
                    <input type="number" min="0.01" step="0.01" value={product.price} onChange={(event) => setProduct({ ...product, price: event.target.value })} />
                  </label>
                  <label>
                    Estoque
                    <input type="number" min="0" step="1" value={product.stock} onChange={(event) => setProduct({ ...product, stock: event.target.value })} />
                  </label>
                </div>
                <div className="instagram-form-row">
                  <label>
                    Tamanhos (separados por vírgula)
                    <input value={product.sizes} placeholder="Preencha conforme a peça" onChange={(event) => setProduct({ ...product, sizes: event.target.value })} />
                  </label>
                  <label>
                    Cores (separadas por vírgula)
                    <input value={product.colors} placeholder="Preencha conforme a peça" onChange={(event) => setProduct({ ...product, colors: event.target.value })} />
                  </label>
                </div>
                <div className="instagram-form-row">
                  <label>
                    Coleção
                    <input list="instagram-collections" value={product.collection} placeholder="Selecione ou informe a coleção" onChange={(event) => setProduct({ ...product, collection: event.target.value })} />
                    <datalist id="instagram-collections">
                      {categories.map((category) => <option value={category.name} key={category.slug} />)}
                    </datalist>
                  </label>
                  <label>
                    Categoria
                    <select value={product.category} onChange={(event) => setProduct({ ...product, category: event.target.value })}>
                      <option value="">Selecione uma categoria</option>
                      {categories.map((category) => <option value={category.slug} key={category.slug}>{category.name}</option>)}
                    </select>
                  </label>
                </div>
                <label>
                  Fotografias complementares (JPG, PNG ou WEBP; até 4 imagens de 5 MB)
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setNewImages(Array.from(event.target.files ?? []).slice(0, 4))} />
                </label>
                {product.additionalImages.length > 0 && (
                  <div className="instagram-added-image-list">
                    <span>Fotografias complementares anexadas</span>
                    {product.additionalImages.map((image, index) => (
                      <div key={image}>
                        <a href={image} target="_blank" rel="noreferrer">Fotografia {index + 1}</a>
                        <button
                          type="button"
                          className="text-button"
                          onClick={() => setProduct((current) => ({
                            ...current,
                            additionalImages: current.additionalImages.filter((entry) => entry !== image),
                          }))}
                        >Remover</button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="instagram-editor-actions">
                  <button type="submit" className="button button-outline" disabled={pending}>
                    {pending ? "Salvando..." : "Salvar rascunho"}
                  </button>
                  <button type="button" className="button button-dark" disabled={pending} onClick={publishDraft}>
                    {pending ? "Aguarde..." : "Publicar produto"}
                  </button>
                </div>
                <p className="admin-publish-reminder">A publicação na loja só acontece após sua confirmação no botão “Publicar produto”.</p>
                {product.price && Number.isFinite(Number(product.price)) && (
                  <span className="admin-price-preview">Prévia do valor informado: {formatCurrency(Number(product.price))}</span>
                )}
              </form>
            </section>
          )}
        </>
      )}
    </main>
  );
}
