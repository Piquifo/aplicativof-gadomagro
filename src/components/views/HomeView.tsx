"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  Droplets,
  Footprints,
  Plus,
  RefreshCw,
  RotateCcw,
  Sun,
} from "lucide-react";
import { useState } from "react";
import { SectionTitle } from "@/components/common/SectionTitle";
import { RecipeDetailModal } from "@/components/modals/RecipeDetailModal";
import { MEDICAL_NOTICE } from "@/constants/notices";
import { useApp } from "@/hooks/useApp";
import type { Recipe } from "@/types/figado";
import { formatExerciseDuration } from "@/utils/exercises";
import {
  countHomeCompletedHabits,
  getActiveActivityLevel,
  getActiveAiPlan,
  getActiveCustomRecipes,
  getActiveExerciseSeconds,
  getActivePlanProfile,
  getActiveWaterGoal,
  getCurrentPlanDay,
  HOME_TOTAL_HABITS,
  homeCompletion,
  syncWaterHabit,
} from "@/utils/habits";
import {
  alternateRecipe,
  dayRecipes,
  recipeConflictsWithProfile,
  resolveMealForDay,
} from "@/utils/recipes";

export function HomeView() {
  const { state, update } = useApp();
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const profileName = state.profile?.name.trim();
  const activeProfile = getActivePlanProfile(state);
  const activeAiPlan = getActiveAiPlan(state);
  const activeCustomRecipes = getActiveCustomRecipes(state);
  const completedCount = countHomeCompletedHabits(state.done);
  const percent = homeCompletion(state.done);
  const goal = getActiveWaterGoal(state);
  const activityLevel = getActiveActivityLevel(state);
  const exerciseSeconds = getActiveExerciseSeconds(state);
  const currentDay = getCurrentPlanDay(state.days);

  const totalCups = Math.max(1, Math.ceil(goal / 250));
  const cupsDone = Math.floor(state.water / 250);
  const waterPercent = Math.min(100, Math.round((state.water / goal) * 100));
  const exerciseDone = state.done.includes("Exercício");

  const meals = dayRecipes(currentDay, activeProfile, activeAiPlan, activeCustomRecipes)
    .slice(0, 3)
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

  function toggleHabit(id: string) {
    update((prev) => ({
      ...prev,
      done: prev.done.includes(id) ? prev.done.filter((item) => item !== id) : [...prev.done, id],
    }));
  }

  function changeWater(deltaMl: number) {
    update((prev) => {
      const nextWater = Math.max(0, prev.water + deltaMl);
      return {
        ...prev,
        water: nextWater,
        done: syncWaterHabit(prev.done, nextWater, goal),
      };
    });
  }

  return (
    <>
      <header className="simple-greeting">
        <div>
          <h1>
            {profileName ? `Olá, ${profileName}!` : "Sua rotina de hoje"}
            <span className="greeting-sun" aria-hidden="true">
              ☀
            </span>
          </h1>
          <p className="description">
            {activeProfile
              ? `Plano personalizado (${activeProfile.goal.toLowerCase()} · nível ${activityLevel.toLowerCase()}).`
              : "Plano padrão saudável: alimentação leve para cuidar do seu fígado no dia a dia."}
          </p>
        </div>
        <span className="date-pill">
          <Sun size={16} aria-hidden="true" />
          Dia {currentDay} de 30
        </span>
      </header>

      <section className="panel simple-progress-card">
        <div className="simple-progress-header">
          <div>
            <h2>Seu dia hoje</h2>
            <p className="muted">
              <strong>
                {completedCount} de {HOME_TOTAL_HABITS} passos concluídos
              </strong>{" "}
              (3 refeições, água e exercício)
            </p>
          </div>
          <Link href="/plano" className="text-link">
            Ver plano completo <ArrowRight size={16} />
          </Link>
        </div>

        <div
          className="simple-progress-track"
          role="progressbar"
          aria-label="Progresso dos passos de hoje"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="simple-progress-fill" style={{ width: `${percent}%` }} />
        </div>

        <p className="simple-progress-status">
          {completedCount === HOME_TOTAL_HABITS
            ? "Você completou todos os passos principais de hoje!"
            : `Faltam ${HOME_TOTAL_HABITS - completedCount} ${
                HOME_TOTAL_HABITS - completedCount === 1 ? "passo" : "passos"
              } para concluir o dia.`}
        </p>
      </section>

      <SectionTitle title="Suas refeições de hoje" to="/cardapio" label="Ver cardápio completo" />

      <section className="simple-meal-list">
        {meals.map((recipe) => {
          const isCompleted = state.done.includes(recipe.category);
          const conflicts = recipeConflictsWithProfile(recipe, activeProfile, activeAiPlan);

          return (
            <article
              className={`simple-meal-row ${isCompleted ? "done" : ""}`}
              key={recipe.category}
            >
              <div className="simple-meal-info">
                <span className="simple-meal-emoji" aria-hidden="true">
                  {recipe.emoji}
                </span>
                <div>
                  <span className="eyebrow">{recipe.category}</span>
                  <h3 className="simple-meal-title">{recipe.name}</h3>
                  <p className="muted">
                    {recipe.timeLabel ?? `${recipe.time} min`} · {recipe.servings ?? "1 porção"}
                  </p>
                  {conflicts.length > 0 && (
                    <p className="inline-warning">
                      <AlertTriangle size={14} aria-hidden="true" /> Atenção: contém{" "}
                      {conflicts.join(", ")}
                    </p>
                  )}
                </div>
              </div>

              <div className="simple-meal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setSelectedRecipe(recipe)}
                >
                  <BookOpen size={17} />
                  Ver receita
                </button>

                <button
                  type="button"
                  className="secondary-button"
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
                  Trocar prato
                </button>

                <button
                  type="button"
                  className={isCompleted ? "done-button" : "primary-button"}
                  aria-pressed={isCompleted}
                  onClick={() => toggleHabit(recipe.category)}
                >
                  <Check size={18} />
                  {isCompleted ? "Já fiz" : "Marcar como feito"}
                </button>
              </div>
            </article>
          );
        })}
      </section>

      <SectionTitle title="Água e movimento de hoje" />

      <div className="two-columns">
        <section className="water-card simple-care-card">
          <div className="simple-care-header">
            <h3>
              <Droplets size={22} aria-hidden="true" /> Água de hoje
            </h3>
            <span className="simple-care-badge">
              {cupsDone} de {totalCups} copos
            </span>
          </div>

          <p className="simple-care-metric">
            <strong>{state.water.toLocaleString("pt-BR")} ml</strong>{" "}
            <span>de {goal.toLocaleString("pt-BR")} ml</span>
          </p>

          <div
            className="simple-progress-track water-track"
            role="progressbar"
            aria-label="Água ingerida hoje"
            aria-valuenow={waterPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="simple-progress-fill water-fill"
              style={{ width: `${waterPercent}%` }}
            />
          </div>

          <div className="simple-care-actions">
            <button type="button" className="primary-button full" onClick={() => changeWater(250)}>
              <Plus size={18} />
              Tomei 1 copo (250 ml)
            </button>

            <button
              type="button"
              className="secondary-button full"
              disabled={state.water <= 0}
              onClick={() => changeWater(-250)}
            >
              <RotateCcw size={17} />
              Desfazer último copo (-250 ml)
            </button>
          </div>
        </section>

        <section className="panel simple-care-card simple-movement-panel">
          <div className="simple-care-header">
            <h3>
              <Footprints size={22} aria-hidden="true" /> Movimento · {activityLevel}
            </h3>
            {exerciseDone && <span className="simple-care-badge done">Feito hoje ✓</span>}
          </div>

          <p className="muted">
            Sugestão para o seu plano: {formatExerciseDuration(exerciseSeconds)} por exercício, em
            casa e no seu ritmo.
          </p>

          <div className="simple-care-actions">
            <button
              type="button"
              className={exerciseDone ? "done-button full" : "primary-button full"}
              aria-pressed={exerciseDone}
              onClick={() => toggleHabit("Exercício")}
            >
              <Check size={18} />
              {exerciseDone ? "Exercício concluído" : "Marcar exercício como feito"}
            </button>

            <Link href="/exercicios" className="secondary-button full">
              Ver exercícios passo a passo
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </div>

      <div className="action-row" style={{ marginBottom: 8 }}>
        <Link href="/alimentos-a-evitar" className="secondary-button">
          <BookOpen size={17} />
          Guia: alimentos a evitar e trocas inteligentes
        </Link>
      </div>

      <p className="safety-footer">{MEDICAL_NOTICE}</p>

      {selectedRecipe && (
        <RecipeDetailModal recipe={selectedRecipe} close={() => setSelectedRecipe(null)} />
      )}
    </>
  );
}
