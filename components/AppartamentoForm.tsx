"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/database.types";

type Appartamento = Tables<"appartamenti">;

const inputClass =
  "h-12 rounded-xl border border-ink/15 bg-white/70 px-4 text-base text-ink focus:border-accent focus:outline-none";

function Campo({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink-soft">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function AppartamentoForm({
  appartamento,
  onSalvato,
  onAnnulla,
}: {
  appartamento: Appartamento | null;
  onSalvato: () => void;
  onAnnulla: () => void;
}) {
  const [nome, setNome] = useState(appartamento?.nome ?? "");
  const [inverno, setInverno] = useState(appartamento?.inverno ?? false);
  const [estate, setEstate] = useState(appartamento?.estate ?? false);
  const [indirizzo, setIndirizzo] = useState(appartamento?.indirizzo ?? "");
  const [colore, setColore] = useState(appartamento?.colore ?? "#a78bfa");
  const [tariffaOraria, setTariffaOraria] = useState(
    appartamento?.tariffa_oraria != null ? String(appartamento.tariffa_oraria) : "",
  );
  const [prezzoAPulizia, setPrezzoAPulizia] = useState(
    appartamento?.prezzo_a_pulizia != null
      ? String(appartamento.prezzo_a_pulizia)
      : "",
  );
  const [note, setNote] = useState(appartamento?.note ?? "");
  const [errore, setErrore] = useState<string | null>(null);
  const [salvataggio, setSalvataggio] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!nome.trim()) {
      setErrore("Il nome è obbligatorio.");
      return;
    }

    setErrore(null);
    setSalvataggio(true);

    const supabase = createClient();
    const valori = {
      nome: nome.trim(),
      inverno,
      estate,
      indirizzo: indirizzo.trim() || null,
      colore: colore || null,
      tariffa_oraria: tariffaOraria ? Number(tariffaOraria) : null,
      prezzo_a_pulizia: prezzoAPulizia ? Number(prezzoAPulizia) : null,
      note: note.trim() || null,
    };

    const { error } = appartamento
      ? await supabase.from("appartamenti").update(valori).eq("id", appartamento.id)
      : await supabase.from("appartamenti").insert(valori);

    setSalvataggio(false);

    if (error) {
      setErrore("Errore nel salvataggio. Riprova.");
      return;
    }

    onSalvato();
  }

  return (
    <form onSubmit={handleSubmit} className="glass-card flex flex-col gap-4 p-4">
      <h2 className="text-base font-semibold text-ink">
        {appartamento ? "Modifica appartamento" : "Nuovo appartamento"}
      </h2>

      <Campo label="Nome" htmlFor="nome">
        <input
          id="nome"
          required
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          className={inputClass}
        />
      </Campo>

      <div className="flex gap-3">
        <label className="flex flex-1 items-center gap-3 rounded-xl border border-ink/15 bg-white/70 px-4 py-3 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={inverno}
            onChange={(e) => setInverno(e.target.checked)}
            className="h-5 w-5 accent-(--accent)"
          />
          Inverno
        </label>
        <label className="flex flex-1 items-center gap-3 rounded-xl border border-ink/15 bg-white/70 px-4 py-3 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={estate}
            onChange={(e) => setEstate(e.target.checked)}
            className="h-5 w-5 accent-(--accent)"
          />
          Estate
        </label>
      </div>

      <Campo label="Indirizzo" htmlFor="indirizzo">
        <input
          id="indirizzo"
          value={indirizzo}
          onChange={(e) => setIndirizzo(e.target.value)}
          className={inputClass}
        />
      </Campo>

      <Campo label="Colore" htmlFor="colore">
        <input
          id="colore"
          type="color"
          value={colore}
          onChange={(e) => setColore(e.target.value)}
          className="h-14 w-full cursor-pointer rounded-xl border border-ink/15 bg-white/70 p-1"
        />
      </Campo>

      <Campo label="Tariffa oraria (CHF)" htmlFor="tariffa">
        <input
          id="tariffa"
          type="number"
          min="0"
          step="0.5"
          inputMode="decimal"
          value={tariffaOraria}
          onChange={(e) => setTariffaOraria(e.target.value)}
          className={inputClass}
        />
      </Campo>

      <Campo label="Prezzo a pulizia (CHF)" htmlFor="prezzo">
        <input
          id="prezzo"
          type="number"
          min="0"
          step="0.5"
          inputMode="decimal"
          value={prezzoAPulizia}
          onChange={(e) => setPrezzoAPulizia(e.target.value)}
          className={inputClass}
        />
      </Campo>

      <Campo label="Note" htmlFor="note">
        <textarea
          id="note"
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className={`${inputClass} h-auto py-3`}
        />
      </Campo>

      {errore && <p className="text-sm text-red-600">{errore}</p>}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onAnnulla}
          className="h-12 flex-1 rounded-xl border border-ink/15 bg-white/40 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
        >
          Annulla
        </button>
        <button
          type="submit"
          disabled={salvataggio}
          className="h-12 flex-1 rounded-xl bg-accent text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {salvataggio ? "Salvataggio..." : "Salva"}
        </button>
      </div>
    </form>
  );
}
