import type { Recipe, RecipeCategory } from "@/types/figado";
import { ALMOCO_RECIPES } from "@/data/recipes/almoco";
import { BEBIDAS_RECIPES } from "@/data/recipes/bebidas";
import { CAFE_DA_MANHA_RECIPES } from "@/data/recipes/cafe-da-manha";
import { JANTAR_RECIPES } from "@/data/recipes/jantar";
import { SOBREMESAS_RECIPES } from "@/data/recipes/sobremesas";

export const RECIPE_CATEGORIES: RecipeCategory[] = [
  "Café da manhã",
  "Almoço",
  "Jantar",
  "Bebidas",
  "Sobremesas",
];

export const RECIPES: Recipe[] = [
  ...CAFE_DA_MANHA_RECIPES,
  ...ALMOCO_RECIPES,
  ...JANTAR_RECIPES,
  ...BEBIDAS_RECIPES,
  ...SOBREMESAS_RECIPES,
];
