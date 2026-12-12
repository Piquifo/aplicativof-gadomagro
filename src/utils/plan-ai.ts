import { EXERCISES } from "@/data/exercises";
import { RECIPES } from "@/data/recipes";
import type {
  ActivityLevel,
  AiExerciseConflict,
  AiPlanAdjustment,
  AiRecipeConflict,
  Profile,
  Recipe,
  RecipeCategory,
} from "@/types/figado";
import { getRecommendedExerciseSeconds } from "@/utils/habits";
import { recipeConflictsWithProfile } from "@/utils/recipes";

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function buildProfileSignature(profile: Profile): string {
  return [
    profile.goal.trim(),
    profile.activity.trim(),
    profile.preferences.trim(),
    (profile.customPreference ?? "").trim(),
    profile.restrictions.trim(),
    profile.water.trim(),
  ].join("|");
}

function resolveActivityLevel(raw: string): ActivityLevel {
  if (raw === "Moderado" || raw === "Ativo" || raw === "Iniciante") {
    return raw;
  }
  return "Iniciante";
}

interface TextRule<T> {
  triggers: RegExp;
  matches: (item: T) => boolean;
  reason: string;
}

const FREE_TEXT_RECIPE_RULES: TextRule<Pick<Recipe, "name" | "ingredients">>[] = [
  {
    triggers: /\b(?:vegan[oa]?|sem origem animal)\b/,
    matches: (r) => {
      const text = normalizeText(`${r.name} ${r.ingredients.join(" ")}`).replace(
        /\bleite\s+(?:de\s+coco(?:\s+light)?|vegetal|de\s+amendoas?|de\s+aveia|de\s+soja|de\s+arroz)\b/g,
        "",
      );
      return /\b(?:frango|sobrecoxa|peru|carne|patinho|alcatra|coxao|almondega|peixe|salmao|tilapia|sardinha|atum|pescada|merluza|ovos?|leite|iogurte|queijo|ricota|kefir|parmesao|mel)\b/.test(
        text,
      );
    },
    reason: "Contém ingrediente de origem animal",
  },
  {
    triggers: /\b(?:sem gluten|celiac|gluten)\b/,
    matches: (r) =>
      /\b(?:pao integral|tortilha|macarrao integral|farinha de trigo)\b/.test(
        normalizeText(`${r.name} ${r.ingredients.join(" ")}`),
      ),
    reason: "Contém trigo/glúten",
  },
  {
    triggers: /\b(?:sem soja|alergia a soja|nao como tofu)\b/,
    matches: (r) =>
      /\b(?:tofu|shoyu|molho de soja|soja)\b/.test(
        normalizeText(`${r.name} ${r.ingredients.join(" ")}`),
      ),
    reason: "Contém soja/tofu",
  },
  {
    triggers: /\b(?:sem ovo|sem ovos|alergia a ovo)\b/,
    matches: (r) => /\bovos?\b/.test(normalizeText(`${r.name} ${r.ingredients.join(" ")}`)),
    reason: "Contém ovo",
  },
  {
    triggers: /\b(?:sem carne vermelha|nao como carne vermelha)\b/,
    matches: (r) =>
      /\b(?:carne magra|patinho|alcatra|coxao)\b/.test(
        normalizeText(`${r.name} ${r.ingredients.join(" ")}`),
      ),
    reason: "Contém carne vermelha",
  },
  {
    triggers: /\b(?:sem peixe|frutos do mar|nao como peixe)\b/,
    matches: (r) =>
      /\b(?:peixe|tilapia|salmao|sardinha|atum|pescada|merluza)\b/.test(
        normalizeText(`${r.name} ${r.ingredients.join(" ")}`),
      ),
    reason: "Contém peixe",
  },
  {
    triggers: /\b(?:sem frango|nao como frango|sem aves)\b/,
    matches: (r) =>
      /\b(?:frango|sobrecoxa|peru)\b/.test(normalizeText(`${r.name} ${r.ingredients.join(" ")}`)),
    reason: "Contém ave/frango",
  },
  {
    triggers: /\b(?:sem oleaginosas|sem castanha|sem nozes|amendoim)\b/,
    matches: (r) =>
      /\b(?:nozes|castanhas|amendoim)\b/.test(
        normalizeText(`${r.name} ${r.ingredients.join(" ")}`),
      ),
    reason: "Contém castanhas ou nozes",
  },
  {
    triggers: /\b(?:sem cafeina|sem cafe|insonia|gastrite|refluxo)\b/,
    matches: (r) =>
      /\b(?:cafe|cha verde|cha-preto)\b/.test(
        normalizeText(`${r.name} ${r.ingredients.join(" ")}`),
      ),
    reason: "Contém cafeína",
  },
];

