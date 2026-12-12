import { z } from "zod";
import { EXERCISES } from "@/data/exercises";
import { RECIPES, RECIPE_CATEGORIES } from "@/data/recipes";
import type { AiPlanAdjustment, Profile, Recipe, RecipeCategory } from "@/types/figado";
import {
  buildFallbackCustomRecipes,
  buildLocalAiPlan,
  buildProfileSignature,
  isCandidateRecipeCompatible,
} from "@/utils/plan-ai";
import { recipeConflictsWithProfile } from "@/utils/recipes";

export const DEFAULT_OPENAI_MODEL = "gpt-6-luna";

const openAiPlanResponseSchema = z.object({
  summary: z.string().min(1).max(1000),
  dailyFocusTip: z.string().min(1).max(500),
  suggestedExerciseSeconds: z.number().finite().min(30).max(300),
  incompatibleRecipes: z.array(
    z.object({
      id: z.number().int(),
      reason: z.string().min(1).max(240),
    }),
  ),
  incompatibleExercises: z.array(
    z.object({
      id: z.string().min(1).max(80),
      reason: z.string().min(1).max(240),
    }),
  ),
});

const VALID_RECIPE_IDS = new Set(RECIPES.map((r) => r.id));
const VALID_EXERCISE_IDS = new Set(EXERCISES.map((e) => e.id));

function compactIngredientsForPrompt(ingredients: string[]): string {
  return ingredients
    .map((raw) => {
      let s = raw.trim();
      s = s.replace(/:\s*(?:\d|aprox|cerca|a gosto).*$/i, "");
      s = s.replace(/\((?:cerca de|aprox\.?)?\s*\d+(?:[.,/]\d+)?\s*(?:g|kg|ml|l)\)/gi, "");
      s = s.replace(
        /^(?:\d+(?:[.,/]\d+)?\s*(?:a\s*\d+\s*)?)+(?:\w+\s+ou\s+\d+\s+\w+\s+de\s+)?/i,
        "",
      );
      s = s.replace(
        /^(?:de\s+)?(?:colher(?:es)?\s*(?:\((?:sopa|chá)\)|de\s+(?:sopa|chá))(?:\s+rasas?)?|xícaras?|potes?|unidades?|fatias?|folhas?|dentes?|ramos?|sachês?|filés?(?:\s+ou\s+\d+\s*g)?|latas?(?:\s+pequenas?)?|envelopes?|maços?|discos?|paus?|fios?|pitadas?|porç(?:ão|ões)|gotas?|g|kg|ml|l)\s+(?:de\s+)?/i,
        "",
      );
      s = s.replace(/^(?:\d+(?:[.,/]\d+)?\s*)+de\s+/i, "");
      s = s.replace(/^(?:g|kg|ml|l)\s+(?:de\s+)?/i, "");
      s = s.replace(/^\d+(?:[.,/]\d+)?\s+/, "");
      s = s.replace(/\ba gosto\b/gi, "");
      s = s.replace(/\s+/g, " ").replace(/,\s*$/, "").trim();
      return s;
    })
    .filter(Boolean)
    .join(", ");
}

const CATALOG_SYSTEM_PROMPT = [
  "Você é um assistente de organização alimentar e de rotina saudável para o app Fígado Magro (público adulto 40+).",
  "Sua função é APENAS interpretar o perfil e as restrições do usuário e indicar quais receitas e exercícios do catálogo oficial abaixo NÃO atendem ao plano dele.",
  "REGRAS ESTRITAS:",
  "1. Nunca invente receitas, bebidas, exercícios ou IDs novos; use SOMENTE os IDs exatos listados abaixo.",
  "2. Use linguagem acolhedora, clara e simples em português do Brasil.",
  "3. Considere preferências alimentares (ex.: Vegetariana, Sem lactose, Outros com texto livre), restrições/alergias e limitações físicas mencionadas pelo usuário.",
  "4. Se o usuário indicar 'Sem lactose', NÃO marque 'leite de coco' ou 'leite/bebida vegetal sem açúcar' como conflito.",
  "5. Se não houver nenhuma incompatibilidade, retorne arrays vazios [].",
  "6. Defina suggestedExerciseSeconds entre 60 (Iniciante ou dor/limitação), 90 (Moderado) ou 120 (Ativo sem restrição).",
  "",
  "CATÁLOGO OFICIAL DE RECEITAS (id|categoria|nome|ingredientes):",
  ...RECIPES.map(
    (r) => `${r.id}|${r.category}|${r.name}|${compactIngredientsForPrompt(r.ingredients)}`,
  ),
  "",
  "CATÁLOGO OFICIAL DE EXERCÍCIOS (id|nivel|nome|materiais|objetivo):",
  ...EXERCISES.map((e) => `${e.id}|${e.level}|${e.name}|${e.materials ?? ""}|${e.subtitle ?? ""}`),
].join("\n");

