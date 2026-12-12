"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="auth-page">
      <section className="panel auth-card" style={{ textAlign: "center" }}>
        <h1>Não foi possível carregar esta página</h1>
        <p className="muted" style={{ marginTop: 10 }}>
          Ocorreu um erro inesperado. Você pode tentar novamente ou voltar para o início.
        </p>
        <div className="action-row" style={{ justifyContent: "center", marginTop: 22 }}>
          <button type="button" onClick={reset} className="primary-button">
            Tentar novamente
          </button>
          <Link href="/" className="secondary-button">
            Voltar ao início
          </Link>
        </div>
      </section>
    </div>
  );
}