const FREE_TEXT_EXERCISE_RULES: { triggers: RegExp; ids: string[]; reason: string }[] = [
  {
    triggers: /\b(?:joelho|artrose|impacto|agachamento)\b/,
    ids: ["agachamento-simples", "subida-no-degrau", "escalada-no-lugar"],
    reason: "Exige maior flexão ou carga nos joelhos",
  },
  {
    triggers: /\b(?:chao|colchonete|deitar|lombar|coluna)\b/,
    ids: ["elevacao-de-quadril", "prancha-lateral", "abdominal-curto"],
    reason: "Feito deitado no chão ou exige maior esforço do tronco",
  },
  {
    triggers: /\b(?:ombro|braco|punho|tendinite)\b/,
    ids: ["flexao-na-parede", "prancha-lateral", "circulos-com-os-bracos"],
    reason: "Exige maior apoio ou amplitude nos ombros e braços",
  },
];

export function getFreeTextRecipeReasons(
  recipe: Pick<Recipe, "name" | "ingredients">,
  profile: Profile,
): string[] {
  const freeText = normalizeText(`${profile.customPreference ?? ""} ${profile.restrictions}`);
  const reasons: string[] = [];
  for (const rule of FREE_TEXT_RECIPE_RULES) {
    if (rule.triggers.test(freeText) && rule.matches(recipe)) {
      reasons.push(rule.reason);
    }
  }
  return Array.from(new Set(reasons));
}

export function isCandidateRecipeCompatible(recipe: Recipe, profile: Profile): boolean {
  if (recipeConflictsWithProfile(recipe, profile, null).length > 0) return false;
  return getFreeTextRecipeReasons(recipe, profile).length === 0;
}

