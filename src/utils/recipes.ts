import { PLANNER_30_DAYS } from "@/data/cardapio";
import { RECIPES, RECIPE_CATEGORIES } from "@/data/recipes";
import type { AiPlanAdjustment, Profile, Recipe, RecipeCategory } from "@/types/figado";

export function clampPlanDay(day: number): number {
  if (!Number.isFinite(day)) return 1;
  return Math.max(1, Math.min(30, Math.trunc(day)));
}

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const MEAT_KEYWORDS = [
  "frango",
  "sobrecoxa",
  "peru",
  "carne",
  "patinho",
  "alcatra",
  "coxao",
  "almondega",
  "peixe",
  "salmao",
  "tilapia",
  "sardinha",
  "atum",
  "pescada",
  "merluza",
  "bacalhau",
  "camarao",
  "presunto",
  "bacon",
  "linguica",
  "salsicha",
];

const DAIRY_KEYWORDS = [
  "leite",
  "iogurte",
  "queijo",
  "ricota",
  "kefir",
  "requeijao",
  "cottage",
  "manteiga",
  "creme de leite",
  "parmesao",
  "mussarela",
];

function stripPlantMilkPhrases(normalized: string): string {
  return normalized.replace(
    /\bleite\s+(?:de\s+coco(?:\s+light)?|vegetal|de\s+amendoas?|de\s+aveia|de\s+soja|de\s+arroz)\b/g,
    "",
  );
}

export function recipeConflictsWithProfile(
  recipe: Recipe,
  profile: Profile | null,
  aiPlan: AiPlanAdjustment | null = null,
): string[] {
  if (!profile && !aiPlan) return [];

  const conflicts: string[] = [];
  const ingredientsNormalized = recipe.ingredients.map((item) => ({
    raw: item,
    norm: normalizeText(item),
  }));

  if (profile?.preferences === "Vegetariana") {
    for (const ing of ingredientsNormalized) {
      if (MEAT_KEYWORDS.some((meat) => ing.norm.includes(meat))) {
        conflicts.push(ing.raw);
      }
    }
  }

  if (profile?.preferences === "Sem lactose") {
    for (const ing of ingredientsNormalized) {
      const cleaned = stripPlantMilkPhrases(ing.norm);
      if (DAIRY_KEYWORDS.some((dairy) => cleaned.includes(dairy))) {
        conflicts.push(ing.raw);
      }
    }
  }

  const restrictions = (profile?.restrictions ?? "")
    .split(/[,;]+/)
    .map(normalizeText)
    .filter((token) => token.length >= 2);

  if (restrictions.length > 0) {
    const recipeNameNorm = normalizeText(recipe.name);
    for (const restriction of restrictions) {
      const matchedIngredient = ingredientsNormalized.find((ing) => ing.norm.includes(restriction));
      if (matchedIngredient) {
        conflicts.push(matchedIngredient.raw);
      } else if (recipeNameNorm.includes(restriction)) {
        conflicts.push(restriction);
      }
    }
  }

  const aiConflict = aiPlan?.incompatibleRecipes.find((item) => item.id === recipe.id);
  if (aiConflict) {
    const existingNorm = conflicts.map(normalizeText);
    for (const part of aiConflict.reason.split(";")) {
      const cleanedReason = part.replace(/^contém\s+/i, "").trim();
      const reasonNorm = normalizeText(cleanedReason);
      if (!reasonNorm) continue;
      const alreadyCovered = existingNorm.some(
        (existing) => reasonNorm.includes(existing) || existing.includes(reasonNorm),
      );
      if (!alreadyCovered) {
        conflicts.push(cleanedReason);
      }
    }
  }

  return Array.from(new Set(conflicts));
}

function getPlannedRecipeId(day: number, category: RecipeCategory): number | undefined {
  const entry = PLANNER_30_DAYS[day - 1];
  if (!entry) return undefined;
  switch (category) {
    case "Café da manhã":
      return entry.cafeId;
    case "Almoço":
      return entry.almocoId;
    case "Jantar":
      return entry.jantarId;
    case "Bebidas":
      return entry.bebidaId;
    case "Sobremesas":
      return entry.sobremesaId;
  }
}

