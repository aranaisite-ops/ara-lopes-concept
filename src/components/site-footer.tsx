import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { INSTAGRAM_URL, WHATSAPP_NUMBER } from "@/lib/whatsapp";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link href="/" className="brand-lockup">
            <span className="brand-monogram">AL</span>
            <span className="brand-name">ARA LOPES <small>CONCEPT</small></span>
          </Link>
          <p>Moda autoral, feita com intenção.<br />Costura com alma e propósito.</p>
        </div>
        <div className="footer-column">
          <h2>Explore</h2>
          <Link href="/loja">Loja</Link>
          <Link href="/nossa-historia">Nossa história</Link>
          <Link href="/upcycling">Upcycling</Link>
          <Link href="/sob-medida">Sob medida</Link>
        </div>
        <div className="footer-column">
          <h2>Ajuda</h2>
          <Link href="/perguntas-frequentes">Perguntas frequentes</Link>
          <Link href="/trocas-e-devolucoes">Trocas e devoluções</Link>
          <Link href="/politica-de-privacidade">Privacidade</Link>
          <Link href="/contato">Contato</Link>
        </div>
        <div className="footer-column footer-social">
          <h2>Vamos conversar?</h2>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
            Instagram <ArrowUpRight size={14} />
          </a>
          <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">
            WhatsApp <ArrowUpRight size={14} />
          </a>
          <span>Atendimento direto com o ateliê.</span>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© Ara Lopes Concept</span>
        <span>Feito com intenção, no ateliê.</span>
      </div>
    </footer>
  );
}
