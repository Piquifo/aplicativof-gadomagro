import { AvoidFoodsView } from "@/components/views/AvoidFoodsView";
import { buildPageMetadata } from "@/constants/navigation";

export const metadata = buildPageMetadata("Alimentos a evitar");

export default function AvoidFoodsPage() {
  return <AvoidFoodsView />;
}
