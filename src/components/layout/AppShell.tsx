"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, Settings, ShoppingBasket, SlidersHorizontal } from "lucide-react";
import type { ReactNode } from "react";
import { PlanOnboardingModal } from "@/components/modals/PlanOnboardingModal";
import { NAV_ITEMS } from "@/constants/navigation";
import { useApp } from "@/hooks/useApp";

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { state, ready, syncError } = useApp();
  const pendingShoppingCount = state.shopping.filter((item) => !item.checked).length;
  const profileInitial = state.profile?.name.trim().slice(0, 1).toUpperCase();
  const showStandardReminder =
    ready && state.planMode === "standard" && path !== "/plano-personalizado";
  const showOnboarding = ready && state.planMode === "pending" && path !== "/plano-personalizado";

  return (
    <>
      <header className="app-header">
        <div className="header-inner">
          <Link href="/" className="brand">
            <span className="brand-icon" aria-hidden="true">
              <Leaf size={25} />
            </span>
            <span>
              Fígado Magro <small>app</small>
              <em>Pequenos hábitos, uma vida mais leve.</em>
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="Navegação principal">
            {NAV_ITEMS.map((item) => (
              <Link key={item.to} href={item.to} className={path === item.to ? "active" : ""}>
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <Link
              href="/compras"
              className="icon-button"
              title="Lista de compras"
              aria-label={
                pendingShoppingCount > 0
                  ? `Lista de compras (${pendingShoppingCount} itens pendentes)`
                  : "Lista de compras"
              }
            >
              <ShoppingBasket size={22} />
              {pendingShoppingCount > 0 && <i>{pendingShoppingCount}</i>}
            </Link>
            <Link
              href="/configuracoes"
              className="avatar"
              title="Configurações e perfil"
              aria-label="Configurações"
            >
              {profileInitial || <Settings size={20} />}
            </Link>
          </div>
        </div>
      </header>

      {showStandardReminder && (
        <div className="plan-reminder-bar" role="region" aria-label="Aviso de plano padrão">
          <div className="plan-reminder-inner">
            <SlidersHorizontal size={17} aria-hidden="true" />
            <p>
              Você está usando o plano padrão. Caso queira um plano personalizado, clique na aba{" "}
              <Link href="/plano-personalizado">Plano personalizado</Link> e faça o seu.
            </p>
          </div>
        </div>
      )}

      {syncError && (
        <div className="sync-error-bar" role="alert">
          {syncError}
        </div>
      )}

      <main className="app-main">{children}</main>

      <footer className="app-footer">
        <Leaf size={15} aria-hidden="true" /> Pequenos hábitos para uma rotina mais leve{" "}
        <span>Feito para cuidar de você, um dia de cada vez.</span>
      </footer>

      <nav className="bottom-nav" aria-label="Navegação inferior">
        {NAV_ITEMS.map((item) => (
          <Link key={item.to} href={item.to} className={path === item.to ? "active" : ""}>
            <item.icon size={22} />
            <span>{item.name}</span>
          </Link>
        ))}
      </nav>

      {showOnboarding && <PlanOnboardingModal />}
    </>
  );
}
