"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ChartNoAxesCombined, Check } from "lucide-react";
import { useState } from "react";
import { PageHeading } from "@/components/common/PageHeading";
import { PROGRESS_NOTICE } from "@/constants/notices";
import { useApp } from "@/hooks/useApp";
import type { Entry } from "@/types/figado";
import { daysBetween, formatDisplayDate, formatShortChartDate, localDate } from "@/utils/date";
import { MEAL_HABIT_IDS } from "@/utils/habits";

const SELECT_FIELDS = [
  { key: "sleep", label: "Qualidade do sono", options: ["Boa", "Regular", "Ruim"] },
  { key: "energy", label: "Disposição", options: ["Boa", "Regular", "Baixa"] },
  { key: "soda", label: "Consumiu refrigerantes?", options: ["Não", "Sim"] },
  { key: "processed", label: "Consumiu ultraprocessados?", options: ["Não", "Sim"] },
  { key: "alcohol", label: "Consumiu bebidas alcoólicas?", options: ["Não", "Sim"] },
] as const;

function buildDefaultEntry(today: string, water: number, done: string[], entries: Entry[]): Entry {
  const existingToday = entries.find((item) => item.date === today);
  return (
    existingToday ?? {
      date: today,
      weight: "",
      waist: "",
      water: String(water),
      sleep: "Boa",
      energy: "Boa",
      soda: "Não",
      processed: "Não",
      alcohol: "Não",
      notes: "",
      exercise: done.includes("Exercício") ? 1 : 0,
      meals: done.filter((id) => (MEAL_HABIT_IDS as readonly string[]).includes(id)).length,
    }
  );
}

export function ProgressView() {
  const { ready } = useApp();
  if (!ready) {
    return <p className="loading">Carregando seu progresso…</p>;
  }
  return <ProgressContent />;
}

