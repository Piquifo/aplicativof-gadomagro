import { DEFAULT_PROFILE, sanitizeAiPlan, sanitizeCustomRecipes } from "@/constants/defaults";
import { prisma } from "@/lib/prisma";
import type { AppState, AuthUser, PlanMode } from "@/types/figado";
import { localDate } from "@/utils/date";
import { parseWaterGoal, syncWaterHabit } from "@/utils/habits";

function safePlanMode(value: string): PlanMode {
  if (value === "standard" || value === "custom") return value;
  return "pending";
}

function parseDoneJson(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export async function loadUserSessionData(
  userId: string,
  targetDate = localDate(),
): Promise<{ user: AuthUser; state: AppState } | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      dailyStates: { where: { date: targetDate }, take: 1 },
      favorites: true,
      shoppingItems: { orderBy: { createdAt: "asc" } },
      entries: { orderBy: { date: "desc" } },
      completedDays: { orderBy: { day: "asc" } },
      mealSwaps: true,
      customRecipes: { orderBy: { recipeId: "asc" } },
    },
  });

  if (!user) return null;

  const planMode = safePlanMode(user.planMode);
  const daily = user.dailyStates[0];
  const water = daily?.water ?? 0;
  const rawDone = daily ? parseDoneJson(daily.doneJson) : [];
  const waterGoal = planMode === "custom" ? parseWaterGoal(user.waterGoal) : 2000;

  const swaps: Record<string, number> = {};
  for (const swap of user.mealSwaps) {
    swaps[`${swap.day}-${swap.category}`] = swap.recipeId;
  }

  const profile = {
    name: user.name,
    goal: user.goal,
    activity: user.activity,
    preferences: user.preferences,
    customPreference: user.customPreference,
    restrictions: user.restrictions,
    water: user.waterGoal,
  };

  let aiPlan = null;
  if (user.aiPlanJson) {
    try {
      aiPlan = sanitizeAiPlan(JSON.parse(user.aiPlanJson));
    } catch {
      aiPlan = null;
    }
  }

  const customRecipes = sanitizeCustomRecipes(
    user.customRecipes.map((row) => {
      let ingredients: string[] = [];
      let steps: string[] = [];
      try {
        ingredients = JSON.parse(row.ingredientsJson);
        steps = JSON.parse(row.stepsJson);
      } catch {
        ingredients = [];
        steps = [];
      }
      return {
        id: row.recipeId,
        name: row.name,
        category: row.category,
        time: row.time,
        emoji: row.emoji,
        ingredients,
        steps,
        timeLabel: row.timeLabel || undefined,
        servings: row.servings || undefined,
        subtitle: row.subtitle || undefined,
        whyGoodChoice: row.whyGoodChoice || undefined,
        tip: row.tip || undefined,
        variation: row.variation || undefined,
        howToConsume: row.howToConsume || undefined,
        importantCares: row.importantCares || undefined,
        nutritionInfo: row.nutritionInfo || undefined,
        isCustomGenerated: true,
      };
    }),
  );

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
    state: {
      planMode,
      profile,
      aiPlan,
      customRecipes,
      date: targetDate,
      done: syncWaterHabit(rawDone, water, waterGoal),
      water,
      favorites: user.favorites.map((item) => item.recipeId),
      shopping: user.shoppingItems.map((item) => ({
        name: item.name,
        checked: item.checked,
      })),
      entries: user.entries.map((item) => ({
        date: item.date,
        weight: item.weight,
        waist: item.waist,
        water: item.water,
        sleep: item.sleep,
        energy: item.energy,
        soda: item.soda,
        processed: item.processed,
        alcohol: item.alcohol,
        notes: item.notes,
        exercise: item.exercise,
        meals: item.meals,
      })),
      days: user.completedDays.map((item) => item.day),
      swaps,
    },
  };
}

