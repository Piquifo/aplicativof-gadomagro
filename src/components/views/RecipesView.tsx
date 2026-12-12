"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, BookOpen, Heart, Search } from "lucide-react";
import { useState } from "react";
import { PageHeading } from "@/components/common/PageHeading";
import { RecipeDetailModal } from "@/components/modals/RecipeDetailModal";
import { RECIPE_CATEGORIES, RECIPES } from "@/data/recipes";
import { useApp } from "@/hooks/useApp";
import type { Recipe } from "@/types/figado";
import { getActiveAiPlan, getActiveCustomRecipes, getActivePlanProfile } from "@/utils/habits";
import { getAllRecipes, splitRecipesByPlan } from "@/utils/recipes";

export function RecipesView() {
  const { state, update } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const q = searchParams.get("q") ?? "";
  const categoryParam = searchParams.get("category") ?? "";
  const timeParam = Number(searchParams.get("time") ?? 0);
  const favoritesOnly = searchParams.get("favorites") === "true";

  function updateSearch(patch: Record<string, string | number | boolean | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(patch)) {
      if (val === undefined || val === "" || val === false || val === 0) {
        params.delete(key);
      } else {
        params.set(key, String(val));
      }
    }
    const query = params.toString();
    router.replace(query ? `/receitas?${query}` : "/receitas", { scroll: false });
  }

  const activeProfile = getActivePlanProfile(state);
  const activeAiPlan = getActiveAiPlan(state);
  const activeCustomRecipes = getActiveCustomRecipes(state);
  const customPreference = activeProfile?.customPreference?.trim();
  const catalog = getAllRecipes(activeCustomRecipes);

  const matchingFilters = catalog.filter((recipe) => {
    if (categoryParam && recipe.category !== categoryParam) return false;
    if (timeParam > 0 && recipe.time > timeParam) return false;
    if (favoritesOnly && !state.favorites.includes(recipe.id)) return false;

    const query = q.toLocaleLowerCase();
    if (!query) return true;

    return `${recipe.name} ${recipe.ingredients.join(" ")}`.toLocaleLowerCase().includes(query);
  });

  const { compatible, incompatible } = splitRecipesByPlan(
    matchingFilters,
    activeProfile,
    activeAiPlan,
  );

  function renderRecipeCard(recipe: Recipe, conflicts: string[] = []) {
    const isFavorite = state.favorites.includes(recipe.id);
    return (
      <article
        className={`recipe-tile ${conflicts.length > 0 ? "incompatible-tile" : ""}`}
        key={recipe.id}
      >
        <button
          type="button"
          className="recipe-illustration"
          onClick={() => setSelectedRecipe(recipe)}
          aria-label={`Ver ${recipe.name}`}
        >
          {recipe.emoji}
        </button>
        <div className="section-title">
          <h3>{recipe.name}</h3>
          <button
            type="button"
            className="icon-button"
            aria-label={`Favoritar ${recipe.name}`}
            aria-pressed={isFavorite}
            onClick={() =>
              update((prev) => ({
                ...prev,
                favorites: isFavorite
                  ? prev.favorites.filter((id) => id !== recipe.id)
                  : [...prev.favorites, recipe.id],
              }))
            }
          >
            <Heart size={19} fill={isFavorite ? "currentColor" : "none"} />
          </button>
        </div>
        <p className="muted">
          {recipe.category === "Sobremesas" ? "Sem açúcar adicionado" : recipe.category} ·{" "}
          {recipe.timeLabel ?? `${recipe.time} min`}
          {recipe.servings ? ` · ${recipe.servings}` : ""}
        </p>
        {recipe.isCustomGenerated && (
          <p className="custom-recipe-badge">Adaptada para o seu plano</p>
        )}
        {conflicts.length > 0 && (
          <p className="inline-warning">
            <AlertTriangle size={14} aria-hidden="true" /> Não atende ao seu plano: contém{" "}
            {conflicts.join(", ")}
          </p>
        )}
        <button
          type="button"
          className="secondary-button full"
          onClick={() => setSelectedRecipe(recipe)}
        >
          Ver receita
        </button>
      </article>
    );
  }

  return (
    <>
      <PageHeading
        eyebrow="COMIDA DE VERDADE, SEM COMPLICAÇÃO"
        title="Receitas e bebidas para a sua rotina"
        description={
          activeProfile
            ? "Mostramos primeiro as opções compatíveis com o seu plano personalizado."
            : "Opções saudáveis do plano padrão, simples de preparar e sem açúcar adicionado."
        }
      />

      <div className="filters">
        <input
          aria-label="Buscar receitas ou ingredientes"
          placeholder="Buscar receita ou ingrediente…"
          value={q}
          onChange={(e) => updateSearch({ q: e.target.value })}
        />
        <select
          aria-label="Tempo de preparo"
          value={Number.isFinite(timeParam) ? timeParam : 0}
          onChange={(e) => updateSearch({ time: Number(e.target.value) })}
        >
          <option value="0">Qualquer tempo</option>
          <option value="10">Até 10 minutos</option>
          <option value="20">Até 20 minutos</option>
          <option value="30">Até 30 minutos</option>
          <option value="45">Até 45 minutos</option>
        </select>
        <button
          type="button"
          className={`chip ${favoritesOnly ? "selected" : ""}`}
          onClick={() => updateSearch({ favorites: !favoritesOnly })}
        >
          ♡ Favoritas
        </button>
        <Link href="/alimentos-a-evitar" className="chip">
          <BookOpen size={15} aria-hidden="true" /> O que evitar
        </Link>
      </div>

      <div className="filters">
        {["Todas", ...RECIPE_CATEGORIES].map((category) => (
          <button
            type="button"
            className={`chip ${(categoryParam || "Todas") === category ? "selected" : ""}`}
            key={category}
            onClick={() => updateSearch({ category: category === "Todas" ? "" : category })}
          >
            {category === "Sobremesas" ? "Sem açúcar adicionado" : category}
          </button>
        ))}
      </div>

      {activeAiPlan?.summary && <p className="notice">{activeAiPlan.summary}</p>}

      {activeProfile?.preferences === "Outros" && customPreference && !activeAiPlan?.summary && (
        <p className="notice">
          Sua preferência alimentar ({customPreference}): confira os ingredientes antes de preparar.
        </p>
      )}

      {compatible.length > 0 ? (
        <div className="recipe-grid">{compatible.map((recipe) => renderRecipeCard(recipe))}</div>
      ) : (
        <div className="empty-state">
          <Search size={32} />
          <h2>Nenhuma receita compatível neste filtro</h2>
          <p className="muted">
            {incompatible.length > 0
              ? "As opções encontradas neste filtro estão na seção abaixo por terem ingredientes fora do seu plano."
              : "Tente outro ingrediente ou retire um dos filtros."}
          </p>
        </div>
      )}

      {incompatible.length > 0 && (
        <section className="incompatible-section">
          <h2>Receitas e bebidas que não atendem aos requisitos do seu plano</h2>
          <p className="muted" style={{ marginBottom: 18 }}>
            Separamos estas opções porque contêm ingredientes que você preferiu evitar no seu plano
            personalizado.
          </p>
          <div className="recipe-grid">
            {incompatible.map(({ recipe, conflicts }) => renderRecipeCard(recipe, conflicts))}
          </div>
        </section>
      )}

      <p className="notice">
        Todas as {RECIPES.length} receitas oficiais do Manual do Fígado Magro (Café da manhã,
        Almoço, Jantar, Bebidas e Sobremesas sem açúcar)
        {activeCustomRecipes.length > 0
          ? `, além de ${activeCustomRecipes.length} ${
              activeCustomRecipes.length === 1
                ? "receita adaptada para o seu plano"
                : "receitas adaptadas para o seu plano"
            }`
          : ""}
        . Verifique os ingredientes e adapte às suas preferências e restrições.
      </p>

      {selectedRecipe && (
        <RecipeDetailModal recipe={selectedRecipe} close={() => setSelectedRecipe(null)} />
      )}
    </>
  );
}
