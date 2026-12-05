import type { Metadata } from "next";
import { PageHeading } from "@/components/page-heading";

export const metadata: Metadata = { title: "Política de privacidade" };

export default function PrivacyPolicyPage() {
  return (
    <main className="page-shell">
      <PageHeading eyebrow="INFORMAÇÕES IMPORTANTES" title="Privacidade." copy="Como esta versão da loja trata as informações que você escolhe compartilhar." />
      <article className="legal-content content-wrap">
        <p className="legal-note">Esta página descreve o funcionamento atual do site. A marca deve revisar e complementar este texto antes de iniciar vendas ou novos tratamentos de dados.</p>
        <h2>Dados enviados pelo site</h2>
        <p>Os campos preenchidos na sacola e nos formulários de solicitação são usados para montar uma mensagem e encaminhá-la ao WhatsApp comercial da Ara Lopes Concept. O site não envia esses formulários a um servidor próprio nem mantém cadastro de clientes.</p>
        <h2>Armazenamento da sacola</h2>
        <p>Os produtos escolhidos na sacola são guardados no armazenamento local do navegador para que permaneçam disponíveis entre visitas. Você pode removê-los pela própria sacola ou apagar os dados do navegador.</p>
        <h2>Serviços externos</h2>
        <p>Ao seguir para o WhatsApp ou Instagram, você passa a utilizar os serviços e as políticas desses provedores. Imagens editoriais desta versão são carregadas do serviço Unsplash.</p>
        <h2>Importação e painel administrativo</h2>
        <p>A área administrativa é protegida por autenticação e acessível somente à equipe autorizada. Quando a proprietária conecta a conta profissional do Instagram, a loja consulta publicações disponibilizadas pela API oficial da Meta. A loja não solicita nem armazena a senha do Instagram. Tokens de acesso são mantidos no servidor, cifrados antes do armazenamento, e usados para consultar as publicações e renovar a autorização.</p>
        <p>Legendas, identificadores, links, datas e imagens de publicações selecionadas podem ser armazenados no Supabase da loja para criar rascunhos de produtos. Fotografias complementares e imagens aprovadas para produtos são guardadas no armazenamento de imagens do projeto. Rascunhos não são publicados sem confirmação da proprietária. A assistência editorial opcional envia a legenda informada ao provedor de IA configurado no servidor e a sugestão deve ser revisada antes de uso.</p>
        <h2>Pagamentos</h2>
        <p>Não há pagamento online. A sacola encaminha uma solicitação de pedido ao WhatsApp comercial para confirmação direta com o ateliê.</p>
        <h2>Contato</h2>
        <p>Para dúvidas sobre informações enviadas por WhatsApp, fale diretamente com a marca pelo canal indicado na página de contato.</p>
      </article>
    </main>
  );
}
