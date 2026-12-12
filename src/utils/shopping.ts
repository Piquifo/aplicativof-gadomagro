import type { ShoppingItem } from "@/types/figado";

export const SHOPPING_CATEGORIES = [
  "Hortaliças",
  "Frutas",
  "Proteínas",
  "Grãos",
  "Laticínios",
  "Outros",
] as const;

export type ShoppingCategoryName = (typeof SHOPPING_CATEGORIES)[number];

interface CanonicalIngredientRule {
  pattern: RegExp;
  label: string;
  category: ShoppingCategoryName;
}

function normalizeFoodText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const CANONICAL_RULES: CanonicalIngredientRule[] = [
  // Liquids/special exclusions checked before generic matches
  { pattern: /\bagua de coco\b/, label: "Água de coco", category: "Frutas" },
  { pattern: /\bcaldo de legumes\b/, label: "Caldo de legumes caseiro", category: "Outros" },
  { pattern: /\bextrato de tomate\b/, label: "Extrato de tomate sem açúcar", category: "Outros" },
  { pattern: /\bmolho de tomate\b/, label: "Molho de tomate caseiro", category: "Outros" },
  { pattern: /\b(?:leite de coco|coco light)\b/, label: "Leite de coco light", category: "Outros" },
  {
    pattern: /\b(?:leite vegetal|bebida vegetal)\b/,
    label: "Bebida vegetal sem açúcar",
    category: "Outros",
  },
  { pattern: /\bleite em po\b/, label: "Leite em pó desnatado", category: "Laticínios" },

  // Hortaliças
  { pattern: /\bbatata-doce\b/, label: "Batata-doce", category: "Hortaliças" },
  { pattern: /\btomate-cereja\b/, label: "Tomate-cereja", category: "Hortaliças" },
  { pattern: /\bcouve-flor\b/, label: "Couve-flor", category: "Hortaliças" },
  { pattern: /\bcebola roxa\b/, label: "Cebola roxa", category: "Hortaliças" },
  { pattern: /\bcheiro-verde\b/, label: "Cheiro-verde", category: "Hortaliças" },
  { pattern: /\bbrocolis\b/, label: "Brócolis", category: "Hortaliças" },
  { pattern: /\babobrinha\b/, label: "Abobrinha", category: "Hortaliças" },
  { pattern: /\b(?:abobora|miniabobora)\b/, label: "Abóbora", category: "Hortaliças" },
  { pattern: /\bcenouras?\b/, label: "Cenoura", category: "Hortaliças" },
  { pattern: /\bespinafre\b/, label: "Espinafre", category: "Hortaliças" },
  { pattern: /\btomates?\b/, label: "Tomate", category: "Hortaliças" },
  { pattern: /\bpepino\b/, label: "Pepino", category: "Hortaliças" },
  { pattern: /\bhortela\b/, label: "Hortelã", category: "Hortaliças" },
  { pattern: /\bbatata\b/, label: "Batata", category: "Hortaliças" },
  { pattern: /\bcebola\b/, label: "Cebola", category: "Hortaliças" },
  { pattern: /\balho\b/, label: "Alho", category: "Hortaliças" },
  { pattern: /\bcouve\b/, label: "Couve", category: "Hortaliças" },
  { pattern: /\bberinjela\b/, label: "Berinjela", category: "Hortaliças" },
  { pattern: /\bquiabo\b/, label: "Quiabo", category: "Hortaliças" },
  { pattern: /\b(?:pimentao|pimentoes)\b/, label: "Pimentão", category: "Hortaliças" },
  { pattern: /\bchuchu\b/, label: "Chuchu", category: "Hortaliças" },
  { pattern: /\bmandioca\b/, label: "Mandioca", category: "Hortaliças" },
  { pattern: /\bcogumelos?\b/, label: "Cogumelos frescos", category: "Hortaliças" },
  { pattern: /\balface\b/, label: "Alface", category: "Hortaliças" },
  { pattern: /\b(?:folhas verdes|salada verde)\b/, label: "Folhas verdes", category: "Hortaliças" },
  { pattern: /\b(?:salsinha|salsa)\b/, label: "Salsinha", category: "Hortaliças" },
  { pattern: /\bcebolinha\b/, label: "Cebolinha", category: "Hortaliças" },
  { pattern: /\bcoentro\b/, label: "Coentro", category: "Hortaliças" },
  { pattern: /\bgengibre\b/, label: "Gengibre", category: "Hortaliças" },
  { pattern: /\bmanjericao\b/, label: "Manjericão", category: "Hortaliças" },
  { pattern: /\b(?:alecrim|tomilho)\b/, label: "Alecrim ou tomilho", category: "Hortaliças" },

  // Frutas
  { pattern: /\bbananas?\b/, label: "Banana", category: "Frutas" },
  { pattern: /\blimao\b/, label: "Limão", category: "Frutas" },
  { pattern: /\bmorangos?\b/, label: "Morango", category: "Frutas" },
  { pattern: /\babacate\b/, label: "Abacate", category: "Frutas" },
  { pattern: /\blaranjas?\b/, label: "Laranja", category: "Frutas" },
  { pattern: /\bmanga\b/, label: "Manga", category: "Frutas" },
  { pattern: /\bmacas?\b/, label: "Maçã", category: "Frutas" },
  { pattern: /\bmamao\b/, label: "Mamão", category: "Frutas" },
  { pattern: /\bperas?\b/, label: "Pera", category: "Frutas" },
  { pattern: /\bmelancia\b/, label: "Melancia", category: "Frutas" },
  { pattern: /\bmaracuja\b/, label: "Maracujá", category: "Frutas" },
  { pattern: /\babacaxi\b/, label: "Abacaxi", category: "Frutas" },
  { pattern: /\bgoiaba\b/, label: "Goiaba", category: "Frutas" },
  { pattern: /\b(?:mirtilos?|amoras?)\b/, label: "Mirtilos ou amoras", category: "Frutas" },
  { pattern: /\buvas-passas\b/, label: "Uvas-passas", category: "Frutas" },
  { pattern: /\buvas\b/, label: "Uvas", category: "Frutas" },
  { pattern: /\bcoco ralado\b/, label: "Coco ralado sem açúcar", category: "Frutas" },

  // Proteínas
  { pattern: /\b(?:frango|sobrecoxa)\b/, label: "Frango", category: "Proteínas" },
  { pattern: /\bsalmao\b/, label: "Salmão", category: "Proteínas" },
  { pattern: /\btilapia\b/, label: "Tilápia", category: "Proteínas" },
  { pattern: /\bsardinhas?\b/, label: "Sardinha", category: "Proteínas" },
  { pattern: /\batum\b/, label: "Atum em água", category: "Proteínas" },
  { pattern: /\bpeixe\b/, label: "Peixe branco", category: "Proteínas" },
  { pattern: /\bperu\b/, label: "Carne moída de peru", category: "Proteínas" },
  { pattern: /\bcarne\b/, label: "Carne magra", category: "Proteínas" },
  { pattern: /\bovos?\b/, label: "Ovos", category: "Proteínas" },
  { pattern: /\btofu\b/, label: "Tofu firme", category: "Proteínas" },

  // Grãos e sementes
  { pattern: /\bfarinha de aveia\b/, label: "Farinha de aveia", category: "Grãos" },
  { pattern: /\baveia\b/, label: "Aveia", category: "Grãos" },
  { pattern: /\barroz integral\b/, label: "Arroz integral", category: "Grãos" },
  { pattern: /\blentilha\b/, label: "Lentilha", category: "Grãos" },
  { pattern: /\bgrao-de-bico\b/, label: "Grão-de-bico", category: "Grãos" },
  { pattern: /\bfeijao-branco\b/, label: "Feijão-branco", category: "Grãos" },
  { pattern: /\bfeijao-preto\b/, label: "Feijão-preto", category: "Grãos" },
  { pattern: /\bfeijao\b/, label: "Feijão", category: "Grãos" },
  { pattern: /\bpao (?:integral|folha)\b/, label: "Pão integral", category: "Grãos" },
  { pattern: /\btortilhas?\b/, label: "Tortilha integral (wrap)", category: "Grãos" },
  { pattern: /\bmacarrao integral\b/, label: "Macarrão integral", category: "Grãos" },
  {
    pattern: /\bfarinha de trigo integral\b/,
    label: "Farinha de trigo integral",
    category: "Grãos",
  },
  { pattern: /\bquinoa\b/, label: "Quinoa", category: "Grãos" },
  { pattern: /\blinhaca\b/, label: "Linhaça", category: "Grãos" },
  { pattern: /\bchia\b/, label: "Chia", category: "Grãos" },
  { pattern: /\bflocao de milho\b/, label: "Flocão de milho", category: "Grãos" },
  { pattern: /\b(?:goma de )?tapioca\b/, label: "Goma de tapioca", category: "Grãos" },
  { pattern: /\bnozes\b/, label: "Nozes", category: "Grãos" },
  { pattern: /\bcastanhas\b/, label: "Castanhas", category: "Grãos" },

  // Laticínios
  { pattern: /\biogurte\b/, label: "Iogurte natural", category: "Laticínios" },
  { pattern: /\bricota\b/, label: "Ricota", category: "Laticínios" },
  { pattern: /\bqueijo branco\b/, label: "Queijo branco", category: "Laticínios" },
  { pattern: /\bparmesao\b/, label: "Queijo parmesão", category: "Laticínios" },
  { pattern: /\bqueijo\b/, label: "Queijo", category: "Laticínios" },
  { pattern: /\bkefir\b/, label: "Kefir natural", category: "Laticínios" },
  { pattern: /\bleite\b/, label: "Leite desnatado", category: "Laticínios" },

  // Outros (óleos, chás, temperos, fermento)
  { pattern: /\bazeite\b/, label: "Azeite de oliva", category: "Outros" },
  { pattern: /\bcacau\b/, label: "Cacau 100%", category: "Outros" },
  { pattern: /\bbaunilha\b/, label: "Essência de baunilha", category: "Outros" },
  { pattern: /\bfermento\b/, label: "Fermento em pó", category: "Outros" },
  { pattern: /\bgelatina\b/, label: "Gelatina incolor sem sabor", category: "Outros" },
  { pattern: /\bcha verde\b/, label: "Chá verde", category: "Outros" },
  { pattern: /\bcha-preto\b/, label: "Chá-preto", category: "Outros" },
  { pattern: /\bcamomila\b/, label: "Camomila", category: "Outros" },
  { pattern: /\bhibisco\b/, label: "Hibisco seco", category: "Outros" },
  { pattern: /\bcafe\b/, label: "Café moído", category: "Outros" },
  { pattern: /\bcanela\b/, label: "Canela", category: "Outros" },
  { pattern: /\bcurcuma\b/, label: "Cúrcuma", category: "Outros" },
  { pattern: /\boregano\b/, label: "Orégano", category: "Outros" },
  { pattern: /\bpaprica\b/, label: "Páprica", category: "Outros" },
  { pattern: /\bnoz-moscada\b/, label: "Noz-moscada", category: "Outros" },
  { pattern: /\blouro\b/, label: "Folha de louro", category: "Outros" },
  { pattern: /\bervas\b/, label: "Ervas naturais", category: "Outros" },
  { pattern: /\b(?:shoyu|molho de soja)\b/, label: "Molho shoyu baixo sódio", category: "Outros" },
  { pattern: /\bvinho branco\b/, label: "Vinho branco seco", category: "Outros" },
  { pattern: /\bpimenta\b/, label: "Pimenta-do-reino", category: "Outros" },
  { pattern: /\bsal\b/, label: "Sal", category: "Outros" },
];

