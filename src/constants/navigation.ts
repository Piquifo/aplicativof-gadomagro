import type { Metadata } from "next";
import {
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  Footprints,
  Home,
  Library,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";

export type AppRoutePath =
  | "/"
  | "/plano-personalizado"
  | "/cardapio"
  | "/receitas"
  | "/exercicios"
  | "/biblioteca"
  | "/progresso";

export interface NavItem {
  to: AppRoutePath;
  name: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { to: "/", name: "Início", icon: Home },
  { to: "/plano-personalizado", name: "Plano personalizado", icon: SlidersHorizontal },
  { to: "/cardapio", name: "Cardápio", icon: CalendarDays },
  { to: "/receitas", name: "Receitas", icon: BookOpen },
  { to: "/exercicios", name: "Exercícios", icon: Footprints },
  { to: "/biblioteca", name: "Biblioteca", icon: Library },
  { to: "/progresso", name: "Progresso", icon: ChartNoAxesCombined },
];

export function buildPageMetadata(title: string): Metadata {
  return {
    title: title === "Início" ? "Fígado Magro app" : `${title} | Fígado Magro app`,
    description:
      "Organize sua alimentação, seus exercícios e seus hábitos em um só lugar. Pequenos hábitos para uma rotina mais leve.",
  };
}
