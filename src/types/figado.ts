export type RecipeCategory = "Café da manhã" | "Almoço" | "Jantar" | "Bebidas" | "Sobremesas";

export type ActivityLevel = "Iniciante" | "Moderado" | "Ativo";

export type PlanMode = "pending" | "standard" | "custom";

export interface Recipe {
  id: number;
  name: string;
  category: RecipeCategory;
  time: number;
  emoji: string;
  ingredients: string[];
  steps: string[];
  ebookNumber?: number;
  timeLabel?: string;
  servings?: string;
  subtitle?: string;
  whyGoodChoice?: string;
  tip?: string;
  variation?: string;
  howToConsume?: string;
  importantCares?: string;
  nutritionInfo?: string;
  isCustomGenerated?: boolean;
}

export interface ExerciseItem {
  id: string;
  name: string;
  level: ActivityLevel;
  steps: string[];
  ebookNumber?: number;
  subtitle?: string;
  objective?: string;
  materials?: string;
  ebookDuration?: string;
  tips?: string;
  skills?: string[];
}

export interface PlannerDay {
  day: number;
  cafeId: number;
  almocoId: number;
  jantarId: number;
  bebidaId: number;
  sobremesaId: number;
}

export interface AvoidFoodItem {
  name: string;
  reason: string;
  swap: string | null;
}

export interface AvoidFoodCategory {
  id: string;
  number: number;
  title: string;
  summary: string;
  foods: AvoidFoodItem[];
  tips: string[];
  dailyActions: string[];
}

export interface AvoidFoodsGuide {
  title: string;
  presentation: string;
  howToUse: string[];
  whatIsFattyLiver: string;
  riskFactors: string[];
  commonMistakes: string[];
  categories: AvoidFoodCategory[];
  balancedPlate: string[];
  quickSwaps: { avoid: string; choose: string }[];
  dailyStrategies: string[];
  outOfRoutineTips: string[];
  conclusion: string;
}

export interface Profile {
  name: string;
  goal: string;
  activity: string;
  preferences: string;
  customPreference?: string;
  restrictions: string;
  water: string;
}

export interface Entry {
  date: string;
  weight: string;
  waist: string;
  water: string;
  sleep: string;
  energy: string;
  soda: string;
  processed: string;
  alcohol: string;
  notes: string;
  exercise: number;
  meals: number;
}

export interface ShoppingItem {
  name: string;
  checked: boolean;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface AiRecipeConflict {
  id: number;
  reason: string;
}

export interface AiExerciseConflict {
  id: string;
  reason: string;
}

export interface AiPlanAdjustment {
  provider: "openai" | "local";
  model: string;
  updatedAt: string;
  profileSignature: string;
  summary: string;
  dailyFocusTip: string;
  suggestedExerciseSeconds: number;
  incompatibleRecipes: AiRecipeConflict[];
  incompatibleExercises: AiExerciseConflict[];
}

export interface AppState {
  planMode: PlanMode;
  profile: Profile | null;
  aiPlan?: AiPlanAdjustment | null;
  customRecipes?: Recipe[];
  date: string;
  done: string[];
  water: number;
  favorites: number[];
  shopping: ShoppingItem[];
  entries: Entry[];
  days: number[];
  swaps: Record<string, number>;
}

export type EbookCategory = "Receitas" | "Planejamento" | "Exercícios" | "Guias";

export interface EbookItem {
  slug: string;
  title: string;
  category: EbookCategory;
  description: string;
  fileName: string;
  downloadName: string;
  highlights: string;
  appRoute?: string;
  appRouteLabel?: string;
  sizeBytes?: number;
}