// Exclude already-matched specific prefixes before scanning generic stems
const SPECIFIC_SUBSTITUTIONS: [RegExp, string][] = [
  [/\bagua de coco\b/g, " agua_de_coco "],
  [/\bbatata-doce\b/g, " batata_doce "],
  [/\btomate-cereja\b/g, " tomate_cereja "],
  [/\bextrato de tomate\b/g, " extrato_tomate "],
  [/\bmolho de tomate\b/g, " molho_tomate "],
  [/\bcebola roxa\b/g, " cebola_roxa "],
  [/\buvas-passas\b/g, " uvas_passas "],
  [/\bfarinha de aveia\b/g, " farinha_aveia "],
  [/\bfeijao-branco\b/g, " feijao_branco "],
  [/\bfeijao-preto\b/g, " feijao_preto "],
  [/\b(?:leite vegetal|bebida vegetal)\b/g, " bebida_vegetal "],
  [/\bleite de coco(?:\s+light)?\b/g, " leite_coco "],
  [/\bleite em po\b/g, " leite_em_po "],
];

export function shoppingCategory(item: string): ShoppingCategoryName {
  const normalized = normalizeFoodText(item);
  if (!normalized) return "Outros";

  // Check special compound phrases before scanning simpler words
  if (/\bleite de coco\b/.test(normalized)) return "Outros";
  if (/\b(?:leite|bebida)\s+vegetal\b/.test(normalized)) return "Outros";
  if (/\b(?:extrato|molho)\s+de\s+tomate\b/.test(normalized)) return "Outros";
  if (/\bcaldo de legumes\b/.test(normalized)) return "Outros";
  if (/\bleite em po\b/.test(normalized)) return "Laticínios";
  if (/\b(?:queijo|ricota|iogurte|kefir|leite)\b/.test(normalized)) return "Laticínios";
  if (
    /\b(?:banana|limao|morango|abacate|laranja|manga|maca|mamao|pera|melancia|maracuja|abacaxi|goiaba|mirtilo|amora|uva|coco|agua de coco)\b/.test(
      normalized,
    )
  ) {
    return "Frutas";
  }
  if (
    /\b(?:frango|sobrecoxa|peixe|tilapia|salmao|sardinha|atum|peru|carne|ovo|ovos|tofu)\b/.test(
      normalized,
    )
  ) {
    return "Proteínas";
  }
  if (
    /\b(?:aveia|arroz integral|lentilha|grao-de-bico|feijao|pao integral|macarrao integral|tortilha|quinoa|linhaca|chia|flocao|tapioca|nozes|castanhas|farinha)\b/.test(
      normalized,
    )
  ) {
    return "Grãos";
  }
  if (
    /\b(?:brocolis|cenoura|abobora|miniabobora|abobrinha|espinafre|tomate|pepino|hortela|batata|cebola|alho|couve|berinjela|quiabo|pimentao|pimentoes|chuchu|mandioca|cogumelo|alface|folhas verdes|salada verde|salsinha|salsa|cebolinha|coentro|cheiro-verde|gengibre|manjericao|alecrim|tomilho)\b/.test(
      normalized,
    )
  ) {
    return "Hortaliças";
  }

  return "Outros";
}

