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
- `src/data/products.ts`: produtos e categorias ilustrativos.
- `src/lib/`: formatação, WhatsApp e ponto de inicialização futuro do Supabase.
- `src/app/globals.css`: identidade visual e estilos responsivos.

Rotas: `/`, `/loja`, `/catalogo` (redireciona à loja), `/produto/[slug]`, `/sacola`, `/nossa-historia`, `/upcycling`, `/sob-medida`, `/personalizacao`, `/contato`, `/perguntas-frequentes`, `/politica-de-privacidade`, `/trocas-e-devolucoes` e `/admin`.

## Sacola e WhatsApp

A sacola grava somente produto, tamanho, cor e quantidade no `localStorage` do navegador. Nome e informações de entrega são usados para compor a mensagem de pedido, não são enviados a um servidor da loja. O checkout abre o WhatsApp comercial informado pela marca; disponibilidade, valor final, frete e prazo precisam ser combinados com o ateliê. Não existe cobrança online.

Os formulários de sob medida e personalização validam os campos obrigatórios no navegador e abrem uma conversa de WhatsApp com os dados inseridos.

## Supabase e administração

O Supabase ainda não foi configurado. Copie `.env.example` para `.env.local` e preencha as credenciais públicas somente após criar o projeto:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

`src/lib/supabase.ts` fornece um cliente que falha explicitamente sem as duas variáveis. Não coloque `service_role` ou outra chave secreta em variáveis `NEXT_PUBLIC_*`.

`/admin` é apenas um aviso de indisponibilidade: não há autenticação, cadastro/edição de produtos ou painel ativo. Não publique operações administrativas até implementar e testar autenticação/autorização real, políticas RLS, armazenamento de imagens e gestão de inventário no Supabase.

## Antes de publicar

Confirme produtos, preços, estoque, medidas, prazos, frete, regras comerciais, textos legais e imagens. O site evita afirmar condições ainda não fornecidas pela marca; as páginas legais atuais são informativas e precisam de revisão adequada antes do lançamento comercial.
