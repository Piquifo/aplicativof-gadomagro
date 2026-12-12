import type { ActivityLevel, AiPlanAdjustment, AppState, Profile, Recipe } from "@/types/figado";

export const TOTAL_DAILY_HABITS = 7;

export const MEAL_HABIT_IDS = ["Café da manhã", "Almoço", "Jantar"] as const;

export const EXTRA_HABIT_IDS = ["Sono", "Pausa"] as const;

export const HOME_HABIT_IDS = ["Café da manhã", "Almoço", "Jantar", "Água", "Exercício"] as const;

export const HOME_TOTAL_HABITS = HOME_HABIT_IDS.length;

export const HABIT_ITEMS = [
  { id: "Exercício", name: "Movimentar o corpo por 10 minutos" },
  { id: "Sono", name: "Preparar uma noite de sono tranquila" },
  { id: "Pausa", name: "Fazer uma pausa para cuidar de mim" },
] as const;

export function countCompletedHabits(done: string[]): number {
  return new Set(done).size;
}

export function countHomeCompletedHabits(done: string[]): number {
  const unique = new Set(done);
  return HOME_HABIT_IDS.filter((id) => unique.has(id)).length;
}

export function completion(done: string[], total = TOTAL_DAILY_HABITS): number {
  return Math.round((Math.min(countCompletedHabits(done), total) / total) * 100);
}

export function homeCompletion(done: string[]): number {
  return Math.round((countHomeCompletedHabits(done) / HOME_TOTAL_HABITS) * 100);
}

export function syncWaterHabit(done: string[], water: number, goalMl: number): string[] {
  const withoutWater = done.filter((item) => item !== "Água");
  return water >= goalMl ? [...withoutWater, "Água"] : withoutWater;
}

export function parseWaterGoal(waterGoal?: string | null): number {
  const parsed = Number(waterGoal);
  return Number.isFinite(parsed) && parsed >= 250 ? parsed : 2000;
}

export function getActivePlanProfile(
  state: Pick<AppState, "planMode" | "profile">,
): Profile | null {
  return state.planMode === "custom" ? state.profile : null;
}

export function getActiveWaterGoal(state: Pick<AppState, "planMode" | "profile">): number {
  const activeProfile = getActivePlanProfile(state);
  return parseWaterGoal(activeProfile?.water);
}

export function getActiveActivityLevel(
  state: Pick<AppState, "planMode" | "profile">,
): ActivityLevel {
  const activeProfile = getActivePlanProfile(state);
  if (
    activeProfile?.activity === "Moderado" ||
    activeProfile?.activity === "Ativo" ||
    activeProfile?.activity === "Iniciante"
  ) {
    return activeProfile.activity;
  }
  return "Iniciante";
}

export function getRecommendedExerciseSeconds(level: ActivityLevel): number {
  if (level === "Ativo") return 120;
  if (level === "Moderado") return 90;
  return 60;
}

export function getActiveAiPlan(
  state: Pick<AppState, "planMode" | "aiPlan">,
): AiPlanAdjustment | null {
  return state.planMode === "custom" ? (state.aiPlan ?? null) : null;
}

export function getActiveCustomRecipes(
  state: Pick<AppState, "planMode" | "customRecipes">,
): Recipe[] {
  return state.planMode === "custom" ? (state.customRecipes ?? []) : [];
}

export function getActiveExerciseSeconds(
  state: Pick<AppState, "planMode" | "profile" | "aiPlan">,
): number {
  const aiPlan = getActiveAiPlan(state);
  if (
    aiPlan &&
    Number.isFinite(aiPlan.suggestedExerciseSeconds) &&
    aiPlan.suggestedExerciseSeconds >= 30
  ) {
    return aiPlan.suggestedExerciseSeconds;
  }
  return getRecommendedExerciseSeconds(getActiveActivityLevel(state));
}

export function getCurrentPlanDay(completedDays: number[]): number {
  const doneSet = new Set(completedDays);
  for (let day = 1; day <= 30; day++) {
    if (!doneSet.has(day)) {
      return day;
    }
  }
  return 30;
}
