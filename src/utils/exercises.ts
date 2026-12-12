import { EXERCISES } from "@/data/exercises";
import type { ActivityLevel, AiPlanAdjustment, ExerciseItem } from "@/types/figado";

const LEVEL_RANK: Record<ActivityLevel, number> = {
  Iniciante: 1,
  Moderado: 2,
  Ativo: 3,
};

export function splitExercisesByPlan(
  userLevel: ActivityLevel,
  aiPlan: AiPlanAdjustment | null = null,
): {
  recommended: ExerciseItem[];
  other: ExerciseItem[];
  reasons: Record<string, string>;
} {
  const maxRank = LEVEL_RANK[userLevel];
  const recommended: ExerciseItem[] = [];
  const other: ExerciseItem[] = [];
  const reasons: Record<string, string> = {};

  for (const exercise of EXERCISES) {
    const aiConflict = aiPlan?.incompatibleExercises.find((item) => item.id === exercise.id);
    if (aiConflict) {
      other.push(exercise);
      reasons[exercise.id] = aiConflict.reason;
    } else if (LEVEL_RANK[exercise.level] > maxRank) {
      other.push(exercise);
      reasons[exercise.id] = `Nível mais intenso que o do seu plano (${userLevel}).`;
    } else {
      recommended.push(exercise);
    }
  }

  return { recommended, other, reasons };
}

export function formatExerciseDuration(seconds: number): string {
  if (seconds % 60 === 0) {
    const mins = seconds / 60;
    return mins === 1 ? "1 minuto" : `${mins} minutos`;
  }
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return `${mins} min ${rem}s`;
}
