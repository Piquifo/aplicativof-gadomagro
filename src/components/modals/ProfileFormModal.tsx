"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/common/Modal";
import { DEFAULT_PROFILE } from "@/constants/defaults";
import { useApp } from "@/hooks/useApp";

export function ProfileFormModal({ close }: { close: () => void }) {
  const { state, update } = useApp();
  const [name, setName] = useState(state.profile?.name ?? "");
  const [nameError, setNameError] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setNameError(true);
      return;
    }

    update((prev) => ({
      ...prev,
      profile: {
        ...DEFAULT_PROFILE,
        ...prev.profile,
        name: cleanName,
      },
    }));
    close();
  }

  return (
    <Modal title="Seu perfil" close={close}>
      <p className="muted">
        Informe como podemos chamar você no aplicativo. Tudo fica salvo na sua conta.
      </p>
      <form onSubmit={handleSubmit}>
        <label>
          Nome ou apelido
          <input
            required
            value={name}
            onChange={(e) => {
              setNameError(false);
              setName(e.target.value);
            }}
            placeholder="Como podemos chamar você?"
          />
          {nameError && <span className="field-error">Digite um nome ou apelido válido.</span>}
        </label>

        <button className="primary-button full" type="submit">
          <Check size={18} />
          Salvar nome
        </button>
      </form>
    </Modal>
  );
}
