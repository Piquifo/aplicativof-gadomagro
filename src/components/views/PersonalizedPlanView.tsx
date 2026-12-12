"use client";

import Link from "next/link";
import { ArrowRight, Check, Leaf, Sparkles } from "lucide-react";
import { useState } from "react";
import { PageHeading } from "@/components/common/PageHeading";
import { DEFAULT_PROFILE } from "@/constants/defaults";
import { MEDICAL_NOTICE } from "@/constants/notices";
import { useApp } from "@/hooks/useApp";
import type { AiPlanAdjustment, Profile, Recipe } from "@/types/figado";
import { getActiveAiPlan, parseWaterGoal, syncWaterHabit } from "@/utils/habits";
import { buildFallbackCustomRecipes, buildLocalAiPlan } from "@/utils/plan-ai";
import { RECIPE_CATEGORIES, RECIPES } from "@/data/recipes";
import { recipeConflictsWithProfile } from "@/utils/recipes";

export function PersonalizedPlanView() {
  const { ready } = useApp();
  if (!ready) {
    return <p className="loading">Carregando seu plano…</p>;
  }
  return <PersonalizedPlanForm />;
}

function PersonalizedPlanForm() {
  const { state, update } = useApp();

  const [plan, setPlan] = useState<Profile>(() => ({
    ...DEFAULT_PROFILE,
    ...state.profile,
  }));
  const [savedMode, setSavedMode] = useState<"custom" | "standard" | null>(null);
  const [saving, setSaving] = useState(false);
  const [customError, setCustomError] = useState(false);
  const activeAiPlan = getActiveAiPlan(state);

  function updateField<K extends keyof Profile>(key: K, value: Profile[K]) {
    setSavedMode(null);
    if (key === "customPreference" || key === "preferences") {
      setCustomError(false);
    }
    setPlan((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const customDescription = (plan.customPreference ?? "").trim();
    if (plan.preferences === "Outros" && !customDescription) {
      setCustomError(true);
      return;
    }

    const nextProfile: Profile = {
      name: state.profile?.name ?? plan.name.trim(),
      goal: plan.goal,
      activity: plan.activity,
      preferences: plan.preferences,
      customPreference: plan.preferences === "Outros" ? customDescription : "",
      restrictions: plan.restrictions.trim(),
      water: plan.water,
    };

    setSaving(true);

    let resolvedAiPlan: AiPlanAdjustment = buildLocalAiPlan(nextProfile);
    const localEmpty = RECIPE_CATEGORIES.filter((cat) =>
      RECIPES.filter((r) => r.category === cat).every(
        (r) => recipeConflictsWithProfile(r, nextProfile, resolvedAiPlan).length > 0,
      ),
    );
    let resolvedCustomRecipes: Recipe[] =
      localEmpty.length > 0 ? buildFallbackCustomRecipes(localEmpty, nextProfile) : [];

    try {
      const response = await fetch("/api/ai/personalize-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextProfile),
      });

      if (response.ok) {
        const data = (await response.json()) as {
          plan?: AiPlanAdjustment;
          customRecipes?: Recipe[];
        };
        if (data.plan) {
          resolvedAiPlan = data.plan;
        }
        if (Array.isArray(data.customRecipes)) {
          resolvedCustomRecipes = data.customRecipes;
        }
      }
    } catch {
      // Keep local rule-based plan fallback if network fails
    } finally {
      setSaving(false);
    }

    const nextGoal = parseWaterGoal(nextProfile.water);

    update((prev) => {
      const cleanSwaps: Record<string, number> = {};
      for (const [k, recipeId] of Object.entries(prev.swaps)) {
        if (recipeId < 10001) {
          cleanSwaps[k] = recipeId;
        }
      }
      return {
        ...prev,
        planMode: "custom",
        profile: {
          ...nextProfile,
          name: prev.profile?.name ?? nextProfile.name,
        },
        aiPlan: resolvedAiPlan,
        customRecipes: resolvedCustomRecipes,
        swaps: cleanSwaps,
        done: syncWaterHabit(prev.done, prev.water, nextGoal),
      };
    });
    setSavedMode("custom");
  }

  function handleUseStandardPlan() {
    const standardGoal = parseWaterGoal(undefined);
    update((prev) => ({
      ...prev,
      planMode: "standard",
      done: syncWaterHabit(prev.done, prev.water, standardGoal),
    }));
    setSavedMode("standard");
  }

  return (
    <>
      <PageHeading
        eyebrow="VAMOS CONHECER VOCÊ"
        title="Seu plano personalizado"
        description="Vamos deixar a rotina com o seu jeito? Escolha seus objetivos, preferências e meta de água."
      />

      <section className="panel">
        <div className="simple-care-header">
          <h2>
            <Leaf size={20} aria-hidden="true" style={{ display: "inline", marginRight: 8 }} />
            Monte sua rotina no seu ritmo
          </h2>
          <span className="simple-care-badge">
            {state.planMode === "custom" ? "Plano personalizado ativo" : "Plano padrão ativo"}
          </span>
        </div>

        <p className="muted">
          Ao salvar seu plano personalizado, as receitas, o cardápio de 30 dias, os exercícios e a
          meta de água passam a seguir suas escolhas.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>
              Objetivo principal
              <select value={plan.goal} onChange={(e) => updateField("goal", e.target.value)}>
                <option>Alimentação equilibrada</option>
                <option>Movimentar meu corpo</option>
                <option>Criar uma rotina saudável</option>
                <option>Diminuir a gordura no fígado</option>
              </select>
            </label>

            <label>
              Nível de atividade física
              <select
                value={plan.activity}
                onChange={(e) => updateField("activity", e.target.value)}
              >
                <option>Iniciante</option>
                <option>Moderado</option>
                <option>Ativo</option>
              </select>
            </label>

            <label>
              Preferências alimentares
              <select
                value={plan.preferences}
                onChange={(e) => updateField("preferences", e.target.value)}
              >
                <option>Sem preferência</option>
                <option>Vegetariana</option>
                <option>Sem lactose</option>
                <option>Outros</option>
              </select>
            </label>

            <label>
              Água por dia (ml)
              <input
                type="number"
                min="250"
                max="10000"
                step="250"
                required
                value={plan.water}
                onChange={(e) => updateField("water", e.target.value)}
              />
            </label>
          </div>

          {plan.preferences === "Outros" && (
            <label>
              Descreva sua preferência alimentar
              <textarea
                rows={3}
                value={plan.customPreference ?? ""}
                onChange={(e) => updateField("customPreference", e.target.value)}
                placeholder="Ex.: Sem glúten, alimentação pastosa, pouco sal, não como carne vermelha..."
              />
              {customError && (
                <span className="field-error">
                  Descreva sua preferência alimentar para continuar com a opção Outros.
                </span>
              )}
            </label>
          )}

          <label>
            Restrições ou ingredientes para evitar
            <input
              value={plan.restrictions}
              onChange={(e) => updateField("restrictions", e.target.value)}
              placeholder="Ex.: amendoim, leite, frutos do mar"
            />
          </label>

          <p className="notice">
            {MEDICAL_NOTICE} As receitas são sugestões; confira os ingredientes e adapte às suas
            restrições.
          </p>

          <button type="submit" className="primary-button full" disabled={saving}>
            {saving ? <Sparkles size={18} /> : <Check size={18} />}
            {saving
              ? "Personalizando receitas, cardápio e exercícios…"
              : "Salvar plano personalizado"}
          </button>

          {state.planMode !== "standard" && (
            <button
              type="button"
              className="secondary-button full"
              disabled={saving}
              onClick={handleUseStandardPlan}
            >
              Prefiro usar o plano padrão (sem restrições)
            </button>
          )}

          {savedMode && (
            <div role="status" className="success">
              <p>
                {savedMode === "custom"
                  ? activeAiPlan?.summary ||
                    "Plano personalizado salvo! Receitas, cardápio, exercícios e meta de água já foram ajustados."
                  : "Plano padrão ativado! Você verá todas as receitas saudáveis sem restrições extras."}
              </p>
              {savedMode === "custom" && activeAiPlan?.dailyFocusTip && (
                <p style={{ marginTop: 8 }}>{activeAiPlan.dailyFocusTip}</p>
              )}
              <div className="action-row" style={{ marginTop: 12 }}>
                <Link href="/" className="primary-button">
                  Voltar para o início <ArrowRight size={17} />
                </Link>
                <Link href="/receitas" className="secondary-button">
                  Ver receitas
                </Link>
              </div>
            </div>
          )}
        </form>
      </section>
    </>
  );
}