const RESPONSE_JSON_SCHEMA = {
  type: "json_schema",
  json_schema: {
    name: "personalized_plan_adjustment",
    strict: true,
    schema: {
      type: "object",
      properties: {
        summary: { type: "string" },
        dailyFocusTip: { type: "string" },
        suggestedExerciseSeconds: { type: "integer" },
        incompatibleRecipes: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "integer" },
              reason: { type: "string" },
            },
            required: ["id", "reason"],
            additionalProperties: false,
          },
        },
        incompatibleExercises: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "string" },
              reason: { type: "string" },
            },
            required: ["id", "reason"],
            additionalProperties: false,
          },
        },
      },
      required: [
        "summary",
        "dailyFocusTip",
        "suggestedExerciseSeconds",
        "incompatibleRecipes",
        "incompatibleExercises",
      ],
      additionalProperties: false,
    },
  },
};

function mergeConflicts<K extends string | number, T extends { id: K; reason: string }>(
  primary: T[],
  fallback: T[],
): T[] {
  const byId = new Map<K, T>();
  for (const item of fallback) {
    byId.set(item.id, item);
  }
  for (const item of primary) {
    byId.set(item.id, item);
  }
  return Array.from(byId.values());
}

function normalizeSuggestedSeconds(raw: number, activity: string): number {
  if (raw >= 110 && activity === "Ativo") return 120;
  if (raw >= 80 && activity !== "Iniciante") return 90;
  return 60;
}

const generatedRecipesResponseSchema = z.object({
  recipes: z.array(
    z.object({
      category: z.enum(["Café da manhã", "Almoço", "Jantar", "Bebidas", "Sobremesas"]),
      name: z.string().min(2).max(150),
      time: z.number().finite().min(3).max(90),
      servings: z.string().min(1).max(60),
      emoji: z.string().min(1).max(16),
      subtitle: z.string().min(1).max(260),
      whyGoodChoice: z.string().min(1).max(400),
      tip: z.string().min(1).max(300),
      ingredients: z.array(z.string().min(2).max(200)).min(2).max(15),
      steps: z.array(z.string().min(3).max(400)).min(2).max(10),
    }),
  ),
});

const GENERATED_RECIPES_SCHEMA = {
  type: "json_schema",
  json_schema: {
    name: "generated_missing_recipes",
    strict: true,
    schema: {
      type: "object",
      properties: {
        recipes: {
          type: "array",
          items: {
            type: "object",
            properties: {
              category: {
                type: "string",
                enum: ["Café da manhã", "Almoço", "Jantar", "Bebidas", "Sobremesas"],
              },
              name: { type: "string" },
              time: { type: "integer" },
              servings: { type: "string" },
              emoji: { type: "string" },
              subtitle: { type: "string" },
              whyGoodChoice: { type: "string" },
              tip: { type: "string" },
              ingredients: { type: "array", items: { type: "string" } },
              steps: { type: "array", items: { type: "string" } },
            },
            required: [
              "category",
              "name",
              "time",
              "servings",
              "emoji",
              "subtitle",
              "whyGoodChoice",
              "tip",
              "ingredients",
              "steps",
            ],
            additionalProperties: false,
          },
        },
      },
      required: ["recipes"],
      additionalProperties: false,
    },
  },
};

export function findEmptyRecipeCategories(
  profile: Profile,
  aiPlan: AiPlanAdjustment,
): RecipeCategory[] {
  return RECIPE_CATEGORIES.filter((category) => {
    const inCategory = RECIPES.filter((recipe) => recipe.category === category);
    return inCategory.every(
      (recipe) => recipeConflictsWithProfile(recipe, profile, aiPlan).length > 0,
    );
  });
}

