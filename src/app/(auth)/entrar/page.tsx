"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LogIn, UserPlus } from "lucide-react";
import { useState } from "react";
import { MEDICAL_NOTICE } from "@/constants/notices";
import { localDate } from "@/utils/date";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password, date: localDate() }
          : { name, email, password, date: localDate() };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        setError(data?.error || "Não foi possível continuar. Tente novamente.");
        setLoading(false);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError("Erro de conexão. Verifique se o servidor está ativo e tente novamente.");
      setLoading(false);
    }
  }

  return (
    <section className="panel auth-card">
      <div className="auth-tabs" role="tablist" aria-label="Tipo de acesso">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          className={`chip ${mode === "login" ? "selected" : ""}`}
          onClick={() => {
            setMode("login");
            setError(null);
          }}
        >
          <LogIn size={16} />
          Já tenho conta
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "register"}
          className={`chip ${mode === "register" ? "selected" : ""}`}
          onClick={() => {
            setMode("register");
            setError(null);
          }}
        >
          <UserPlus size={16} />
          Criar conta grátis
        </button>
      </div>

      <h1>{mode === "login" ? "Entrar na sua rotina" : "Criar sua conta"}</h1>
      <p className="muted" style={{ marginTop: 8 }}>
        {mode === "login"
          ? "Entre com seu e-mail e senha para acessar sua rotina no celular ou computador."
          : "Cadastre seu nome, e-mail e uma senha simples para salvar seus hábitos com segurança."}
      </p>

      <form onSubmit={handleSubmit} style={{ marginTop: 18 }}>
        {mode === "register" && (
          <label>
            Nome ou apelido
            <input
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Como podemos chamar você?"
            />
          </label>
        )}

        <label>
          E-mail
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seuemail@exemplo.com"
          />
        </label>

        <label>
          Senha
          <div className="password-field">
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={mode === "register" ? 6 : 1}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === "register" ? "Mínimo 6 letras ou números" : "Digite sua senha"}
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

        {error && (
          <p role="alert" className="warning-notice">
            {error}
          </p>
        )}

        <button type="submit" className="primary-button full" disabled={loading}>
          {loading
            ? "Aguarde…"
            : mode === "login"
              ? "Entrar no aplicativo"
              : "Criar conta e começar"}
          <ArrowRight size={18} />
        </button>
      </form>

      {mode === "login" && (
        <div className="auth-links">
          <Link href="/esqueci-senha" className="text-link">
            Esqueci minha senha
          </Link>
        </div>
      )}

      <p className="notice" style={{ marginTop: 22, marginBottom: 0 }}>
        {MEDICAL_NOTICE}
      </p>
    </section>
  );
}
