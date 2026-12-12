import { BibliotecaView } from "@/components/views/BibliotecaView";
import { buildPageMetadata } from "@/constants/navigation";
import { getEbookCatalogWithSizes } from "@/lib/ebooks";

export const metadata = buildPageMetadata("Biblioteca");

export default async function BibliotecaPage() {
  const ebooks = await getEbookCatalogWithSizes();

  return <BibliotecaView ebooks={ebooks} />;
}