function maskCompoundsForExtraction(rawNormalized: string): string {
  let masked = rawNormalized;
  for (const [rx, replacement] of SPECIFIC_SUBSTITUTIONS) {
    masked = masked.replace(rx, replacement);
  }
  return masked;
}

const COMPOUND_LABELS = new Set([
  "Água de coco",
  "Batata-doce",
  "Tomate-cereja",
  "Extrato de tomate sem açúcar",
  "Molho de tomate caseiro",
  "Cebola roxa",
  "Uvas-passas",
  "Farinha de aveia",
  "Feijão-branco",
  "Feijão-preto",
  "Leite de coco light",
  "Bebida vegetal sem açúcar",
  "Leite em pó desnatado",
]);

export function extractShoppingNamesFromIngredients(ingredients: string[]): string[] {
  const results: string[] = [];

  for (const raw of ingredients) {
    const norm = normalizeFoodText(raw);
    if (!norm) continue;

    const masked = maskCompoundsForExtraction(norm);
    let matchedAny = false;

    for (const rule of CANONICAL_RULES) {
      const matchTarget = COMPOUND_LABELS.has(rule.label) ? norm : masked;

      if (rule.pattern.test(matchTarget)) {
        // Avoid adding plant milk when recipe only offers it as an alternative to dairy milk
        if (
          rule.label === "Bebida vegetal sem açúcar" &&
          /\b(?:leite desnatado|leite ou bebida vegetal|iogurte)\b/.test(norm)
        ) {
          continue;
        }
        results.push(rule.label);
        matchedAny = true;
      }
    }

    // Ignore plain water and ice when no food rule matched
    if (!matchedAny && !/\b(?:agua|gelo)\b/.test(norm)) {
      const cleaned = raw.replace(/[;.]+$/, "").trim();
      if (cleaned) results.push(cleaned);
    }
  }

  return results;
}

export function mergeShoppingItems(existing: ShoppingItem[], newNames: string[]): ShoppingItem[] {
  const seen = new Set(existing.map((item) => item.name.trim().toLowerCase()));
  const next = [...existing];

  for (const rawName of newNames) {
    const trimmed = rawName.trim();
    const key = trimmed.toLowerCase();
    if (!trimmed || seen.has(key)) continue;
    seen.add(key);
    next.push({ name: trimmed, checked: false });
  }

  return next;
}
