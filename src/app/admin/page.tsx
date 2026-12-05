import type { Metadata } from "next";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";

export const metadata: Metadata = {
  title: "Administração indisponível",
  robots: { index: false, follow: false },
};

export default function AdminUnavailablePage() {
  return (
    <main className="page-shell admin-unavailable">
      <div className="admin-lock"><LockKeyhole size={23} /></div>
      <p className="eyebrow">ÁREA ADMINISTRATIVA</p>
      <h1>Painel ainda não habilitado.</h1>
      <p>O Supabase e a autenticação de administradores não estão configurados. Nenhuma operação de cadastro, edição ou exclusão está disponível nesta versão.</p>
      <Link href="/" className="underlined-link">Voltar à loja <span aria-hidden="true">→</span></Link>
    </main>
  );
}