function ProgressContent() {
  const { state, update } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();

  const today = localDate();
  const period = searchParams.get("period");

  const [saved, setSaved] = useState(false);
  const [entry, setEntry] = useState<Entry>(() =>
    buildDefaultEntry(today, state.water, state.done, state.entries),
  );

  const periodLimit = period === "month" ? 30 : 7;
  const recentEntries = state.entries
    .filter((item) => {
      const diff = daysBetween(today, item.date);
      return diff >= 0 && diff < periodLimit;
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const waterNumbers = recentEntries.map((item) => Math.max(0, Number(item.water) || 0));
  const maxWater = Math.max(2000, ...waterNumbers);

  const weightEntries = recentEntries.filter((item) => {
    const num = Number(item.weight);
    return item.weight.trim() !== "" && Number.isFinite(num) && num > 0;
  });
  const maxWeight = Math.max(1, ...weightEntries.map((item) => Number(item.weight)));

  function updateField<K extends keyof Entry>(key: K, value: Entry[K]) {
    setSaved(false);
    setEntry((prev) => ({ ...prev, [key]: value }));
  }

  function handleDateChange(nextDate: string) {
    setSaved(false);
    const match = state.entries.find((item) => item.date === nextDate);
    if (match) {
      setEntry(match);
    } else {
      setEntry((prev) => ({ ...prev, date: nextDate }));
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="EVOLUÇÃO SEM PRESSA, CUIDADO TODOS OS DIAS"
        title="Sua jornada, um dia de cada vez"
        description="Acompanhe sua rotina e perceba as pequenas mudanças."
      />

      <p className="notice">{PROGRESS_NOTICE}</p>

      <div className="two-columns">
        <section className="panel">
          <h2>Como você está hoje?</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              update((prev) => ({
                ...prev,
                entries: [...prev.entries.filter((item) => item.date !== entry.date), entry],
              }));
              setSaved(true);
            }}
          >
            <div className="form-grid">
              <label>
                Data
                <input
                  type="date"
                  required
                  max={today}
                  value={entry.date}
                  onChange={(e) => handleDateChange(e.target.value)}
                />
              </label>

              <label>
                Peso (kg)
                <input
                  type="number"
                  min="1"
                  max="500"
                  step="0.1"
                  value={entry.weight}
                  onChange={(e) => updateField("weight", e.target.value)}
                  placeholder="Opcional"
                />
              </label>

              <label>
                Cintura (cm)
                <input
                  type="number"
                  min="1"
                  max="300"
                  step="0.1"
                  value={entry.waist}
                  onChange={(e) => updateField("waist", e.target.value)}
                  placeholder="Opcional"
                />
              </label>

              <label>
                Água (ml)
                <input
                  type="number"
                  min="0"
                  max="15000"
                  step="50"
                  value={entry.water}
                  onChange={(e) => updateField("water", e.target.value)}
                />
              </label>

              <label>
                Exercícios realizados
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={entry.exercise}
                  onChange={(e) =>
                    updateField("exercise", Math.max(0, Math.min(50, Number(e.target.value) || 0)))
                  }
                />
              </label>

              <label>
                Refeições concluídas
                <input
                  type="number"
                  min="0"
                  max="10"
                  value={entry.meals}
                  onChange={(e) =>
                    updateField("meals", Math.max(0, Math.min(10, Number(e.target.value) || 0)))
                  }
                />
              </label>

              {SELECT_FIELDS.map((field) => (
                <label key={field.key}>
                  {field.label}
                  <select
                    value={entry[field.key]}
                    onChange={(e) => updateField(field.key, e.target.value)}
                  >
                    {field.options.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>

            <label>
              Sintomas ou observações
              <textarea
                value={entry.notes}
                onChange={(e) => updateField("notes", e.target.value)}
                placeholder="Como você se sentiu hoje?"
                rows={3}
              />
            </label>

            <button type="submit" className="primary-button full">
              <Check size={18} />
              Salvar registro
            </button>

            {saved && (
              <p role="status" className="success">
                Registro salvo. Um pequeno passo na sua jornada!
              </p>
            )}
          </form>
        </section>

        <div>
          <section className="panel">
            <h2>Sua evolução</h2>
            <div className="filters">
              <button
                type="button"
                className={`chip ${period !== "month" ? "selected" : ""}`}
                onClick={() => router.replace("/progresso?period=week", { scroll: false })}
              >
                Semana
              </button>
              <button
                type="button"
                className={`chip ${period === "month" ? "selected" : ""}`}
                onClick={() => router.replace("/progresso?period=month", { scroll: false })}
              >
                Mês
              </button>
            </div>

            {recentEntries.length === 0 ? (
              <div className="empty-state">
                <ChartNoAxesCombined size={38} />
                <h3>Cada jornada tem um começo</h3>
                <p className="muted">
                  Salve seu primeiro registro para acompanhar sua evolução. Não preenchemos seus
                  dados por você.
                </p>
              </div>
            ) : (
              <>
                <h3>Água por dia (ml)</h3>
                <div className="graph">
                  {recentEntries.map((item) => {
                    const waterValue = Math.max(0, Number(item.water) || 0);
                    return (
                      <div className="graph-column" key={item.date}>
                        <span>{waterValue}</span>
                        <i
                          style={{
                            height: `${Math.max(4, Math.round((waterValue / maxWater) * 120))}px`,
                          }}
                        />
                        <small>{formatShortChartDate(item.date)}</small>
                      </div>
                    );
                  })}
                </div>

                <h3>Peso registrado (kg)</h3>
                {weightEntries.length === 0 ? (
                  <p className="muted">Ainda sem registros de peso.</p>
                ) : (
                  <div className="graph">
                    {weightEntries.map((item) => {
                      const weightValue = Number(item.weight);
                      return (
                        <div className="graph-column" key={item.date}>
                          <span>{item.weight}</span>
                          <i
                            style={{
                              height: `${Math.max(4, Math.round((weightValue / maxWeight) * 120))}px`,
                            }}
                          />
                          <small>{formatShortChartDate(item.date)}</small>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>

          <section className="panel">
            <h2>Seus registros</h2>
            {state.entries.length === 0 ? (
              <p className="muted" style={{ marginTop: 15 }}>
                Seus registros aparecerão aqui.
              </p>
            ) : (
              state.entries
                .slice()
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((item) => {
                  const alerts = [
                    item.soda === "Sim" && "Refrigerante",
                    item.processed === "Sim" && "Ultraprocessados",
                    item.alcohol === "Sim" && "Álcool",
                  ].filter(Boolean);

                  return (
                    <div className="list-row" key={item.date}>
                      <div>
                        <h3>{formatDisplayDate(item.date)}</h3>
                        <p className="muted">
                          {item.weight ? `${item.weight} kg · ` : ""}
                          {item.waist ? `${item.waist} cm · ` : ""}
                          {item.water || 0} ml · Sono: {item.sleep} · Disposição: {item.energy}
                        </p>
                        <p className="muted">
                          Refeições: {item.meals} · Exercícios: {item.exercise}
                          {alerts.length > 0 ? ` · Cons. extras: ${alerts.join(", ")}` : ""}
                        </p>
                        {item.notes && <p className="muted">{item.notes}</p>}
                      </div>
                      <button
                        type="button"
                        className="chip"
                        onClick={() => {
                          setEntry(item);
                          setSaved(false);
                        }}
                      >
                        Editar
                      </button>
                    </div>
                  );
                })
            )}
          </section>
        </div>
      </div>
    </>
  );
}
