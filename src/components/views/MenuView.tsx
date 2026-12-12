"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, Check, RefreshCw, ShoppingBasket } from "lucide-react";
import { useState } from "react";
import { PageHeading } from "@/components/common/PageHeading";
import { RecipeDetailModal } from "@/components/modals/RecipeDetailModal";
import { PLANNER_30_DAYS_NOTE } from "@/data/cardapio";
import { RECIPES } from "@/data/recipes";
import { useApp } from "@/hooks/useApp";
import type { Recipe } from "@/types/figado";
import {
  getActiveAiPlan,
  getActiveCustomRecipes,
  getActivePlanProfile,
  getCurrentPlanDay,
} from "@/utils/habits";
import {
  alternateRecipe,
  clampPlanDay,
  dayRecipes,
  recipeConflictsWithProfile,
  resolveMealForDay,
  splitRecipesByPlan,
} from "@/utils/recipes";
import { extractShoppingNamesFromIngredients, mergeShoppingItems } from "@/utils/shopping";

export function MenuView() {
  const { state, update } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawDay = Number(searchParams.get("day"));
  const hasDayParam = searchParams.has("day") && Number.isFinite(rawDay);
  const activeProfile = getActivePlanProfile(state);
  const activeAiPlan = getActiveAiPlan(state);
  const activeCustomRecipes = getActiveCustomRecipes(state);
  const day = clampPlanDay(hasDayParam ? rawDay : getCurrentPlanDay(state.days));
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [added, setAdded] = useState(false);

  const dailyMeals = dayRecipes(day, activeProfile, activeAiPlan, activeCustomRecipes).map((base) =>
    resolveMealForDay(day, base, state.swaps, activeProfile, activeAiPlan, activeCustomRecipes),
  );
  const { incompatible } = splitRecipesByPlan(RECIPES, activeProfile, activeAiPlan);

  function addWeekToShopping() {
    const weekStart = Math.floor((day - 1) / 7) * 7 + 1;
    const daysCount = Math.min(7, 31 - weekStart);
    const weekIngredients = Array.from({ length: daysCount }, (_, index) => {
      const targetDay = weekStart + index;
      return dayRecipes(targetDay, activeProfile, activeAiPlan, activeCustomRecipes).map((base) =>
        resolveMealForDay(
          targetDay,
          base,
          state.swaps,
          activeProfile,
          activeAiPlan,
          activeCustomRecipes,
        ),
      );
    })
      .flat()
      .flatMap((recipe) => recipe.ingredients);

    update((prev) => ({
      ...prev,
      shopping: mergeShoppingItems(
        prev.shopping,
        extractShoppingNamesFromIngredients(weekIngredients),
      ),
    }));
    setAdded(true);
  }

  return (
    <>
      <PageHeading
        eyebrow="CARDÁPIO PARA 30 DIAS · MANUAL DO FÍGADO MAGRO"
        title="Seu cardápio de 30 dias"
        description={
          activeProfile
            ? `Cardápio ajustado às preferências e restrições do seu plano personalizado. ${PLANNER_30_DAYS_NOTE}`
            : `Sugestões organizadas dia a dia sem pratos inventados. ${PLANNER_30_DAYS_NOTE}`
        }
      />

      <div className="day-grid">
        {Array.from({ length: 30 }, (_, index) => {
          const dayNumber = index + 1;
          const isCompleted = state.days.includes(dayNumber);
          return (
            <button
              type="button"
              key={dayNumber}
              className={`day-button ${day === dayNumber ? "active" : ""} ${isCompleted ? "done" : ""}`}
              onClick={() => {
                router.replace(`/cardapio?day=${dayNumber}`, { scroll: false });
                setAdded(false);
              }}
            >
              Dia {dayNumber}
              {isCompleted ? " ✓" : ""}
            </button>
          );
        })}
      </div>

      <section className="panel">
        <div className="section-title">
          <h2>O que tem para o dia {day}?</h2>
          <button
            type="button"
            className="secondary-button"
            onClick={() =>
              update((prev) => ({
                ...prev,
                days: prev.days.includes(day)
                  ? prev.days.filter((item) => item !== day)
                  : [...prev.days, day],
              }))
            }
          >
            <Check size={16} />
            {state.days.includes(day) ? "Dia concluído" : "Concluir dia"}
          </button>
        </div>

        {dailyMeals.map((recipe) => {
          const conflicts = recipeConflictsWithProfile(recipe, activeProfile, activeAiPlan);
          return (
            <div className="list-row" key={recipe.category}>
              <span style={{ fontSize: 30 }} aria-hidden="true">
                {recipe.emoji}
              </span>
              <div>
                <p className="eyebrow">
                  {recipe.category === "Sobremesas"
                    ? "SOBREMESA OPCIONAL"
                    : recipe.category.toUpperCase()}
                </p>
                <button
                  type="button"
                  className="recipe-name"
                  onClick={() => setSelectedRecipe(recipe)}
                >
                  {recipe.name}
                </button>
                <p className="muted">
                  {recipe.timeLabel ?? `${recipe.time} min`} · {recipe.servings ?? "1 porção"}
                </p>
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
                onClick={() => {
                  update((prev) => ({
                    ...prev,
                    swaps: {
                      ...prev.swaps,
                      [`${day}-${recipe.category}`]: alternateRecipe(
                        recipe.id,
                        activeProfile,
                        activeAiPlan,
                        activeCustomRecipes,
                      ).id,
                    },
                  }));
                  setAdded(false);
                }}
              >
                <RefreshCw size={18} />
              </button>
            </div>
          );
        })}
      </section>

      <div className="action-row">
        <button type="button" className="primary-button" onClick={addWeekToShopping}>
          <ShoppingBasket size={18} />
          {added ? "Ingredientes adicionados" : "Gerar lista de compras da semana"}
        </button>
        {added && (
          <Link href="/compras" className="secondary-button">
            Ver lista de compras
          </Link>
        )}
      </div>

      {incompatible.length > 0 && (
        <section className="panel muted-panel" style={{ marginTop: 24 }}>
          <h2>Receitas e bebidas que não atendem aos requisitos do seu plano</h2>
          <p className="muted" style={{ marginTop: 6 }}>
            Estes itens foram retirados das sugestões do seu cardápio por conterem ingredientes fora
            do seu plano:
          </p>
          {incompatible.map(({ recipe, conflicts }) => (
            <div className="list-row" key={recipe.id}>
              <span style={{ fontSize: 26 }} aria-hidden="true">
                {recipe.emoji}
              </span>
              <div>
                <p className="eyebrow">{recipe.category}</p>
                <button
                  type="button"
                  className="recipe-name"
                  onClick={() => setSelectedRecipe(recipe)}
                >
                  {recipe.name}
                </button>
                <p className="inline-warning">
                  <AlertTriangle size={13} aria-hidden="true" /> Contém {conflicts.join(", ")}
                </p>
              </div>
            </div>
          ))}
        </section>
      )}

      {selectedRecipe && (
        <RecipeDetailModal recipe={selectedRecipe} close={() => setSelectedRecipe(null)} />
      )}
    </>
  );
}
