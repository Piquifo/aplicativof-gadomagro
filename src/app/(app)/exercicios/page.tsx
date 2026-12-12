import { ExercisesView } from "@/components/views/ExercisesView";
import { buildPageMetadata } from "@/constants/navigation";

export const metadata = buildPageMetadata("Exercícios");

export default function ExercisesPage() {
  return <ExercisesView />;
}
