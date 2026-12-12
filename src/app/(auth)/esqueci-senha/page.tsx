"use client";

import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setDevResetUrl(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = (await response.json().catch(() => null)) as {
        error?: string;
        message?: string;
        devResetUrl?: string;
      } | null;

      if (!response.ok) {
        setError(data?.error || "Não foi possível processar sua solicitação.");
        setLoading(false);
        return;
      }

      setMessage(
        data?.message ||
          "Se este e-mail estiver cadastrado, enviaremos as instruções para redefinir sua senha.",
      );
      if (data?.devResetUrl) {
        setDevResetUrl(data.devResetUrl);
      }
      setLoading(false);
    } catch {
      setError("Erro de conexão com o servidor.");
      setLoading(false);
    }
  }

  return (
    <section className="panel auth-card">
      <h1>Recuperar minha senha</h1>
      <p className="muted" style={{ marginTop: 8 }}>
        Digite o e-mail que você usou para criar sua conta. Vamos gerar um link seguro para você
        escolher uma nova senha.
      </p>

      <form onSubmit={handleSubmit} style={{ marginTop: 18 }}>
        <label>
          Seu e-mail cadastrado
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seuemail@exemplo.com"
          />
        </label>

        {error && (
          <p role="alert" className="warning-notice">
            {error}
          </p>
        )}

        <button type="submit" className="primary-button full" disabled={loading}>
          <Mail size={18} />
          {loading ? "Enviando…" : "Enviar link de recuperação"}
        </button>
      </form>

      {message && (
        <div role="status" className="success" style={{ marginTop: 18 }}>
          <p>{message}</p>
          {devResetUrl && (
            <div style={{ marginTop: 12 }}>
              <p className="muted" style={{ marginBottom: 8 }}>
                Modo local sem SMTP configurado — use o botão abaixo para testar a redefinição:
              </p>
              <Link href={devResetUrl} className="primary-button full">
                Abrir tela de nova senha
              </Link>
            </div>
          )}
        </div>
      )}

      <div className="auth-links">
        <Link href="/entrar" className="text-link">
          <ArrowLeft size={16} />
          Voltar para entrar
        </Link>
      </div>
    </section>
  );
}
