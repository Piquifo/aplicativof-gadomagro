import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface SectionTitleProps {
  title: string;
  to?: "/receitas" | "/cardapio" | "/progresso";
  label?: string;
}

export function SectionTitle({ title, to, label = "Ver todos" }: SectionTitleProps) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      {to && (
        <Link href={to}>
          {label}
          <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
