"use client";

import Link from "next/link";
import { Leaf, LogOut, SlidersHorizontal, Smartphone, Trash2 } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/common/Modal";
import { PageHeading } from "@/components/common/PageHeading";
import { ProfileFormModal } from "@/components/modals/ProfileFormModal";
import { MEDICAL_NOTICE } from "@/constants/notices";
import { useApp } from "@/hooks/useApp";

export function SettingsView() {
  const { authEnabled, user, state, reset, logout } = useApp();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const profileName = state.profile?.name.trim() || user?.name;
  const customPreference = state.profile?.customPreference?.trim();
  const isCustomPlan = state.planMode === "custom" && Boolean(state.profile);

  return (
    <>
      <PageHeading
        eyebrow="DO SEU JEITO"
        title="Seu perfil e preferências"
        description="Você tem o controle dos seus dados e da sua rotina."
      />

      <div className="two-columns">
        <section className="panel">
          <Leaf size={30} aria-hidden="true" />
          <h2 style={{ marginTop: 16 }}>{profileName || "Seu perfil"}</h2>
          {authEnabled && user?.email && (
            <p className="muted" style={{ marginTop: 4 }}>
              Conta conectada: <strong>{user.email}</strong>
            </p>
          )}
          <p className="muted" style={{ marginTop: 10 }}>
            {profileName
              ? authEnabled
                ? "Nome salvo na sua conta para personalizar sua saudação."
                : "Nome salvo neste navegador para personalizar sua saudação."
              : "Adicione seu nome ou apelido para deixar a saudação com a sua cara."}
          </p>

          <button
            type="button"
            className="primary-button full"
            onClick={() => setShowProfileModal(true)}
          >
            {profileName ? "Editar meu nome" : "Adicionar meu nome"}
          </button>

          <div style={{ marginTop: 22, paddingTop: 18, borderTop: "1px solid var(--border)" }}>
            <h3>{isCustomPlan ? "Plano personalizado ativo" : "Plano padrão ativo"}</h3>
            {isCustomPlan && state.profile ? (
              <p className="muted" style={{ marginTop: 8 }}>
                Objetivo: {state.profile.goal}
                <br />
                Atividade: {state.profile.activity}
                <br />
                Preferência:{" "}
                {state.profile.preferences === "Outros" && customPreference
                  ? `Outros (${customPreference})`
                  : state.profile.preferences}
                <br />
                Evitar: {state.profile.restrictions || "Não informado"}
                <br />
                Meta de água: {state.profile.water} ml
              </p>
            ) : (
              <p className="muted" style={{ marginTop: 8 }}>
                Você está usando o plano padrão saudável (sem restrições alimentares, nível
                iniciante e meta de 2.000 ml de água).
              </p>
            )}
            <Link href="/plano-personalizado" className="secondary-button full">
              <SlidersHorizontal size={17} />
              {isCustomPlan ? "Editar plano personalizado" : "Criar meu plano personalizado"}
            </Link>
          </div>
        </section>

        <section className="panel">
          <Smartphone size={30} aria-hidden="true" />
          <h2 style={{ marginTop: 16 }}>
            {authEnabled ? "Acesso em qualquer aparelho" : "Sempre por perto"}
          </h2>
          <p className="muted" style={{ marginTop: 12 }}>
            {authEnabled
              ? "Sua conta salva seu plano, refeições, água, favoritos, lista de compras e evolução no banco de dados MySQL. Basta entrar com seu e-mail e senha no celular ou no computador."
              : "Após a publicação, abra o app no navegador do celular. No iPhone, use Compartilhar e Adicionar à Tela de Início. No Android, procure Adicionar à tela inicial ou Instalar aplicativo no menu do navegador."}
          </p>
          <p className="notice">
            {authEnabled
              ? "No celular, você também pode adicionar o site à tela inicial pelo menu do navegador para abrir mais rápido."
              : "Modo local ativo (login desativado no momento para edição). Seus dados estão sendo salvos neste navegador até você ativar o login na hospedagem."}
          </p>

          {authEnabled && (
            <button
              type="button"
              className="secondary-button full"
              disabled={loggingOut}
              onClick={async () => {
                setLoggingOut(true);
                await logout();
              }}
            >
              <LogOut size={17} />
              {loggingOut ? "Saindo…" : "Sair da conta"}
            </button>
          )}
        </section>
      </div>

      <section className="panel">
        <h2>Seus dados, sob seu controle</h2>
        <p className="muted" style={{ marginTop: 12 }}>
          {authEnabled
            ? "Você pode reiniciar sua rotina (favoritos, progresso, compras e plano) mantendo seu login e senha ativos."
            : "Perfil, favoritos, lista de compras e registros ficam salvos neste navegador enquanto o login está desativado."}
        </p>
        <button
          type="button"
          className="secondary-button"
          style={{ marginTop: 20 }}
          onClick={() => setShowConfirmReset(true)}
        >
          <Trash2 size={17} />
          {authEnabled ? "Reiniciar meus dados de rotina" : "Apagar todos os dados locais"}
        </button>
      </section>

      <p className="notice">{MEDICAL_NOTICE}</p>

      {showProfileModal && <ProfileFormModal close={() => setShowProfileModal(false)} />}

      {showConfirmReset && (
        <Modal title="Reiniciar sua rotina?" close={() => setShowConfirmReset(false)}>
          <p className="muted">
            {authEnabled
              ? "Seu plano, favoritos, progresso e lista de compras serão apagados do banco de dados, mas sua conta de acesso continuará ativa. Essa ação não pode ser desfeita."
              : "Seu perfil, favoritos, progresso e lista de compras serão apagados deste navegador. Essa ação não pode ser desfeita."}
          </p>
          <button
            type="button"
            className="primary-button full"
            onClick={async () => {
              await reset();
              setShowConfirmReset(false);
            }}
          >
            Sim, apagar meus dados
          </button>
          <button
            type="button"
            className="secondary-button full"
            onClick={() => setShowConfirmReset(false)}
          >
            Manter meus dados
          </button>
        </Modal>
      )}
    </>
  );
}
