"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Check, Leaf, SlidersHorizontal } from "lucide-react";
import { useApp } from "@/hooks/useApp";
import { parseWaterGoal, syncWaterHabit } from "@/utils/habits";

export function PlanOnboardingModal() {
  const { update } = useApp();
  const router = useRouter();

  function chooseCustomPlan() {
    router.push("/plano-personalizado");
  }

  function chooseStandardPlan() {
    update((prev) => {
      const standardGoal = parseWaterGoal(undefined);
      return {
        ...prev,
        planMode: "standard",
        done: syncWaterHabit(prev.done, prev.water, standardGoal),
      };
    });
  }

  return (
    <div className="modal-backdrop">
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Você quer um plano personalizado?"
        className="modal onboarding-modal"
      >
        <div className="onboarding-badge">
          <Leaf size={20} aria-hidden="true" />
          <span>Bem-vindo ao Fígado Magro app</span>
        </div>

        <h2>Você quer um plano personalizado?</h2>
        <p className="muted" style={{ marginTop: 10 }}>
          Podemos ajustar as receitas, o cardápio, os exercícios e a meta de água para o seu jeito.
          Se preferir começar sem configurações, o nosso <strong>plano padrão saudável</strong> já
          vem pronto para cuidar do seu fígado no dia a dia.
        </p>

        <div className="onboarding-actions">
          <button type="button" className="primary-button full" onClick={chooseCustomPlan}>
            <SlidersHorizontal size={18} />
            Sim, quero personalizar meu plano
            <ArrowRight size={17} />
          </button>

          <button type="button" className="secondary-button full" onClick={chooseStandardPlan}>
            <Check size={18} />
            Não, usar o plano padrão
          </button>
        </div>
      </section>
    </div>
  );
}
