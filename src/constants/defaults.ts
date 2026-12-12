import type {
  AiPlanAdjustment,
  AppState,
  PlanMode,
  Profile,
  Recipe,
  RecipeCategory,
} from "@/types/figado";

export const STORAGE_KEY = "figado-magro-app-v1";

export const DEFAULT_PROFILE: Profile = {
  name: "",
  goal: "Alimentação equilibrada",
  activity: "Iniciante",
  preferences: "Sem preferência",
  customPreference: "",
  restrictions: "",
  water: "2000",
};

export const INITIAL_APP_STATE: AppState = {
  planMode: "pending",
  profile: null,
  aiPlan: null,
  customRecipes: [],
  date: "",
  done: [],
  water: 0,
  favorites: [],
  shopping: [],
  entries: [],
  days: [],
  swaps: {},
};

function sanitizeProfile(raw: unknown): Profile | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Partial<Profile>;
  return {
    name: typeof data.name === "string" ? data.name : "",
    goal: typeof data.goal === "string" ? data.goal : DEFAULT_PROFILE.goal,
    activity: typeof data.activity === "string" ? data.activity : DEFAULT_PROFILE.activity,
    preferences:
      typeof data.preferences === "string" ? data.preferences : DEFAULT_PROFILE.preferences,
    customPreference: typeof data.customPreference === "string" ? data.customPreference : "",
    restrictions: typeof data.restrictions === "string" ? data.restrictions : "",
    water: typeof data.water === "string" ? data.water : DEFAULT_PROFILE.water,
  };
}

function sanitizePlanMode(rawMode: unknown, profile: Profile | null): PlanMode {
  if (rawMode === "pending" || rawMode === "standard" || rawMode === "custom") {
    return rawMode;
  }
  return profile ? "custom" : "pending";
}

export function sanitizeAiPlan(raw: unknown): AiPlanAdjustment | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Partial<AiPlanAdjustment>;
  if (typeof data.summary !== "string" || !data.summary.trim()) return null;

  const incompatibleRecipes = Array.isArray(data.incompatibleRecipes)
    ? data.incompatibleRecipes
        .filter(
          (item): item is { id: number; reason: string } =>
            Boolean(item) &&
            typeof item === "object" &&
            typeof item.id === "number" &&
            Number.isInteger(item.id) &&
            typeof item.reason === "string" &&
            item.reason.trim().length > 0,
        )
        .map((item) => ({ id: item.id, reason: item.reason.trim() }))
    : [];

  const incompatibleExercises = Array.isArray(data.incompatibleExercises)
    ? data.incompatibleExercises
        .filter(
          (item): item is { id: string; reason: string } =>
            Boolean(item) &&
            typeof item === "object" &&
            typeof item.id === "string" &&
            item.id.trim().length > 0 &&
            typeof item.reason === "string" &&
            item.reason.trim().length > 0,
        )
        .map((item) => ({ id: item.id.trim(), reason: item.reason.trim() }))
    : [];

  const rawSeconds = data.suggestedExerciseSeconds;
  const suggestedExerciseSeconds =
    typeof rawSeconds === "number" && Number.isFinite(rawSeconds) && rawSeconds >= 30
      ? Math.min(300, Math.round(rawSeconds))
      : 60;

  return {
    provider: data.provider === "openai" ? "openai" : "local",
    model: typeof data.model === "string" && data.model.trim() ? data.model.trim() : "local-rules",
    updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : "",
    profileSignature: typeof data.profileSignature === "string" ? data.profileSignature : "",
    summary: data.summary.trim(),
    dailyFocusTip: typeof data.dailyFocusTip === "string" ? data.dailyFocusTip.trim() : "",
    suggestedExerciseSeconds,
    incompatibleRecipes,
    incompatibleExercises,
  };
}

const VALID_RECIPE_CATEGORIES = new Set<RecipeCategory>([
  "Café da manhã",
  "Almoço",
  "Jantar",
  "Bebidas",
  "Sobremesas",
]);

