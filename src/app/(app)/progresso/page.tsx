import { Suspense } from "react";
import { ProgressView } from "@/components/views/ProgressView";
import { buildPageMetadata } from "@/constants/navigation";

export const metadata = buildPageMetadata("Progresso");

export default function ProgressPage() {
  return (
    <Suspense fallback={<p className="loading">Carregando progresso…</p>}>
      <ProgressView />
    </Suspense>
  );
}
