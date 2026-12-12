import { Suspense } from "react";
import { MenuView } from "@/components/views/MenuView";
import { buildPageMetadata } from "@/constants/navigation";

export const metadata = buildPageMetadata("Cardápio");

export default function MenuPage() {
  return (
    <Suspense fallback={<p className="loading">Carregando cardápio…</p>}>
      <MenuView />
    </Suspense>
  );
}