function isValidRecipeCategory(value: unknown): value is RecipeCategory {
  return typeof value === "string" && VALID_RECIPE_CATEGORIES.has(value as RecipeCategory);
}

export function sanitizeCustomRecipes(raw: unknown): Recipe[] {
  if (!Array.isArray(raw)) return [];

  const result: Recipe[] = [];
  const seenIds = new Set<number>();

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const r = item as Partial<Recipe>;
    if (
      typeof r.id !== "number" ||
      !Number.isInteger(r.id) ||
      seenIds.has(r.id) ||
      typeof r.name !== "string" ||
      !r.name.trim() ||
      !isValidRecipeCategory(r.category) ||
      !Array.isArray(r.ingredients) ||
      !Array.isArray(r.steps)
    ) {
      continue;
    }

    const ingredients = r.ingredients
      .filter((entry): entry is string => typeof entry === "string" && entry.trim().length > 0)
      .map((entry) => entry.trim());
    const steps = r.steps
      .filter((entry): entry is string => typeof entry === "string" && entry.trim().length > 0)
      .map((entry) => entry.trim());

    if (ingredients.length === 0 || steps.length === 0) continue;

    seenIds.add(r.id);
    const time =
      typeof r.time === "number" && Number.isFinite(r.time) && r.time > 0
        ? Math.min(180, Math.round(r.time))
        : 15;

    result.push({
      id: r.id,
      name: r.name.trim(),
      category: r.category,
      time,
      emoji: typeof r.emoji === "string" && r.emoji.trim() ? r.emoji.trim() : "🍽️",
      ingredients,
      steps,
      ...(typeof r.timeLabel === "string" && r.timeLabel.trim()
        ? { timeLabel: r.timeLabel.trim() }
        : {}),
      ...(typeof r.servings === "string" && r.servings.trim()
        ? { servings: r.servings.trim() }
        : {}),
      ...(typeof r.subtitle === "string" && r.subtitle.trim()
        ? { subtitle: r.subtitle.trim() }
        : {}),
      ...(typeof r.whyGoodChoice === "string" && r.whyGoodChoice.trim()
        ? { whyGoodChoice: r.whyGoodChoice.trim() }
        : {}),
      ...(typeof r.tip === "string" && r.tip.trim() ? { tip: r.tip.trim() } : {}),
      ...(typeof r.variation === "string" && r.variation.trim()
        ? { variation: r.variation.trim() }
        : {}),
      ...(typeof r.howToConsume === "string" && r.howToConsume.trim()
        ? { howToConsume: r.howToConsume.trim() }
        : {}),
      ...(typeof r.importantCares === "string" && r.importantCares.trim()
        ? { importantCares: r.importantCares.trim() }
        : {}),
      ...(typeof r.nutritionInfo === "string" && r.nutritionInfo.trim()
        ? { nutritionInfo: r.nutritionInfo.trim() }
        : {}),
      isCustomGenerated: true,
    });
  }

  return result;
}

export function sanitizeLoadedState(raw: unknown): AppState {
  if (!raw || typeof raw !== "object") {
    return INITIAL_APP_STATE;
  }

  const data = raw as Partial<AppState>;
  const profile = sanitizeProfile(data.profile);
  const aiPlan = sanitizeAiPlan(data.aiPlan);
  const customRecipes = sanitizeCustomRecipes(data.customRecipes);
  const swaps =
    data.swaps && typeof data.swaps === "object" && !Array.isArray(data.swaps) ? data.swaps : {};

  return {
    planMode: sanitizePlanMode(data.planMode, profile),
    profile,
    aiPlan,
    customRecipes,
    date: typeof data.date === "string" ? data.date : "",
    done: Array.isArray(data.done) ? data.done : [],
    water:
      typeof data.water === "number" && Number.isFinite(data.water) ? Math.max(0, data.water) : 0,
    favorites: Array.isArray(data.favorites) ? data.favorites : [],
    shopping: Array.isArray(data.shopping) ? data.shopping : [],
    entries: Array.isArray(data.entries) ? data.entries : [],
    days: Array.isArray(data.days) ? data.days : [],
    swaps,
  };
}
