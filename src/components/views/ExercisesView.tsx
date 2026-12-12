"use client";

import { Check, Footprints, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Modal } from "@/components/common/Modal";
import { PageHeading } from "@/components/common/PageHeading";
import { EXERCISE_NOTICE } from "@/constants/notices";
import { EXERCISES_EBOOK_INTRO } from "@/data/exercises";
import { useApp } from "@/hooks/useApp";
import type { ExerciseItem } from "@/types/figado";
import { formatExerciseDuration, splitExercisesByPlan } from "@/utils/exercises";
import { getActiveActivityLevel, getActiveAiPlan, getActiveExerciseSeconds } from "@/utils/habits";

export function ExercisesView() {
  const { state, update } = useApp();
  const activityLevel = getActiveActivityLevel(state);
  const activeAiPlan = getActiveAiPlan(state);
  const recommendedSeconds = getActiveExerciseSeconds(state);
  const durationLabel = formatExerciseDuration(recommendedSeconds);
  const { recommended, other, reasons } = splitExercisesByPlan(activityLevel, activeAiPlan);

  const [selectedExercise, setSelectedExercise] = useState<ExerciseItem | null>(null);
  const [seconds, setSeconds] = useState(recommendedSeconds);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          setRunning(false);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  function openExercise(exercise: ExerciseItem) {
    setSelectedExercise(exercise);
    setSeconds(recommendedSeconds);
    setRunning(false);
    setCompleted(false);
  }

  function closeModal() {
    setRunning(false);
    setSelectedExercise(null);
  }

  function renderExerciseCard(exercise: ExerciseItem, isIncompatible = false) {
    return (
      <article
        className={`recipe-tile ${isIncompatible ? "incompatible-tile" : ""}`}
        key={exercise.id}
      >
        <div className="recipe-illustration" aria-hidden="true">
          <Footprints size={45} />
        </div>
        <h3>{exercise.name}</h3>
        <p className="muted">
          {exercise.ebookDuration ? `${exercise.ebookDuration} · ` : ""}
          Nível {exercise.level}
        </p>
        {exercise.subtitle && (
          <p className="muted" style={{ marginTop: 6 }}>
            {exercise.subtitle}
          </p>
        )}
        {isIncompatible && (
          <p className="inline-warning">
            {reasons[exercise.id] ?? `Nível mais intenso que o do seu plano (${activityLevel}).`}
          </p>
        )}
        <button
          type="button"
          className="secondary-button full"
          onClick={() => openExercise(exercise)}
        >
          Ver exercício
        </button>
      </article>
    );
  }

  return (
    <>
      <PageHeading
        eyebrow={`MOVIMENTE-SE NO SEU RITMO · NÍVEL ${activityLevel.toUpperCase()}`}
        title="Um tempo para o seu corpo"
        description={`${EXERCISES_EBOOK_INTRO} Para o seu plano (${activityLevel}), o cronômetro inicia em ${durationLabel}.`}
      />

      <p className="notice">{EXERCISE_NOTICE}</p>

      <div className="recipe-grid">{recommended.map((item) => renderExerciseCard(item))}</div>

      {other.length > 0 && (
        <section className="incompatible-section">
          <h2>Exercícios que não atendem aos requisitos do seu plano</h2>
          <p className="muted" style={{ marginBottom: 18 }}>
            Estes movimentos exigem um nível acima do seu plano atual ({activityLevel}) ou foram
            separados conforme as observações do seu plano. Se quiser ajustar, acesse a aba Plano
            personalizado.
          </p>
          <div className="recipe-grid">{other.map((item) => renderExerciseCard(item, true))}</div>
        </section>
      )}

      {selectedExercise && (
        <Modal title={selectedExercise.name} close={closeModal}>
          <p className="muted">
            Cronômetro do plano: {durationLabel} · Nível {selectedExercise.level}
            {selectedExercise.ebookDuration
              ? ` · Referência do manual: ${selectedExercise.ebookDuration}`
              : ""}
          </p>
          {selectedExercise.objective && (
            <p className="muted" style={{ marginTop: 8 }}>
              <strong>Objetivo:</strong> {selectedExercise.objective}
            </p>
          )}
          {selectedExercise.materials && (
            <p className="muted" style={{ marginTop: 6 }}>
              <strong>Materiais:</strong> {selectedExercise.materials}
            </p>
          )}
          <h3>Passo a passo</h3>
          <ol>
            {selectedExercise.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {selectedExercise.tips && <p className="notice">{selectedExercise.tips}</p>}

          <div className="timer" aria-live="off">
            {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
          </div>

          <div className="timer-actions">
            <button
              type="button"
              className="secondary-button"
              disabled={seconds === 0}
              onClick={() => setRunning((prev) => !prev)}
            >
              {running ? <Pause size={18} /> : <Play size={18} />}
              {running ? "Pausar cronômetro" : "Iniciar cronômetro"}
            </button>

            <button
              type="button"
              className="secondary-button"
              aria-label="Reiniciar cronômetro"
              onClick={() => {
                setRunning(false);
                setSeconds(recommendedSeconds);
              }}
            >
              <RotateCcw size={18} />
              Reiniciar
            </button>
          </div>

          <button
            type="button"
            className="primary-button full"
            onClick={() => {
              update((prev) => ({
                ...prev,
                done: prev.done.includes("Exercício") ? prev.done : [...prev.done, "Exercício"],
              }));
              setRunning(false);
              setCompleted(true);
            }}
          >
            <Check size={18} />
            {completed ? "Exercício concluído" : "Concluir exercício"}
          </button>

          <p className="notice">{EXERCISE_NOTICE}</p>
        </Modal>
      )}

      {state.done.includes("Exercício") && (
        <p className="success">
          Você já reservou um tempo para se movimentar hoje. Cada passo conta!
        </p>
      )}
    </>
  );
}
