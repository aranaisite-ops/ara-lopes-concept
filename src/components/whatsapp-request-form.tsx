"use client";

import { useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { openWhatsApp, whatsappUrl } from "@/lib/whatsapp";

type RequestType = "sob-medida" | "personalizacao";

export function WhatsAppRequestForm({ type }: { type: RequestType }) {
  const [fallbackUrl, setFallbackUrl] = useState("");
  const [sent, setSent] = useState(false);
  const isCustom = type === "sob-medida";

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const description = String(data.get("description") ?? "").trim();
    const occasion = String(data.get("occasion") ?? "").trim();
    const timing = String(data.get("timing") ?? "").trim();
    if (!name || !description) return;

    const message = [
      `Olá! Gostaria de conversar sobre ${isCustom ? "uma peça sob medida" : "uma personalização com pedrarias"}.`,
      "",
      `Nome: ${name}`,
      phone ? `Telefone para contato: ${phone}` : "",
      isCustom && occasion ? `Ocasião/ideia: ${occasion}` : "",
      !isCustom && occasion ? `Peça ou evento: ${occasion}` : "",
      `O que tenho em mente: ${description}`,
      timing ? `Prazo desejado: ${timing}` : "",
    ].filter(Boolean).join("\n");
    const url = whatsappUrl(message);
    setFallbackUrl(url);
    setSent(true);
    openWhatsApp(message);
  }

  return (
    <form className="atelier-form" onSubmit={handleSubmit}>
      <div className="form-two-column">
        <div className="form-field">
          <label htmlFor="request-name">Seu nome *</label>
          <input id="request-name" name="name" autoComplete="name" required maxLength={100} placeholder="Como podemos te chamar?" />
        </div>
        <div className="form-field">
          <label htmlFor="request-phone">Telefone para contato</label>
          <input id="request-phone" name="phone" type="tel" autoComplete="tel" maxLength={25} placeholder="(31) 9 0000-0000" />
        </div>
      </div>
      <div className="form-field">
        <label htmlFor="request-occasion">{isCustom ? "Ocasião ou inspiração" : "Peça ou ocasião"}</label>
        <input id="request-occasion" name="occasion" maxLength={150} placeholder={isCustom ? "Uma ideia, referência ou ocasião especial" : "Em qual peça você imagina os detalhes?"} />
      </div>
      <div className="form-field">
        <label htmlFor="request-description">{isCustom ? "Conte sobre a peça que imagina" : "Conte sobre a personalização que imagina"} *</label>
        <textarea id="request-description" name="description" required maxLength={1200} rows={5} placeholder="Descreva sua ideia, os detalhes que gostaria e o que é importante para você." />
      </div>
      <div className="form-field">
        <label htmlFor="request-timing">Prazo desejado <span>(opcional)</span></label>
        <input id="request-timing" name="timing" maxLength={100} placeholder="Se houver uma data, conte para nós" />
      </div>
      <button type="submit" className="button button-dark">
        {sent ? <><Check size={16} /> Solicitação preparada</> : <>Enviar pelo WhatsApp <ArrowUpRight size={16} /></>}
      </button>
      {sent && (
        <p className="form-success" role="status">
          Se o WhatsApp não abriu, <a href={fallbackUrl} target="_blank" rel="noreferrer">toque aqui para continuar</a>.
        </p>
      )}
      <p className="form-footnote">Sua mensagem será enviada diretamente ao WhatsApp do ateliê. Valores e prazos são combinados depois de conhecer a ideia.</p>
    </form>
  );
}
