"use client";

import { AlertTriangle, Heart, ShoppingBasket } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/common/Modal";
import { useApp } from "@/hooks/useApp";
import type { Recipe } from "@/types/figado";
import { getActiveAiPlan, getActivePlanProfile } from "@/utils/habits";
import { recipeConflictsWithProfile } from "@/utils/recipes";
import { extractShoppingNamesFromIngredients, mergeShoppingItems } from "@/utils/shopping";

export function RecipeDetailModal({ recipe, close }: { recipe: Recipe; close: () => void }) {
  const { state, update } = useApp();
  const [added, setAdded] = useState(false);
  const favorite = state.favorites.includes(recipe.id);
  const activeProfile = getActivePlanProfile(state);
  const activeAiPlan = getActiveAiPlan(state);
  const conflicts = recipeConflictsWithProfile(recipe, activeProfile, activeAiPlan);
  const customPreference =
    activeProfile?.preferences === "Outros" ? activeProfile.customPreference?.trim() : "";

  const timeText = recipe.timeLabel ?? `${recipe.time} min`;
  const servingsText = recipe.servings ?? "1 porção";

  return (
    <Modal title={recipe.name} close={close}>
      <div className="recipe-illustration" aria-hidden="true">
        {recipe.emoji}
      </div>
      <p className="muted">
        {recipe.category === "Sobremesas" ? "Sem açúcar adicionado" : recipe.category} · {timeText}{" "}
        · {servingsText}
      </p>

      {recipe.isCustomGenerated && (
        <p className="custom-recipe-badge" style={{ marginTop: 8 }}>
          Sugestão adaptada para o seu plano
        </p>
      )}

      {recipe.subtitle && (
        <p className="muted" style={{ marginTop: 8 }}>
          {recipe.subtitle}
        </p>
      )}

      {conflicts.length > 0 && (
        <p className="warning-notice">
          <AlertTriangle size={16} />
          Atenção às suas preferências/restrições: contém {conflicts.join(", ")}.
        </p>
      )}

      {customPreference && (
        <p className="notice">
          Sua preferência ({customPreference}): confira os ingredientes abaixo antes de preparar.
        </p>
      )}

      <h3>Ingredientes</h3>
      <ul>
        {recipe.ingredients.map((ingredient) => (
          <li key={ingredient}>{ingredient}</li>
        ))}
      </ul>

      <h3>Modo de preparo</h3>
      <ol>
        {recipe.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      {(recipe.whyGoodChoice ||
        recipe.tip ||
        recipe.variation ||
        recipe.howToConsume ||
        recipe.importantCares ||
        recipe.nutritionInfo) && (
        <div className="recipe-notes-box">
          {recipe.whyGoodChoice && (
            <p>
              <strong>Por que faz bem:</strong> {recipe.whyGoodChoice}
            </p>
          )}
          {recipe.tip && (
            <p>
              <strong>Dica:</strong> {recipe.tip}
            </p>
          )}
          {recipe.variation && (
            <p>
              <strong>Variação:</strong> {recipe.variation}
            </p>
          )}
          {recipe.howToConsume && (
            <p>
              <strong>Como consumir:</strong> {recipe.howToConsume}
            </p>
          )}
          {recipe.importantCares && (
            <p>
              <strong>Cuidados importantes:</strong> {recipe.importantCares}
            </p>
          )}
          {recipe.nutritionInfo && (
            <p>
              <strong>Destaques:</strong> {recipe.nutritionInfo}
            </p>
          )}
        </div>
      )}

      <button
        type="button"
        className="primary-button full"
        onClick={() => {
          update((prev) => ({
            ...prev,
            shopping: mergeShoppingItems(
              prev.shopping,
              extractShoppingNamesFromIngredients(recipe.ingredients),
            ),
          }));
          setAdded(true);
        }}
      >
        <ShoppingBasket size={18} />
        {added ? "Adicionado à lista" : "Adicionar à lista de compras"}
      </button>

      <button
        type="button"
        className="secondary-button full"
        onClick={() =>
          update((prev) => ({
            ...prev,
            favorites: favorite
              ? prev.favorites.filter((id) => id !== recipe.id)
              : [...prev.favorites, recipe.id],
          }))
        }
      >
        <Heart size={18} fill={favorite ? "currentColor" : "none"} />
        {favorite ? "Remover dos favoritos" : "Favoritar"}
      </button>
    </Modal>
  );
}
