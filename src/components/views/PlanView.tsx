"use client";

import Link from "next/link";
import { AlertTriangle, BookOpen, Check, Plus, RefreshCw } from "lucide-react";
import { useState } from "react";
import { PageHeading } from "@/components/common/PageHeading";
import { RecipeDetailModal } from "@/components/modals/RecipeDetailModal";
import { RECIPES } from "@/data/recipes";
import { useApp } from "@/hooks/useApp";
import type { Recipe } from "@/types/figado";
import { formatExerciseDuration } from "@/utils/exercises";
import {
  completion,
  getActiveActivityLevel,
  getActiveAiPlan,
  getActiveCustomRecipes,
  getActiveExerciseSeconds,
  getActivePlanProfile,
  getActiveWaterGoal,
  getCurrentPlanDay,
  HABIT_ITEMS,
  syncWaterHabit,
} from "@/utils/habits";
import {
  alternateRecipe,
  dayRecipes,
  recipeConflictsWithProfile,
  resolveMealForDay,
  splitRecipesByPlan,
} from "@/utils/recipes";

export function PlanView() {
  const { state, update } = useApp();
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const activeProfile = getActivePlanProfile(state);
  const activeAiPlan = getActiveAiPlan(state);
  const activeCustomRecipes = getActiveCustomRecipes(state);
  const goal = getActiveWaterGoal(state);
  const activityLevel = getActiveActivityLevel(state);
  const exerciseSeconds = getActiveExerciseSeconds(state);
  const currentDay = getCurrentPlanDay(state.days);

  const dailyMeals = dayRecipes(currentDay, activeProfile, activeAiPlan, activeCustomRecipes)
    .slice(0, 4)
    .map((base) =>
      resolveMealForDay(
        currentDay,
        base,
        state.swaps,
        activeProfile,
        activeAiPlan,
        activeCustomRecipes,
      ),
    );

  const { incompatible } = splitRecipesByPlan(RECIPES, activeProfile, activeAiPlan);

  function toggleHabit(id: string) {
    update((prev) => ({
      ...prev,
      done: prev.done.includes(id) ? prev.done.filter((item) => item !== id) : [...prev.done, id],
    }));
  }

  return (
    <>
      <PageHeading
        eyebrow={`UM PASSO DE CADA VEZ · DIA ${currentDay}`}
        title="Seu plano de hoje"
        description={
          activeProfile
            ? `Ajustado ao seu plano personalizado (${activeProfile.goal.toLowerCase()} · nível ${activityLevel.toLowerCase()}).`
            : "Uma rotina saudável padrão, feita de pequenas escolhas."
        }
      />

      <div className="panel">
        <h2>{completion(state.done)}% do dia concluído</h2>
        <p className="muted">Marque suas refeições e hábitos ao longo do dia.</p>

        {dailyMeals.map((recipe) => {
          const isCompleted = state.done.includes(recipe.category);
          const conflicts = recipeConflictsWithProfile(recipe, activeProfile, activeAiPlan);

          return (
            <div className="list-row" key={recipe.category}>
              {recipe.category === "Bebidas" ? (
                <span style={{ fontSize: 25 }} aria-hidden="true">
                  {recipe.emoji}
                </span>
              ) : (
                <button
                  type="button"
                  className={`check-button ${isCompleted ? "checked" : ""}`}
                  aria-label={`Concluir ${recipe.category}`}
                  aria-pressed={isCompleted}
                  onClick={() => toggleHabit(recipe.category)}
                >
                  {isCompleted && <Check size={16} />}
                </button>
              )}

              <div>
                <p className="eyebrow">{recipe.category}</p>
                <button
                  type="button"
                  className="recipe-name"
                  onClick={() => setSelectedRecipe(recipe)}
                >
                  {recipe.name}
                </button>
                {conflicts.length > 0 && (
                  <p className="inline-warning">
                    <AlertTriangle size={13} aria-hidden="true" /> Contém {conflicts.join(", ")}
                  </p>
                )}
              </div>

              <button
                type="button"
                className="icon-button"
                aria-label={`Trocar ${recipe.category}`}
                onClick={() =>
                  update((prev) => ({
                    ...prev,
                    swaps: {
                      ...prev.swaps,
                      [`${currentDay}-${recipe.category}`]: alternateRecipe(
                        recipe.id,
                        activeProfile,
                        activeAiPlan,
                        activeCustomRecipes,
                      ).id,
                    },
                  }))
                }
              >
                <RefreshCw size={17} />
              </button>
            </div>
          );
        })}
      </div>

      <div className="two-columns">
        <section className="panel">
          <h2>Seus hábitos de hoje</h2>
          {HABIT_ITEMS.map((habit) => {
            const isCompleted = state.done.includes(habit.id);
            const label =
              habit.id === "Exercício"
                ? `Movimentar o corpo (${activityLevel} · ${formatExerciseDuration(exerciseSeconds)} por exercício)`
                : habit.name;
            return (
              <div className="list-row" key={habit.id}>
                <button
                  type="button"
                  className={`check-button ${isCompleted ? "checked" : ""}`}
                  aria-label={label}
                  aria-pressed={isCompleted}
                  onClick={() => toggleHabit(habit.id)}
                >
                  {isCompleted && <Check size={16} />}
                </button>
                <div>{label}</div>
              </div>
            );
          })}
          <Link href="/exercicios" className="secondary-button full">
            Ver exercícios ({activityLevel})
          </Link>
        </section>

        <section className="water-card">
          <h2>Água ao longo do dia</h2>
          <p className="muted">
            {state.water} de {goal} ml
          </p>
          <button
            type="button"
            className="primary-button full"
            onClick={() =>
              update((prev) => {
                const nextWater = prev.water + 250;
                return {
                  ...prev,
                  water: nextWater,
                  done: syncWaterHabit(prev.done, nextWater, goal),
                };
              })
            }
          >
            <Plus size={18} />
            Adicionar 250 ml
          </button>
          <p className="notice">
            A meta é uma referência editável. Siga a orientação de seu profissional, especialmente
            se houver restrição de líquidos.
          </p>
        </section>
      </div>

      {incompatible.length > 0 && (
        <section className="panel muted-panel">
          <h3>Receitas e bebidas que não atendem aos requisitos do seu plano</h3>
          <p className="muted">
            {incompatible.length}{" "}
            {incompatible.length === 1 ? "opção foi ocultada" : "opções foram ocultadas"} do seu
            plano diário por causa das suas preferências ou restrições.{" "}
            <Link href="/receitas" className="text-link">
              Ver lista completa em Receitas
            </Link>
          </p>
        </section>
      )}

      <section className="panel" style={{ marginTop: 20 }}>
        <div className="simple-care-header">
          <div>
            <h2>Alimentos a evitar e trocas inteligentes</h2>
            <p className="muted" style={{ marginTop: 4 }}>
              Consulte as 8 categorias do manual e veja substituições práticas sem radicalismo.
            </p>
          </div>
          <Link href="/alimentos-a-evitar" className="secondary-button">
            <BookOpen size={17} />
            Abrir guia
          </Link>
        </div>
      </section>

      {selectedRecipe && (
        <RecipeDetailModal recipe={selectedRecipe} close={() => setSelectedRecipe(null)} />
      )}
    </>
  );
}
