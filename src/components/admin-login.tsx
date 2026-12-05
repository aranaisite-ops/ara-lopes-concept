"use client";

import { useState, type FormEvent } from "react";
import { LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Não foi possível iniciar a sessão.");
      router.replace("/admin");
      router.refresh();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Não foi possível iniciar a sessão.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="page-shell admin-unavailable">
      <div className="admin-lock"><LockKeyhole size={23} /></div>
      <p className="eyebrow">ÁREA ADMINISTRATIVA</p>
      <h1>Importar do Instagram.</h1>
      <p>Entre para gerenciar as publicações e os produtos da Ara Lopes Concept.</p>
      <form className="admin-login-form" onSubmit={handleSubmit}>
        <label htmlFor="admin-password">Senha administrativa</label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-dark" type="submit" disabled={pending}>
          {pending ? "Verificando..." : "Entrar no painel"}
        </button>
      </form>
    </main>
  );
}
