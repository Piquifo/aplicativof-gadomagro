import Link from "next/link";

export default function NotFound() {
  return (
    <div className="auth-page">
      <section className="panel auth-card" style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: 48 }}>404</h1>
        <h2 style={{ marginTop: 8 }}>Página não encontrada</h2>
        <p className="muted" style={{ marginTop: 10 }}>
          A página que você procura não existe ou foi movida.
        </p>
        <Link href="/" className="primary-button full" style={{ marginTop: 22 }}>
          Voltar ao início
        </Link>
      </section>
    </div>
  );
}
