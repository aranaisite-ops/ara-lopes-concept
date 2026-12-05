import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading } from "@/components/page-heading";

export const metadata: Metadata = { title: "Trocas e devoluções" };

export default function ReturnsPage() {
  return (
    <main className="page-shell">
      <PageHeading eyebrow="ANTES DE FINALIZAR" title="Trocas e devoluções." copy="As condições comerciais da marca devem ser confirmadas antes de qualquer pedido." />
      <article className="legal-content content-wrap">
        <p className="legal-note">A Ara Lopes Concept ainda não forneceu regras próprias de troca, devolução, cancelamento ou prazos para publicação. Esta página não cria nem substitui uma política comercial ou os direitos previstos na legislação aplicável.</p>
        <h2>Confirme antes de pedir</h2>
        <p>Antes de confirmar um pedido, converse com o ateliê sobre disponibilidade, materiais, medidas, prazo, entrega, valores e condições aplicáveis ao produto ou serviço específico.</p>
        <h2>Peças sob medida e personalização</h2>
        <p>Peças feitas sob medida, ajustes, upcycling e personalizações dependem de avaliação individual. Combine por escrito a proposta e as condições antes de autorizar o início do trabalho.</p>
        <h2>Como falar com a marca</h2>
        <p>Entre em contato pelo WhatsApp para receber as informações atualizadas e esclarecer sua situação.</p>
        <Link href="/contato" className="underlined-link">Abrir canais de contato <span aria-hidden="true">→</span></Link>
      </article>
    </main>
  );
}
