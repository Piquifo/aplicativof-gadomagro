import { ShoppingView } from "@/components/views/ShoppingView";
import { buildPageMetadata } from "@/constants/navigation";

export const metadata = buildPageMetadata("Lista de compras");

export default function ShoppingPage() {
  return <ShoppingView />;
}
