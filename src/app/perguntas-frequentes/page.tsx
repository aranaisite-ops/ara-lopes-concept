import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading } from "@/components/page-heading";

export const metadata: Metadata = { title: "Perguntas frequentes" };

const questions = [
  {
    question: "Os produtos e preços do site já estão disponíveis para compra?",
    answer: "Não. O catálogo atual contém exemplos demonstrativos para apresentar a experiência da loja. Produtos, preços, tamanhos e disponibilidade reais precisam ser confirmados diretamente com o ateliê.",
  },
  {
    question: "Como faço um pedido?",
    answer: "Adicione os exemplos que deseja consultar à sacola, informe seu nome e dados de entrega e continue pelo WhatsApp. O ateliê confirma as informações antes de qualquer fechamento. Não há pagamento online nesta versão.",
  },
  {
    question: "Posso pedir uma peça sob medida?",
    answer: "Sim. Conte sua ideia pelo formulário de sob medida. O ateliê avaliará o projeto e combinará possibilidades, valores e prazos com você antes de confirmar.",
  },
  {
    question: "Como funciona uma personalização com pedrarias?",
    answer: "As possibilidades dependem da peça e do acabamento desejado. Envie uma breve descrição pelo formulário de personalização para conversar com o ateliê.",
  },
  {
    question: "Posso transformar uma roupa que já tenho?",
    answer: "O upcycling começa com uma avaliação da peça e da transformação desejada. Entre em contato para compartilhar a ideia; a viabilidade será confirmada pelo ateliê.",
  },
  {
    question: "Quais são os prazos, fretes e condições de troca?",
    answer: "Essas condições ainda não foram informadas pela marca neste site. Confirme os detalhes diretamente com o ateliê antes de concluir qualquer pedido.",
  },
];

export default function FAQPage() {
  return (
    <main className="page-shell">
      <PageHeading eyebrow="AJUDA E INFORMAÇÕES" title="Perguntas frequentes." copy="O que você precisa saber antes de conversar com o ateliê." />
      <section className="faq-list content-wrap">
        {questions.map((item, index) => (
          <details className="faq-item" key={item.question}>
            <summary><span className="faq-index">0{index + 1}</span><span>{item.question}</span><span className="faq-toggle" /></summary>
            <p>{item.answer}</p>
          </details>
        ))}
        <div className="faq-contact">
          <p>Ainda tem uma dúvida?</p>
          <Link href="/contato" className="underlined-link">Fale com a gente <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </main>
  );
}
