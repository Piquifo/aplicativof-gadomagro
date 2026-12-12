import { PlanView } from "@/components/views/PlanView";
import { buildPageMetadata } from "@/constants/navigation";

export const metadata = buildPageMetadata("Plano diário");

export default function PlanPage() {
  return <PlanView />;
}
