"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Download,
  ExternalLink,
  Footprints,
  Library,
  Search,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeading } from "@/components/common/PageHeading";
import { EBOOK_CATEGORIES, formatEbookSize } from "@/data/ebooks";
import type { EbookCategory, EbookItem } from "@/types/figado";

const CATEGORY_ICONS: Record<EbookCategory, LucideIcon> = {
  Receitas: BookOpen,
  Planejamento: CalendarDays,
  Exercícios: Footprints,
  Guias: ShieldAlert,
};

interface BibliotecaViewProps {
  ebooks: EbookItem[];
}

export function BibliotecaView({ ebooks }: BibliotecaViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<"Todos" | EbookCategory>("Todos");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredEbooks = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    return ebooks.filter((ebook) => {
      if (selectedCategory !== "Todos" && ebook.category !== selectedCategory) {
        return false;
      }
      if (!query) return true;
      const haystack =
        `${ebook.title} ${ebook.category} ${ebook.description} ${ebook.highlights}`.toLocaleLowerCase();
      return haystack.includes(query);
    });
  }, [ebooks, searchQuery, selectedCategory]);

  return (
    <>
      <PageHeading
        eyebrow="MANUAL DO FÍGADO MAGRO · SEUS E-BOOKS"
        title="Biblioteca de E-books"
        description="Todos os seus manuais em PDF ficam guardados aqui. Abra para ler na tela ou baixe para consultar quando quiser."
      />

      <p className="notice">
        Toque em <strong>Ler e-book</strong> para abrir o PDF na hora, ou em{" "}
        <strong>Baixar PDF</strong> para salvar no seu celular ou computador.
      </p>

      <div className="filters">
        <input
          aria-label="Buscar e-books na biblioteca"
          placeholder="Buscar e-book (ex.: almoço, cardápio, sobremesas…)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="filters" aria-label="Filtrar e-books por categoria">
        {(["Todos", ...EBOOK_CATEGORIES] as const).map((category) => (
          <button
            type="button"
            key={category}
            className={`chip ${selectedCategory === category ? "selected" : ""}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category === "Todos" ? `Todos (${ebooks.length})` : category}
          </button>
        ))}
      </div>

      {filteredEbooks.length > 0 ? (
        <div className="library-grid">
          {filteredEbooks.map((ebook) => {
            const Icon = CATEGORY_ICONS[ebook.category];
            const sizeLabel = formatEbookSize(ebook.sizeBytes);
            const openHref = `/api/ebooks/${ebook.slug}`;
            const downloadHref = `/api/ebooks/${ebook.slug}?download=1`;

            return (
              <article className="panel library-card" key={ebook.slug}>
                <div className="library-card-top">
                  <span className="library-icon" aria-hidden="true">
                    <Icon size={24} />
                  </span>
                  <div className="library-meta">
                    <span className="library-badge">{ebook.category}</span>
                    {sizeLabel && <span className="library-size">PDF · {sizeLabel}</span>}
                  </div>
                </div>

                <h2>{ebook.title}</h2>
                <p className="muted library-description">{ebook.description}</p>
                <p className="library-highlight">{ebook.highlights}</p>

                <div className="library-actions">
                  <a
                    href={openHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="primary-button"
                  >
                    <ExternalLink size={17} aria-hidden="true" /> Ler e-book
                  </a>
                  <a href={downloadHref} download={ebook.downloadName} className="secondary-button">
                    <Download size={17} aria-hidden="true" /> Baixar PDF
                  </a>
                </div>

                {ebook.appRoute && ebook.appRouteLabel && (
                  <Link href={ebook.appRoute} className="library-app-link">
                    <span>{ebook.appRouteLabel}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <Library size={34} aria-hidden="true" />
          <h2>Nenhum e-book encontrado</h2>
          <p className="muted">Limpe a busca ou escolha outra categoria para ver seus PDFs.</p>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setSelectedCategory("Todos");
              setSearchQuery("");
            }}
          >
            <Search size={16} aria-hidden="true" /> Mostrar todos os e-books
          </button>
        </div>
      )}
    </>
  );
}