export async function saveUserAppState(userId: string, state: AppState) {
  const activeDate = state.date || localDate();
  const profile = state.profile;

  const swapRows = Object.entries(state.swaps)
    .map(([key, recipeId]) => {
      const dashIndex = key.indexOf("-");
      if (dashIndex <= 0) return null;
      const day = Number(key.slice(0, dashIndex));
      const category = key.slice(dashIndex + 1);
      if (!Number.isInteger(day) || !category || !Number.isInteger(recipeId)) return null;
      return { userId, day, category, recipeId };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: {
        planMode: state.planMode,
        ...(state.aiPlan !== undefined
          ? { aiPlanJson: state.aiPlan ? JSON.stringify(state.aiPlan) : "" }
          : {}),
        ...(profile
          ? {
              ...(profile.name.trim() ? { name: profile.name.trim() } : {}),
              goal: profile.goal,
              activity: profile.activity,
              preferences: profile.preferences,
              customPreference: profile.customPreference ?? "",
              restrictions: profile.restrictions,
              waterGoal: profile.water,
            }
          : {}),
      },
    });

    await tx.dailyHabitState.upsert({
      where: { userId_date: { userId, date: activeDate } },
      create: {
        userId,
        date: activeDate,
        doneJson: JSON.stringify(state.done),
        water: Math.max(0, Math.trunc(state.water)),
      },
      update: {
        doneJson: JSON.stringify(state.done),
        water: Math.max(0, Math.trunc(state.water)),
      },
    });

    await tx.favoriteRecipe.deleteMany({ where: { userId } });
    if (state.favorites.length > 0) {
      const uniqueFavs = Array.from(new Set(state.favorites));
      await tx.favoriteRecipe.createMany({
        data: uniqueFavs.map((recipeId) => ({ userId, recipeId })),
        skipDuplicates: true,
      });
    }

    await tx.shoppingListItem.deleteMany({ where: { userId } });
    if (state.shopping.length > 0) {
      const seen = new Set<string>();
      const uniqueItems = state.shopping.filter((item) => {
        const key = item.name.trim().toLowerCase();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      if (uniqueItems.length > 0) {
        await tx.shoppingListItem.createMany({
          data: uniqueItems.map((item) => ({
            userId,
            name: item.name.trim().slice(0, 191),
            checked: Boolean(item.checked),
          })),
          skipDuplicates: true,
        });
      }
    }

    await tx.progressEntry.deleteMany({ where: { userId } });
    if (state.entries.length > 0) {
      await tx.progressEntry.createMany({
        data: state.entries.map((entry) => ({
          userId,
          date: entry.date,
          weight: entry.weight,
          waist: entry.waist,
          water: entry.water,
          sleep: entry.sleep,
          energy: entry.energy,
          soda: entry.soda,
          processed: entry.processed,
          alcohol: entry.alcohol,
          notes: entry.notes,
          exercise: Number.isFinite(entry.exercise) ? Math.max(0, Math.trunc(entry.exercise)) : 0,
          meals: Number.isFinite(entry.meals) ? Math.max(0, Math.trunc(entry.meals)) : 0,
        })),
        skipDuplicates: true,
      });
    }

    await tx.completedDay.deleteMany({ where: { userId } });
    if (state.days.length > 0) {
      const uniqueDays = Array.from(new Set(state.days));
      await tx.completedDay.createMany({
        data: uniqueDays.map((day) => ({ userId, day })),
        skipDuplicates: true,
      });
    }

    await tx.mealSwap.deleteMany({ where: { userId } });
    if (swapRows.length > 0) {
      await tx.mealSwap.createMany({
        data: swapRows,
        skipDuplicates: true,
      });
    }

    if (state.customRecipes !== undefined) {
      await tx.customRecipe.deleteMany({ where: { userId } });
      const cleanCustom = sanitizeCustomRecipes(state.customRecipes);
      if (cleanCustom.length > 0) {
        await tx.customRecipe.createMany({
          data: cleanCustom.map((recipe) => ({
            userId,
            recipeId: recipe.id,
            name: recipe.name.slice(0, 191),
            category: recipe.category.slice(0, 40),
            time: recipe.time,
            emoji: recipe.emoji.slice(0, 16),
            ingredientsJson: JSON.stringify(recipe.ingredients),
            stepsJson: JSON.stringify(recipe.steps),
            timeLabel: (recipe.timeLabel ?? "").slice(0, 80),
            servings: (recipe.servings ?? "").slice(0, 80),
            subtitle: recipe.subtitle ?? "",
            whyGoodChoice: recipe.whyGoodChoice ?? "",
            tip: recipe.tip ?? "",
            variation: recipe.variation ?? "",
            howToConsume: recipe.howToConsume ?? "",
            importantCares: recipe.importantCares ?? "",
            nutritionInfo: recipe.nutritionInfo ?? "",
          })),
          skipDuplicates: true,
        });
      }
    }
  });
}

export async function resetUserRoutineData(userId: string, today = localDate()) {
  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: {
        planMode: "pending",
        goal: DEFAULT_PROFILE.goal,
        activity: DEFAULT_PROFILE.activity,
        preferences: DEFAULT_PROFILE.preferences,
        customPreference: "",
        restrictions: "",
        waterGoal: DEFAULT_PROFILE.water,
        aiPlanJson: "",
      },
    });
    await tx.dailyHabitState.deleteMany({ where: { userId } });
    await tx.favoriteRecipe.deleteMany({ where: { userId } });
    await tx.shoppingListItem.deleteMany({ where: { userId } });
    await tx.progressEntry.deleteMany({ where: { userId } });
    await tx.completedDay.deleteMany({ where: { userId } });
    await tx.mealSwap.deleteMany({ where: { userId } });
    await tx.customRecipe.deleteMany({ where: { userId } });
  });

  return loadUserSessionData(userId, today);
}