export function getAllRecipes(customRecipes: Recipe[] = []): Recipe[] {
  if (customRecipes.length === 0) return RECIPES;
  const seen = new Set(RECIPES.map((r) => r.id));
  const extras = customRecipes.filter((r) => !seen.has(r.id));
  return [...RECIPES, ...extras];
}

export function dayRecipes(
  day: number,
  profile: Profile | null = null,
  aiPlan: AiPlanAdjustment | null = null,
  customRecipes: Recipe[] = [],
): Recipe[] {
  const safeDay = clampPlanDay(day);
  const catalog = getAllRecipes(customRecipes);

  return RECIPE_CATEGORIES.map((category) => {
    const list = catalog.filter((recipe) => recipe.category === category);
    const plannedId = getPlannedRecipeId(safeDay, category);
    const planned =
      list.find((recipe) => recipe.id === plannedId) ?? list[(safeDay - 1) % list.length]!;

    if (
      (!profile && !aiPlan) ||
      recipeConflictsWithProfile(planned, profile, aiPlan).length === 0
    ) {
      return planned;
    }

    const compatible = list.filter(
      (recipe) => recipeConflictsWithProfile(recipe, profile, aiPlan).length === 0,
    );
    if (compatible.length === 0) return planned;
    return compatible[(safeDay - 1) % compatible.length]!;
  });
}

export function alternateRecipe(
  id: number,
  profile: Profile | null = null,
  aiPlan: AiPlanAdjustment | null = null,
  customRecipes: Recipe[] = [],
): Recipe {
  const catalog = getAllRecipes(customRecipes);
  const current = catalog.find((recipe) => recipe.id === id);
  if (!current) return catalog[0]!;

  const list = catalog.filter((recipe) => recipe.category === current.category);
  const compatible = list.filter(
    (recipe) => recipeConflictsWithProfile(recipe, profile, aiPlan).length === 0,
  );
  const pool = compatible.length > 0 ? compatible : list;
  const currentIndex = pool.findIndex((recipe) => recipe.id === id);
  if (currentIndex === -1) return pool[0]!;
  return pool[(currentIndex + 1) % pool.length]!;
}

export function resolveMealForDay(
  day: number,
  baseRecipe: Recipe,
  swaps: Record<string, number>,
  profile: Profile | null,
  aiPlan: AiPlanAdjustment | null = null,
  customRecipes: Recipe[] = [],
): Recipe {
  const swappedId = swaps[`${day}-${baseRecipe.category}`];
  if (!swappedId) return baseRecipe;

  const catalog = getAllRecipes(customRecipes);
  const swapped = catalog.find((item) => item.id === swappedId);
  if (!swapped) return baseRecipe;

  const swappedHasConflict = recipeConflictsWithProfile(swapped, profile, aiPlan).length > 0;
  const baseHasConflict = recipeConflictsWithProfile(baseRecipe, profile, aiPlan).length > 0;

  if (swappedHasConflict && !baseHasConflict) {
    return baseRecipe;
  }

  return swapped;
}

export interface CategorizedRecipe {
  recipe: Recipe;
  conflicts: string[];
}

export function splitRecipesByPlan(
  list: Recipe[],
  profile: Profile | null,
  aiPlan: AiPlanAdjustment | null = null,
): { compatible: Recipe[]; incompatible: CategorizedRecipe[] } {
  if (!profile && !aiPlan) {
    return { compatible: list, incompatible: [] };
  }

  const compatible: Recipe[] = [];
  const incompatible: CategorizedRecipe[] = [];

  for (const recipe of list) {
    const conflicts = recipeConflictsWithProfile(recipe, profile, aiPlan);
    if (conflicts.length === 0) {
      compatible.push(recipe);
    } else {
      incompatible.push({ recipe, conflicts });
    }
  }

  return { compatible, incompatible };
}
