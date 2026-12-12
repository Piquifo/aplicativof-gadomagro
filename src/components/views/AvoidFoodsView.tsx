"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, RefreshCw, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { PageHeading } from "@/components/common/PageHeading";
import { AVOID_FOODS_GUIDE } from "@/data/avoid-foods";

export function AvoidFoodsView() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");

  const visibleCategories =
    selectedCategoryId === "all"
      ? AVOID_FOODS_GUIDE.categories
      : AVOID_FOODS_GUIDE.categories.filter((cat) => cat.id === selectedCategoryId);

  return (
    <>
      <PageHeading
        eyebrow="MANUAL DO FÍGADO MAGRO · GUIA PRÁTICO"
        title={AVOID_FOODS_GUIDE.title}
        description={AVOID_FOODS_GUIDE.presentation}
      />

      <section className="panel">
        <h2>Entenda sem radicalismo</h2>
        <p className="muted" style={{ marginTop: 8 }}>
          {AVOID_FOODS_GUIDE.whatIsFattyLiver}
        </p>

        <div className="two-columns" style={{ marginTop: 18 }}>
          <div className="guide-box">
            <h3>Fatores que merecem atenção</h3>
            <ul>
              {AVOID_FOODS_GUIDE.riskFactors.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="guide-box">
            <h3>Erros comuns para evitar</h3>
            <ul>
              {AVOID_FOODS_GUIDE.commonMistakes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="filters" aria-label="Filtrar categorias do guia">
        <button
          type="button"
          className={`chip ${selectedCategoryId === "all" ? "selected" : ""}`}
          onClick={() => setSelectedCategoryId("all")}
        >
          Todas as 8 categorias
        </button>
        {AVOID_FOODS_GUIDE.categories.map((cat) => (
          <button
            type="button"
            key={cat.id}
            className={`chip ${selectedCategoryId === cat.id ? "selected" : ""}`}
            onClick={() => setSelectedCategoryId(cat.id)}
          >
            {cat.title}
          </button>
        ))}
      </div>

      {visibleCategories.map((category) => (
        <section className="panel" key={category.id}>
          <div className="simple-care-header">
            <h2>
              <ShieldAlert
                size={20}
                aria-hidden="true"
                style={{ display: "inline", marginRight: 8, verticalAlign: "text-bottom" }}
              />
              {category.title}
            </h2>
          </div>
          <p className="muted" style={{ marginTop: 8 }}>
            {category.summary}
          </p>

          <div className="avoid-list">
            {category.foods.map((food) => (
              <article className="avoid-item-card" key={food.name}>
                <h3>{food.name}</h3>
                <p className="muted">{food.reason}</p>
                {food.swap && (
                  <p className="avoid-swap-note">
                    <RefreshCw size={15} aria-hidden="true" />
                    <span>
                      <strong>No lugar, prefira:</strong> {food.swap}
                    </span>
                  </p>
                )}
              </article>
            ))}
          </div>

          {category.dailyActions.length > 0 && (
            <div className="recipe-notes-box">
              <p>
                <strong>Aplique hoje:</strong> {category.dailyActions.join(" · ")}
              </p>
            </div>
          )}
        </section>
      ))}

      <div className="two-columns">
        <section className="panel">
          <h2>Como montar pratos equilibrados</h2>
          <ul className="guide-list">
            {AVOID_FOODS_GUIDE.balancedPlate.map((item) => (
              <li key={item}>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <h3 style={{ marginTop: 18 }}>Quando sair da rotina</h3>
          <ul className="guide-list">
            {AVOID_FOODS_GUIDE.outOfRoutineTips.map((item) => (
              <li key={item}>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <h2>Trocas rápidas do dia a dia</h2>
          <div className="avoid-list">
            {AVOID_FOODS_GUIDE.quickSwaps.map((item) => (
              <div className="avoid-item-card" key={item.avoid}>
                <p className="muted">
                  <strong>Evitar:</strong> {item.avoid}
                </p>
                <p style={{ marginTop: 4 }}>
                  <strong>Preferir:</strong> {item.choose}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="panel">
        <h2>Passo a passo para constância</h2>
        <p className="muted" style={{ marginTop: 8 }}>
          {AVOID_FOODS_GUIDE.conclusion}
        </p>
        <div className="action-row">
          <Link href="/receitas" className="primary-button">
            <BookOpen size={17} />
            Ver receitas do manual
          </Link>
          <Link href="/cardapio" className="secondary-button">
            Abrir cardápio de 30 dias
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
