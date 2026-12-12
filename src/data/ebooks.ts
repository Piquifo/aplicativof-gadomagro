import type { EbookCategory, EbookItem } from "@/types/figado";

export const EBOOK_CATEGORIES: EbookCategory[] = [
  "Receitas",
  "Planejamento",
  "Exercícios",
  "Guias",
];

export const EBOOKS: EbookItem[] = [
  {
    slug: "cardapio-para-30-dias",
    title: "Cardápio para 30 Dias",
    category: "Planejamento",
    description:
      "Plano completo dia a dia combinando café da manhã, almoço, jantar, bebida e sobremesa para facilitar sua rotina.",
    fileName: "cardapio-para-30-dias-manual-figado-magro.pdf",
    downloadName: "Cardapio-para-30-Dias-Manual-Figado-Magro.pdf",
    highlights: "30 dias organizados por refeição",
    appRoute: "/cardapio",
    appRouteLabel: "Ver cardápio no app",
  },
  {
    slug: "guia-alimentos-a-evitar",
    title: "Guia Alimentos a Evitar",
    category: "Guias",
    description:
      "Explicação simples dos alimentos que sobrecarregam o fígado e trocas práticas para o dia a dia.",
    fileName: "guia-alimentos-a-evitar-manual-do-figado-magro.pdf",
    downloadName: "Guia-Alimentos-a-Evitar-Manual-Figado-Magro.pdf",
    highlights: "8 categorias e trocas práticas",
    appRoute: "/alimentos-a-evitar",
    appRouteLabel: "Abrir guia no app",
  },
  {
    slug: "cafe-da-manha",
    title: "Café da Manhã",
    category: "Receitas",
    description:
      "Receitas nutritivas e práticas para começar o dia com saciedade, fibras e preparo simples.",
    fileName: "cafe-da-manha-manual-do-figado-magro.pdf",
    downloadName: "Cafe-da-Manha-Manual-do-Figado-Magro.pdf",
    highlights: "30 receitas de café da manhã",
    appRoute: "/receitas?category=Caf%C3%A9%20da%20manh%C3%A3",
    appRouteLabel: "Ver receitas no app",
  },
  {
    slug: "almoco",
    title: "Almoço",
    category: "Receitas",
    description:
      "Pratos principais equilibrados com proteínas leves, vegetais e temperos naturais para o almoço.",
    fileName: "almoco-manual-do-figado-magro.pdf",
    downloadName: "Almoco-Manual-do-Figado-Magro.pdf",
    highlights: "30 receitas de almoço",
    appRoute: "/receitas?category=Almo%C3%A7o",
    appRouteLabel: "Ver receitas no app",
  },
  {
    slug: "jantar",
    title: "Jantar",
    category: "Receitas",
    description:
      "Opções leves e reconfortantes para a refeição da noite, ajudando na digestão e no descanso.",
    fileName: "janta-manual-do-figado-magro.pdf",
    downloadName: "Janta-Manual-do-Figado-Magro.pdf",
    highlights: "30 receitas de jantar",
    appRoute: "/receitas?category=Jantar",
    appRouteLabel: "Ver receitas no app",
  },
  {
    slug: "bebidas",
    title: "Bebidas Funcionais",
    category: "Receitas",
    description:
      "Sucos naturais, chás e infusões sem açúcar adicionado para apoiar a hidratação diária.",
    fileName: "bebidas-manual-do-figado-magro.pdf",
    downloadName: "Bebidas-Manual-do-Figado-Magro.pdf",
    highlights: "20 receitas de bebidas",
    appRoute: "/receitas?category=Bebidas",
    appRouteLabel: "Ver bebidas no app",
  },
  {
    slug: "sobremesas-sem-acucar",
    title: "Sobremesas Sem Açúcar",
    category: "Receitas",
    description:
      "Doces caseiros e opções leves preparados com ingredientes naturais para matar a vontade sem exageros.",
    fileName: "sobremesas-sem-acucar-manual-figado-magro.pdf",
    downloadName: "Sobremesas-Sem-Acucar-Manual-do-Figado-Magro.pdf",
    highlights: "15 sobremesas leves",
    appRoute: "/receitas?category=Sobremesas",
    appRouteLabel: "Ver sobremesas no app",
  },
  {
    slug: "exercicios",
    title: "Guia de Exercícios",
    category: "Exercícios",
    description:
      "Movimentos explicados passo a passo para iniciantes, moderados e ativos fazerem em casa com segurança.",
    fileName: "exercicios-manual-do-figado-magro.pdf",
    downloadName: "Exercicios-Manual-do-Figado-Magro.pdf",
    highlights: "15 movimentos passo a passo",
    appRoute: "/exercicios",
    appRouteLabel: "Ver exercícios no app",
  },
];

export function findEbookBySlug(slug: string): EbookItem | undefined {
  return EBOOKS.find((item) => item.slug === slug);
}

export function formatEbookSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) {
    return `${mb.toFixed(1).replace(".", ",")} MB`;
  }
  const kb = Math.max(1, Math.round(bytes / 1024));
  return `${kb} KB`;
}
