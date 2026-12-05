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
        <h2>Pagamentos e contas</h2>
        <p>Não há pagamento online, criação de conta, autenticação ou painel administrativo ativo nesta versão. A integração com banco de dados e autenticação ainda não foi configurada.</p>
        <h2>Contato</h2>
        <p>Para dúvidas sobre informações enviadas por WhatsApp, fale diretamente com a marca pelo canal indicado na página de contato.</p>
      </article>
    </main>
  );
}
