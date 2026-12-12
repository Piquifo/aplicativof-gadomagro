import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-errors";
import { getCurrentUserFromCookies } from "@/lib/auth";
import { loadUserSessionData, saveUserAppState } from "@/lib/user-state";
import type { AppState } from "@/types/figado";
import { localDate } from "@/utils/date";

const profileSchema = z.object({
  name: z.string().max(120),
  goal: z.string().max(120),
  activity: z.string().max(40),
  preferences: z.string().max(60),
  customPreference: z.string().max(1000).optional(),
  restrictions: z.string().max(1000),
  water: z.string().max(16),
});

const entrySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  weight: z.string().max(20),
  waist: z.string().max(20),
  water: z.string().max(20),
  sleep: z.string().max(30),
  energy: z.string().max(30),
  soda: z.string().max(10),
  processed: z.string().max(10),
  alcohol: z.string().max(10),
  notes: z.string().max(2000),
  exercise: z.number().finite().min(0).max(100),
  meals: z.number().finite().min(0).max(20),
});

const aiPlanSchema = z
  .object({
    provider: z.enum(["openai", "local"]),
    model: z.string().max(80),
    updatedAt: z.string().max(64),
    profileSignature: z.string().max(500),
    summary: z.string().max(1000),
    dailyFocusTip: z.string().max(500),
    suggestedExerciseSeconds: z.number().finite().min(30).max(300),
    incompatibleRecipes: z.array(
      z.object({
        id: z.number().int(),
        reason: z.string().max(240),
      }),
    ),
    incompatibleExercises: z.array(
      z.object({
        id: z.string().max(80),
        reason: z.string().max(240),
      }),
    ),
  })
  .nullable()
  .optional();

const customRecipeSchema = z.object({
  id: z.number().int().min(1),
  name: z.string().min(1).max(191),
  category: z.enum(["Café da manhã", "Almoço", "Jantar", "Bebidas", "Sobremesas"]),
  time: z.number().finite().min(1).max(180),
  emoji: z.string().min(1).max(16),
  ingredients: z.array(z.string().min(1).max(300)).min(1).max(30),
  steps: z.array(z.string().min(1).max(1000)).min(1).max(20),
  timeLabel: z.string().max(80).optional(),
  servings: z.string().max(80).optional(),
  subtitle: z.string().max(500).optional(),
  whyGoodChoice: z.string().max(1000).optional(),
  tip: z.string().max(1000).optional(),
  variation: z.string().max(1000).optional(),
  howToConsume: z.string().max(500).optional(),
  importantCares: z.string().max(500).optional(),
  nutritionInfo: z.string().max(500).optional(),
  isCustomGenerated: z.boolean().optional(),
});

const stateSchema = z.object({
  planMode: z.enum(["pending", "standard", "custom"]),
  profile: profileSchema.nullable(),
  aiPlan: aiPlanSchema,
  customRecipes: z.array(customRecipeSchema).max(30).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  done: z.array(z.string().max(80)),
  water: z.number().finite().min(0).max(30000),
  favorites: z.array(z.number().int()),
  shopping: z.array(
    z.object({
      name: z.string().max(191),
      checked: z.boolean(),
    }),
  ),
  entries: z.array(entrySchema),
  days: z.array(z.number().int().min(1).max(30)),
  swaps: z.record(z.string(), z.number().int()),
});

export async function GET(request: Request) {
  try {
    const user = await getCurrentUserFromCookies();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const rawDate = searchParams.get("date");
    const targetDate = rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : localDate();

    const data = await loadUserSessionData(user.id, targetDate);
    if (!data) {
      return NextResponse.json({ error: "Conta não encontrada." }, { status: 401 });
    }

    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error, "Não foi possível carregar seus dados.");
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUserFromCookies();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = stateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Formato de dados inválido." }, { status: 400 });
    }

    const nextState: AppState = {
      ...parsed.data,
      profile: parsed.data.profile
        ? {
            ...parsed.data.profile,
            customPreference: parsed.data.profile.customPreference ?? "",
          }
        : null,
    };

    await saveUserAppState(user.id, nextState);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error, "Não foi possível salvar seus dados no banco.");
  }
}