async function generateMissingRecipesWithOpenAI(
  profile: Profile,
  emptyCategories: RecipeCategory[],
  apiKey: string,
  model: string,
  isReasoningModel: boolean,
): Promise<Recipe[]> {
  if (emptyCategories.length === 0) return [];

  const systemPrompt = [
    "Você é um assistente de culinária saudável do app Fígado Magro (público 40+).",
    "Crie receitas simples, caseiras e equilibradas para apoiar a saúde do fígado APENAS para as categorias que ficaram sem opções compatíveis.",
    "REGRAS OBRIGATÓRIAS:",
    "1. Respeite RIGOROSAMENTE todas as preferências e restrições do usuário — não inclua NENHUM ingrediente proibido ou derivado dele.",
    "2. Não use açúcar adicionado, frituras por imersão, álcool, embutidos ou ultraprocessados.",
    "3. Crie exatamente 2 receitas diferentes por categoria solicitada, com quantidades claras e modo de preparo simples em português do Brasil.",
  ].join("\n");

  const userPrompt = [
    `Categorias que precisam de receitas: ${emptyCategories.join(", ")}`,
    `Objetivo principal: ${profile.goal}`,
    `Preferência alimentar: ${profile.preferences}`,
    `Descrição adicional (Outros): ${(profile.customPreference ?? "").trim() || "Nenhuma"}`,
    `Restrições ou ingredientes proibidos: ${profile.restrictions.trim() || "Nenhuma"}`,
  ].join("\n");

  const payload = {
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    max_completion_tokens: 3500,
    ...(isReasoningModel ? { reasoning_effort: "low" } : { temperature: 0.3 }),
    response_format: GENERATED_RECIPES_SCHEMA,
  };

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(25000),
    });

    if (!response.ok) return [];
    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
    };
    const rawContent = data.choices?.[0]?.message?.content;
    if (!rawContent) return [];

    const parsed = generatedRecipesResponseSchema.safeParse(JSON.parse(rawContent));
    if (!parsed.success) return [];

    const allowedSet = new Set<RecipeCategory>(emptyCategories);
    const verified: Recipe[] = [];
    let nextId = 10001;

    for (const item of parsed.data.recipes) {
      if (!allowedSet.has(item.category)) continue;
      const candidate: Recipe = {
        id: nextId,
        name: item.name.trim(),
        category: item.category,
        time: Math.max(3, Math.min(90, Math.round(item.time))),
        emoji: item.emoji.trim(),
        servings: item.servings.trim(),
        subtitle: item.subtitle.trim(),
        whyGoodChoice: item.whyGoodChoice.trim(),
        tip: item.tip.trim(),
        ingredients: item.ingredients.map((ing) => ing.trim()),
        steps: item.steps.map((step) => step.trim()),
        isCustomGenerated: true,
      };
      if (isCandidateRecipeCompatible(candidate, profile)) {
        verified.push(candidate);
        nextId += 1;
      }
    }

    return verified;
  } catch {
    return [];
  }
}

export interface PersonalizePlanResult {
  plan: AiPlanAdjustment;
  customRecipes: Recipe[];
  generatedCategories: RecipeCategory[];
  usedOpenAI: boolean;
  configured: boolean;
}

function finalizeCustomRecipesAndSummary(
  plan: AiPlanAdjustment,
  customRecipes: Recipe[],
): { plan: AiPlanAdjustment; generatedCategories: RecipeCategory[] } {
  if (customRecipes.length === 0) {
    return { plan, generatedCategories: [] };
  }
  const generatedCategories = Array.from(new Set(customRecipes.map((r) => r.category)));
  const extraNote = ` Incluímos ${customRecipes.length} ${
    customRecipes.length === 1 ? "receita adaptada" : "receitas adaptadas"
  } para preencher ${
    generatedCategories.length === 1 ? "a categoria sem opções" : "as categorias sem opções"
  } (${generatedCategories.join(", ")}).`;

  return {
    plan: {
      ...plan,
      summary: `${plan.summary.trim()}${extraNote}`,
    },
    generatedCategories,
  };
}

