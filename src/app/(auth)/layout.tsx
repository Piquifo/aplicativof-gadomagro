import { Leaf } from "lucide-react";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getCurrentUserFromCookies } from "@/lib/auth";
import { isAuthEnabled } from "@/lib/auth-config";

export const dynamic = "force-dynamic";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const authEnabled = isAuthEnabled();

  if (authEnabled) {
    let user = null;
    try {
      user = await getCurrentUserFromCookies();
    } catch {
      user = null;
    }

    if (user) {
      redirect("/");
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-brand">
          <span className="brand-icon" aria-hidden="true">
            <Leaf size={26} />
          </span>
          <div>
            <strong>
              Fígado Magro <small>app</small>
            </strong>
            <span>Pequenos hábitos, uma vida mais leve.</span>
          </div>
        </div>
        {!authEnabled && (
          <p className="notice" style={{ marginTop: 0 }}>
            Login desativado no momento para edição local. Você pode usar o app direto pela página
            inicial sem precisar entrar.
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
