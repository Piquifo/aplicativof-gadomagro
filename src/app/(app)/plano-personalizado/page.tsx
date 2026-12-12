import { PersonalizedPlanView } from "@/components/views/PersonalizedPlanView";
import { buildPageMetadata } from "@/constants/navigation";

export const metadata = buildPageMetadata("Plano personalizado");

export default function PersonalizedPlanPage() {
  return <PersonalizedPlanView />;
}