function buildFallbackResult(
  profile: Profile,
  fallback: AiPlanAdjustment,
  configured: boolean,
): PersonalizePlanResult {
  const emptyCategories = findEmptyRecipeCategories(profile, fallback);
  const customRecipes =
    emptyCategories.length > 0 ? buildFallbackCustomRecipes(emptyCategories, profile) : [];
  const { plan: finalPlan, generatedCategories } = finalizeCustomRecipesAndSummary(
    fallback,
    customRecipes,
  );
  return {
    plan: finalPlan,
    customRecipes,
    generatedCategories,
    usedOpenAI: false,
    configured,
  };
}

export async function personalizePlanWithAI(profile: Profile): Promise<PersonalizePlanResult> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  const fallback = buildLocalAiPlan(profile);

  if (!apiKey) {
    return buildFallbackResult(profile, fallback, false);
  }

  const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;
  const isReasoningModel = /^(gpt-5|gpt-6|o1|o3|o4)/i.test(model);

  const userPrompt = [
    "Analise o perfil abaixo e retorne o JSON de personalização:",
    `- Objetivo principal: ${profile.goal}`,
    `- Nível de atividade: ${profile.activity}`,
    `- Preferência alimentar: ${profile.preferences}`,
    `- Descrição adicional da preferência (Outros): ${(profile.customPreference ?? "").trim() || "Nenhuma"}`,
    `- Restrições ou ingredientes para evitar: ${profile.restrictions.trim() || "Nenhuma"}`,
    `- Meta diária de água: ${profile.water} ml`,
  ].join("\n");

  const payload = {
    model,
    messages: [
      { role: "system", content: CATALOG_SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    max_completion_tokens: 4000,
    ...(isReasoningModel ? { reasoning_effort: "low" } : { temperature: 0.2 }),
    response_format: RESPONSE_JSON_SCHEMA,
  };

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(25000),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      console.error("OpenAI API request failed:", response.status, errorText.slice(0, 300));
      return buildFallbackResult(profile, fallback, true);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
    };
    const rawContent = data.choices?.[0]?.message?.content;
    if (!rawContent) {
      return buildFallbackResult(profile, fallback, true);
    }

    const parsed = openAiPlanResponseSchema.safeParse(JSON.parse(rawContent));
    if (!parsed.success) {
      console.error("OpenAI response validation failed:", parsed.error.flatten());
      return buildFallbackResult(profile, fallback, true);
    }

    const aiRecipes = parsed.data.incompatibleRecipes.filter((item) =>
      VALID_RECIPE_IDS.has(item.id),
    );
    const aiExercises = parsed.data.incompatibleExercises.filter((item) =>
      VALID_EXERCISE_IDS.has(item.id),
    );

    const basePlan: AiPlanAdjustment = {
      provider: "openai",
      model,
      updatedAt: new Date().toISOString(),
      profileSignature: buildProfileSignature(profile),
      summary: parsed.data.summary.trim(),
      dailyFocusTip: parsed.data.dailyFocusTip.trim(),
      suggestedExerciseSeconds: normalizeSuggestedSeconds(
        parsed.data.suggestedExerciseSeconds,
        profile.activity,
      ),
      incompatibleRecipes: mergeConflicts(aiRecipes, fallback.incompatibleRecipes),
      incompatibleExercises: mergeConflicts(aiExercises, fallback.incompatibleExercises),
    };

    const emptyCategories = findEmptyRecipeCategories(profile, basePlan);
    let customRecipes: Recipe[] = [];

    if (emptyCategories.length > 0) {
      customRecipes = await generateMissingRecipesWithOpenAI(
        profile,
        emptyCategories,
        apiKey,
        model,
        isReasoningModel,
      );

      const stillMissing = emptyCategories.filter(
        (cat) => !customRecipes.some((recipe) => recipe.category === cat),
      );
      if (stillMissing.length > 0) {
        const nextId =
          customRecipes.length > 0 ? Math.max(...customRecipes.map((r) => r.id)) + 1 : 10001;
        const fallbackAdditions = buildFallbackCustomRecipes(stillMissing, profile, nextId);
        customRecipes = [...customRecipes, ...fallbackAdditions];
      }
    }

    const { plan: finalPlan, generatedCategories } = finalizeCustomRecipesAndSummary(
      basePlan,
      customRecipes,
    );

    return {
      plan: finalPlan,
      customRecipes,
      generatedCategories,
      usedOpenAI: true,
      configured: true,
    };
  } catch (error) {
    console.error("OpenAI plan personalization failed:", error);
    return buildFallbackResult(profile, fallback, true);
  }
}
