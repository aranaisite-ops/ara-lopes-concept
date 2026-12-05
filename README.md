# Ara Lopes Concept

Loja editorial responsiva em Next.js App Router, React, TypeScript e Tailwind CSS. Os pedidos são encaminhados ao WhatsApp; esta versão não processa pagamentos.

## Executar localmente

Requisitos: Node.js 20.9 ou superior e npm.

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Para validar a versão de produção:

```bash
npm run lint
npx tsc --noEmit
npm run build
npm start
```

## Conteúdo demonstrativo

O catálogo em `src/data/products.ts` contém somente exemplos visuais. Nomes, fotografias, preços, tamanhos, cores e disponibilidade não representam um inventário ou oferta confirmados pela marca. Substitua esses dados por conteúdo aprovado antes de publicar ou aceitar pedidos.

As fotografias editoriais desta primeira versão são carregadas do Unsplash. Troque-as por imagens autorizadas da marca antes do lançamento.

## Estrutura

- `src/app/`: páginas e layouts do App Router.
- `src/components/`: cabeçalho, rodapé, catálogo, produto, sacola e formulário para WhatsApp.
- `src/data/products.ts`: produtos demonstrativos e tipos do catálogo.
- `src/lib/`: acesso ao Supabase, catálogo, autenticação administrativa e cliente oficial da Instagram Platform.
- `supabase/migrations/`: persistência protegida de conexão, publicações, rascunhos e imagens.
- `src/app/globals.css`: identidade visual e estilos responsivos.

Rotas: `/`, `/loja`, `/catalogo` (redireciona à loja), `/produto/[slug]`, `/sacola`, `/nossa-historia`, `/upcycling`, `/sob-medida`, `/personalizacao`, `/contato`, `/perguntas-frequentes`, `/politica-de-privacidade`, `/trocas-e-devolucoes` e `/admin`.

## Sacola e WhatsApp

A sacola grava somente produto, tamanho, cor e quantidade no `localStorage` do navegador. Nome e informações de entrega são usados para compor a mensagem de pedido, não são enviados a um servidor da loja. O checkout abre o WhatsApp comercial informado pela marca; disponibilidade, valor final, frete e prazo precisam ser combinados com o ateliê. Não existe cobrança online.

Os formulários de sob medida e personalização validam os campos obrigatórios no navegador e abrem uma conversa de WhatsApp com os dados inseridos.

## Importar do Instagram e administração

O painel `/admin` usa a API oficial Instagram Platform com Instagram Login. Somente a permissão `instagram_business_basic` é solicitada; a conta precisa ser profissional e deve ser `@aralopesconcept`. Senhas do Instagram nunca são solicitadas nem armazenadas. A sessão administrativa usa uma senha definida no servidor; tokens da Meta são cifrados com AES-256-GCM antes de serem armazenados no Supabase e nunca são enviados ao navegador.

1. Copie `.env.example` para `.env.local` e configure as variáveis do servidor. Gere segredos fortes localmente, por exemplo com `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` para `ADMIN_SESSION_SECRET` e `INSTAGRAM_TOKEN_ENCRYPTION_KEY`. Não compartilhe nem versione `.env.local`.
2. Crie um projeto Supabase, defina `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` e execute `supabase/migrations/202612050001_instagram_importer.sql` no SQL Editor do Supabase. A chave service-role é exclusivamente de servidor.
3. Configure `SITE_URL` com a origem pública exata, por exemplo `https://www.seudominio.com`, sem barra final.
4. No Meta for Developers, crie/configure o produto Instagram API com Instagram Login, preencha `INSTAGRAM_APP_ID`, `INSTAGRAM_APP_SECRET` e uma versão Graph API habilitada em `INSTAGRAM_GRAPH_API_VERSION` (formato `vNN.0`). Cadastre `SITE_URL/api/admin/instagram/callback` como OAuth Redirect URI, exatamente igual no aplicativo e no ambiente.
5. Habilite Business Login, a permissão `instagram_business_basic` e o acesso necessário para a conta profissional da marca. Para uso somente na conta própria/gerenciada, o nível Standard Access normalmente é suficiente; modo Live e App Review/Advanced Access dependem do escopo de usuários e das regras atuais da Meta.
6. Configure `ADMIN_PASSWORD` e `ADMIN_SESSION_SECRET`, reinicie o servidor e entre em `/admin`. Conecte a conta e sincronize as publicações. A conta autorizada deve corresponder a `@aralopesconcept`.
7. (Opcional) Para sugestões de história, configure `OPENAI_API_KEY` e `OPENAI_MODEL`. A chave também permanece somente no servidor. A sugestão usa apenas a legenda, não é publicada automaticamente e deve ser revisada pela proprietária.

O painel importa publicações como rascunhos. Preço, estoque, tamanhos, cores, coleção, categoria e história precisam ser revisados/preenchidos pela proprietária. A ação explícita **Publicar produto** é exigida; produtos publicados passam a integrar a loja, a página individual e a sacola. Publicações duplicadas não substituem produtos existentes. Imagens complementares são enviadas ao bucket público `instagram-products`, criado pela migração. Tokens são renovados no servidor antes de vencer; se a Meta revogar ou expirar a autorização, reconecte a conta.

Use HTTPS em produção e mantenha chaves de serviço, segredo da Meta, segredo de sessão e chave de cifragem em um gerenciador de segredos do provedor. Nunca exponha essas variáveis em `NEXT_PUBLIC_*`. Configure também rate limiting/WAF para tentativas em `/api/admin/login`. O acesso de rede e a política de privacidade da loja devem ser revisados antes do lançamento comercial.

Documentação oficial da Meta: [Business Login para Instagram](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login/) e [visão geral da Instagram Platform](https://developers.facebook.com/documentation/instagram-platform/overview/).

## Antes de publicar

Confirme produtos, preços, estoque, medidas, prazos, frete, regras comerciais, textos legais e imagens. O site evita afirmar condições ainda não fornecidas pela marca; as páginas legais atuais são informativas e precisam de revisão adequada antes do lançamento comercial.
