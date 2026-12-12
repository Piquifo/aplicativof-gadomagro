"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Eye, EyeOff } from "lucide-react";
import { Suspense, useState } from "react";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError("Link de recuperação incompleto. Solicite um novo link.");
      return;
    }

    if (password.length < 6) {
      setError("A nova senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("As duas senhas digitadas não são iguais.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = (await response.json().catch(() => null)) as {
        error?: string;
        message?: string;
      } | null;

      if (!response.ok) {
        setError(data?.error || "Não foi possível redefinir sua senha.");
        setLoading(false);
        return;
      }

      setSuccessMessage(data?.message || "Senha alterada com sucesso!");
      setLoading(false);
    } catch {
      setError("Erro de conexão ao redefinir a senha.");
      setLoading(false);
    }
  }

  return (
    <section className="panel auth-card">
      <h1>Criar nova senha</h1>
      <p className="muted" style={{ marginTop: 8 }}>
        Escolha uma nova senha fácil de lembrar para continuar usando sua conta.
      </p>

      {!token ? (
        <div style={{ marginTop: 18 }}>
          <p className="warning-notice">
            Este link de recuperação está incompleto ou inválido. Peça um novo link para continuar.
          </p>
          <Link href="/esqueci-senha" className="primary-button full" style={{ marginTop: 14 }}>
            Pedir novo link de recuperação
          </Link>
        </div>
      ) : successMessage ? (
        <div role="status" className="success" style={{ marginTop: 18 }}>
          <p>{successMessage}</p>
          <Link href="/entrar" className="primary-button full" style={{ marginTop: 14 }}>
            Entrar com a nova senha
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ marginTop: 18 }}>
          <label>
            Nova senha
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 letras ou números"
              />
              <button
                type="button"
                className="secondary-button password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                {showPassword ? "Ocultar" : "Mostrar"}
              </button>
            </div>
          </label>

          <label>
            Confirmar nova senha
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Digite a nova senha novamente"
            />
          </label>

          {error && (
            <p role="alert" className="warning-notice">
              {error}
            </p>
          )}

          <button type="submit" className="primary-button full" disabled={loading}>
            <Check size={18} />
            {loading ? "Salvando…" : "Salvar nova senha"}
          </button>
        </form>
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

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="loading">Carregando…</p>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
