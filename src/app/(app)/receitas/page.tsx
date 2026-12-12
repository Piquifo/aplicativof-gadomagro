import { Suspense } from "react";
import { RecipesView } from "@/components/views/RecipesView";
import { buildPageMetadata } from "@/constants/navigation";

export const metadata = buildPageMetadata("Receitas");

export default function RecipesPage() {
  return (
    <Suspense fallback={<p className="loading">Carregando receitas…</p>}>
      <RecipesView />
    </Suspense>
  );
}
