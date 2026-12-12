import { HomeView } from "@/components/views/HomeView";
import { buildPageMetadata } from "@/constants/navigation";

export const metadata = buildPageMetadata("Início");

export default function HomePage() {
  return <HomeView />;
}
