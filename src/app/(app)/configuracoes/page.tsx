import { SettingsView } from "@/components/views/SettingsView";
import { buildPageMetadata } from "@/constants/navigation";

export const metadata = buildPageMetadata("Configurações");

export default function SettingsPage() {
  return <SettingsView />;
}
