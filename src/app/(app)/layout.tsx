import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { INITIAL_APP_STATE } from "@/constants/defaults";
import { AppProvider } from "@/context/AppContext";
import { getCurrentUserFromCookies } from "@/lib/auth";
import { isAuthEnabled } from "@/lib/auth-config";
import { loadUserSessionData } from "@/lib/user-state";

export const dynamic = "force-dynamic";

export default async function ProtectedAppLayout({ children }: { children: ReactNode }) {
  const authEnabled = isAuthEnabled();

  if (!authEnabled) {
    return (
      <AppProvider authEnabled={false} initialUser={null} initialState={INITIAL_APP_STATE}>
        <AppShell>{children}</AppShell>
      </AppProvider>
    );
  }

  let user = null;
  let dbError = false;

  try {
    user = await getCurrentUserFromCookies();
  } catch (error) {
    console.error("Database connection check failed:", error);
    dbError = true;
  }

  if (dbError) {
    return (
      <div className="auth-page">
        <section className="panel auth-card">
          <h1>Banco de dados MySQL desconectado</h1>
          <p className="muted" style={{ marginTop: 10 }}>
            Não foi possível conectar ao servidor MySQL usando a variável <code>DATABASE_URL</code>.
            Verifique se o MySQL está rodando e se você já aplicou o schema do Prisma (
            <code>npx prisma db push</code>).
          </p>
          <Link href="/entrar" className="primary-button full" style={{ marginTop: 20 }}>
            Tentar novamente
          </Link>
        </section>
      </div>
    );
  }

  if (!user) {
    redirect("/entrar");
  }

  const sessionData = await loadUserSessionData(user.id);
  if (!sessionData) {
    redirect("/entrar");
  }

  return (
    <AppProvider authEnabled={true} initialUser={sessionData.user} initialState={sessionData.state}>
      <AppShell>{children}</AppShell>
    </AppProvider>
  );
}
