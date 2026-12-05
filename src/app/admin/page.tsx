import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin-login";
import { InstagramImporter } from "@/components/instagram-importer";
import { isAdminAuthenticated, isAdminAuthenticationConfigured } from "@/lib/admin-auth";

export const metadata: Metadata = {
  title: "Importar do Instagram",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ instagram?: string }>;
}) {
  if (!isAdminAuthenticationConfigured()) {
    return (
      <main className="page-shell admin-unavailable">
        <p className="eyebrow">CONFIGURAÇÃO PENDENTE</p>
        <h1>Painel ainda não habilitado.</h1>
        <p>Configure ADMIN_PASSWORD e ADMIN_SESSION_SECRET no ambiente do servidor para proteger o painel administrativo.</p>
      </main>
    );
  }
  if (!(await isAdminAuthenticated())) return <AdminLogin />;

  const { instagram } = await searchParams;
  return (
    <InstagramImporter authorizationResult={instagram} />
  );
}