const FALLBACK_TEMPLATE_POOL: Omit<Recipe, "id" | "isCustomGenerated">[] = [
  {
    name: "Creme de manga e chia sem açúcar",
    category: "Café da manhã",
    time: 5,
    servings: "1 porção",
    emoji: "🥣",
    ingredients: ["1/2 manga madura", "1 colher (sopa) de chia", "150 ml de água filtrada"],
    steps: [
      "Bata a manga com a água até formar um creme liso.",
      "Misture a chia e sirva sem adicionar açúcar.",
    ],
    subtitle: "Opção natural rica em fibras, sem glúten, lactose ou ovo.",
    tip: "Deixe descansar por 10 minutos na geladeira se preferir textura mais firme.",
  },
  {
    name: "Creme leve de inhame com ervas",
    category: "Café da manhã",
    time: 15,
    servings: "1 porção",
    emoji: "🌿",
    ingredients: [
      "1 xícara de inhame cozido",
      "1 colher (chá) de azeite de oliva",
      "Orégano e sal moderado",
    ],
    steps: [
      "Cozinhe o inhame descascado até ficar macio e amasse com um garfo.",
      "Misture um fio de azeite e tempere com orégano e pouco sal.",
    ],
    subtitle: "Café da manhã salgado leve, vegetal e sem alergênicos comuns.",
  },
  {
    name: "Legumes assados com mandioca e ervas",
    category: "Almoço",
    time: 30,
    servings: "1 porção",
    emoji: "🥗",
    ingredients: [
      "1 xícara de mandioca cozida em cubos",
      "1 xícara de abobrinha e cenoura em rodelas",
      "1 colher (chá) de azeite de oliva",
      "Alecrim e sal moderado",
    ],
    steps: [
      "Distribua a mandioca e os legumes em uma assadeira e regue com azeite e alecrim.",
      "Asse a 200 °C por cerca de 25 minutos até dourar levemente.",
    ],
    subtitle: "Almoço natural vegetal e sem glúten, soja ou laticínios.",
  },
  {
    name: "Purê rústico de abóbora com couve refogada",
    category: "Almoço",
    time: 25,
    servings: "1 porção",
    emoji: "🥦",
    ingredients: [
      "1 xícara de abóbora cozida",
      "1 xícara de couve fatiada",
      "1 colher (chá) de azeite de oliva",
      "1 dente de alho picado",
    ],
    steps: [
      "Amasse a abóbora cozida até formar um purê simples.",
      "Refogue o alho no azeite, junte a couve até murchar e sirva ao lado.",
    ],
    subtitle: "Combinação leve rica em fibras e antioxidantes naturais.",
  },
  {
    name: "Caldo leve de chuchu, abobrinha e salsinha",
    category: "Jantar",
    time: 20,
    servings: "1 porção",
    emoji: "🍲",
    ingredients: [
      "1 chuchu em cubos",
      "1/2 abobrinha em cubos",
      "1 colher (chá) de azeite de oliva",
      "Salsinha e sal moderado",
    ],
    steps: [
      "Cozinhe o chuchu e a abobrinha em água até ficarem bem macios.",
      "Bata parte do caldo ou sirva em pedaços com azeite e salsinha.",
    ],
    subtitle: "Jantar leve de fácil digestão para cuidar da rotina noturna.",
  },
  {
    name: "Salteado de abobrinha, brócolis e mandioca",
    category: "Jantar",
    time: 20,
    servings: "1 porção",
    emoji: "🥗",
    ingredients: [
      "1 xícara de brócolis",
      "1/2 abobrinha em meias-luas",
      "1/2 xícara de mandioca cozida",
      "1 colher (chá) de azeite de oliva",
    ],
    steps: [
      "Aqueça o azeite em frigideira e salteie rapidamente o brócolis e a abobrinha.",
      "Acrescente a mandioca em cubos, acerte o sal moderado e sirva.",
    ],
    subtitle: "Jantar vegetal prático, leve e equilibrado.",
  },
  {
    name: "Água saborizada de capim-cidreira e pepino",
    category: "Bebidas",
    time: 10,
    servings: "1 porção",
    emoji: "🍵",
    ingredients: [
      "300 ml de água filtrada",
      "1 colher (sopa) de folhas de capim-cidreira",
      "4 rodelas de pepino",
    ],
    steps: [
      "Misture os ingredientes em uma jarra com água filtrada.",
      "Deixe descansar por 10 minutos e sirva sem açúcar.",
    ],
    subtitle: "Hidratação natural sem cafeína e sem açúcar.",
  },
  {
    name: "Infusão morna de hortelã fresca",
    category: "Bebidas",
    time: 5,
    servings: "1 xícara",
    emoji: "🌿",
    ingredients: ["200 ml de água", "8 folhas de hortelã fresca"],
    steps: [
      "Aqueça a água até iniciar fervura e desligue o fogo.",
      "Adicione a hortelã, tampe por 5 minutos, coe e beba sem açúcar.",
    ],
    subtitle: "Bebida natural suave e livre de cafeína.",
  },
  {
    name: "Pera fresca em cubos com raspas de limão",
    category: "Sobremesas",
    time: 5,
    servings: "1 porção",
    emoji: "🍐",
    ingredients: ["1 pera madura", "Raspas de limão"],
    steps: ["Lave e corte a pera em cubos médios.", "Finalize com raspas de limão e sirva fresca."],
    subtitle: "Sobremesa natural sem açúcar adicionado.",
  },
  {
    name: "Mamão gelado com hortelã",
    category: "Sobremesas",
    time: 5,
    servings: "1 porção",
    emoji: "🥭",
    ingredients: ["1 fatia média de mamão gelado", "Folhas de hortelã fresca"],
    steps: ["Corte o mamão bem gelado em cubos.", "Decore com folhas frescas de hortelã e sirva."],
    subtitle: "Doçura natural da fruta para encerrar a refeição.",
  },
];

