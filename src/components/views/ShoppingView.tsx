"use client";

import Link from "next/link";
import { Check, Plus, ShoppingBasket, Trash2 } from "lucide-react";
import { useState } from "react";
import { PageHeading } from "@/components/common/PageHeading";
import { useApp } from "@/hooks/useApp";
import { mergeShoppingItems, SHOPPING_CATEGORIES, shoppingCategory } from "@/utils/shopping";

export function ShoppingView() {
  const { state, update } = useApp();
  const [name, setName] = useState("");
  const checkedCount = state.shopping.filter((item) => item.checked).length;

  function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    update((prev) => ({
      ...prev,
      shopping: mergeShoppingItems(prev.shopping, [trimmed]),
    }));
    setName("");
  }

  return (
    <>
      <PageHeading
        eyebrow="MAIS ORGANIZAÇÃO, MENOS COMPLICAÇÃO"
        title="Sua lista de compras"
        description={`${checkedCount} de ${state.shopping.length} ingredientes comprados.`}
      />

      <form className="filters" onSubmit={handleAddItem}>
        <input
          aria-label="Novo item"
          placeholder="Adicionar um ingrediente…"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <button className="primary-button" type="submit">
          <Plus size={18} />
          Adicionar item
        </button>
      </form>

      {state.shopping.length > 0 && (
        <div className="filters">
          {checkedCount > 0 && (
            <button
              type="button"
              className="chip"
              onClick={() =>
                update((prev) => ({
                  ...prev,
                  shopping: prev.shopping.filter((item) => !item.checked),
                }))
              }
            >
              Limpar comprados ({checkedCount})
            </button>
          )}
          <button
            type="button"
            className="chip"
            onClick={() => update((prev) => ({ ...prev, shopping: [] }))}
          >
            Limpar lista
          </button>
        </div>
      )}

      {state.shopping.length === 0 ? (
        <section className="panel empty-state">
          <ShoppingBasket size={42} />
          <h2>Vamos preparar sua próxima compra?</h2>
          <p className="muted">
            Adicione ingredientes pelas receitas ou gere a lista da semana no cardápio.
          </p>
          <Link href="/cardapio" className="primary-button full">
            Escolher refeições
          </Link>
        </section>
      ) : (
        <div className="two-columns">
          {SHOPPING_CATEGORIES.map((category) => {
            const items = state.shopping.filter((item) => shoppingCategory(item.name) === category);
            if (items.length === 0) return null;

            return (
              <section className="panel" key={category}>
                <h2>{category}</h2>
                {items.map((item) => (
                  <div className="list-row" key={item.name}>
                    <button
                      type="button"
                      className={`check-button ${item.checked ? "checked" : ""}`}
                      aria-label={`Comprar ${item.name}`}
                      aria-pressed={item.checked}
                      onClick={() =>
                        update((prev) => ({
                          ...prev,
                          shopping: prev.shopping.map((entry) =>
                            entry.name === item.name
                              ? { ...entry, checked: !entry.checked }
                              : entry,
                          ),
                        }))
                      }
                    >
                      {item.checked && <Check size={16} />}
                    </button>
                    <div style={{ textDecoration: item.checked ? "line-through" : "none" }}>
                      {item.name}
                    </div>
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`Excluir ${item.name}`}
                      onClick={() =>
                        update((prev) => ({
                          ...prev,
                          shopping: prev.shopping.filter((entry) => entry.name !== item.name),
                        }))
                      }
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