export function buildFallbackCustomRecipes(
  emptyCategories: RecipeCategory[],
  profile: Profile,
  startId = 10001,
): Recipe[] {
  const created: Recipe[] = [];
  let nextId = startId;

  for (const category of emptyCategories) {
    const candidates = FALLBACK_TEMPLATE_POOL.filter((item) => item.category === category);
    for (const tpl of candidates) {
      const candidate: Recipe = {
        ...tpl,
        id: nextId,
        isCustomGenerated: true,
      };
      if (isCandidateRecipeCompatible(candidate, profile)) {
        created.push(candidate);
        nextId += 1;
      }
    }
  }

  return created;
}

export function buildGoalFocusTip(goal: string): string {
  const norm = normalizeText(goal);
  if (norm.includes("gordura no figado")) {
    return "Priorize água, fibras e receitas sem açúcar adicionado para apoiar a redução da gordura no fígado.";
  }
  if (norm.includes("movimentar")) {
    return "Mantenha movimentos diários leves no seu ritmo e hidrate-se bem ao longo do dia.";
  }
  if (norm.includes("rotina")) {
    return "Siga o cardápio passo a passo sem pressa: constância vale mais do que perfeição.";
  }
  return "Monte metade do prato com legumes e verduras, inclua proteína magra e evite ultraprocessados.";
}

export function buildLocalAiPlan(profile: Profile): AiPlanAdjustment {
  const activity = resolveActivityLevel(profile.activity);
  const freeText = normalizeText(`${profile.customPreference ?? ""} ${profile.restrictions}`);

  const incompatibleRecipesMap = new Map<number, AiRecipeConflict>();

  for (const recipe of RECIPES) {
    const baseConflicts = recipeConflictsWithProfile(recipe, profile);
    const reasons: string[] = [];

    if (baseConflicts.length > 0) {
      reasons.push(`Contém ${baseConflicts.join(", ")}`);
    }

    reasons.push(...getFreeTextRecipeReasons(recipe, profile));

    if (reasons.length > 0) {
      incompatibleRecipesMap.set(recipe.id, {
        id: recipe.id,
        reason: Array.from(new Set(reasons)).join("; "),
      });
    }
  }

  const incompatibleExercisesMap = new Map<string, AiExerciseConflict>();
  for (const rule of FREE_TEXT_EXERCISE_RULES) {
    if (!rule.triggers.test(freeText)) continue;
    for (const exId of rule.ids) {
      if (EXERCISES.some((item) => item.id === exId) && !incompatibleExercisesMap.has(exId)) {
        incompatibleExercisesMap.set(exId, { id: exId, reason: rule.reason });
      }
    }
  }

  const incompatibleRecipes = Array.from(incompatibleRecipesMap.values());
  const incompatibleExercises = Array.from(incompatibleExercisesMap.values());

  const parts: string[] = [
    `Plano ajustado para o objetivo "${profile.goal}" no nível ${activity.toLowerCase()}.`,
  ];
  if (incompatibleRecipes.length > 0) {
    parts.push(
      `${incompatibleRecipes.length} ${
        incompatibleRecipes.length === 1 ? "receita foi separada" : "receitas foram separadas"
      } por não atender ao seu plano.`,
    );
  }
  if (incompatibleExercises.length > 0) {
    parts.push(
      `${incompatibleExercises.length} ${
        incompatibleExercises.length === 1 ? "exercício foi separado" : "exercícios foram separados"
      } conforme suas limitações.`,
    );
  }

  return {
    provider: "local",
    model: "regras-locais",
    updatedAt: new Date().toISOString(),
    profileSignature: buildProfileSignature(profile),
    summary: parts.join(" "),
    dailyFocusTip: buildGoalFocusTip(profile.goal),
    suggestedExerciseSeconds: getRecommendedExerciseSeconds(activity),
    incompatibleRecipes,
    incompatibleExercises,
  };
}
