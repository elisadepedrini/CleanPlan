"use client";

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/database.types";

type Appartamento = Tables<"appartamenti">;

export type FormModalHandle = { richiediChiusura: () => void };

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

const AppartamentoForm = forwardRef<
  FormModalHandle,
  {
    appartamento: Appartamento | null;
    onSalvato: () => void;
    onAnnulla: () => void;
  }
>(function AppartamentoForm({ appartamento, onSalvato, onAnnulla }, ref) {
  const [nome, setNome] = useState(appartamento?.nome ?? "");
  const [inverno, setInverno] = useState(appartamento?.inverno ?? false);
  const [estate, setEstate] = useState(appartamento?.estate ?? false);
  const [indirizzo, setIndirizzo] = useState(appartamento?.indirizzo ?? "");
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

  const valoriIniziali = useRef({
    nome: appartamento?.nome ?? "",
    inverno: appartamento?.inverno ?? false,
    estate: appartamento?.estate ?? false,
    indirizzo: appartamento?.indirizzo ?? "",
    tariffaOraria: appartamento?.tariffa_oraria != null ? String(appartamento.tariffa_oraria) : "",
    prezzoAPulizia:
      appartamento?.prezzo_a_pulizia != null ? String(appartamento.prezzo_a_pulizia) : "",
    note: appartamento?.note ?? "",
  }).current;

  function modificato() {
    return (
      nome !== valoriIniziali.nome ||
      inverno !== valoriIniziali.inverno ||
      estate !== valoriIniziali.estate ||
      indirizzo !== valoriIniziali.indirizzo ||
      tariffaOraria !== valoriIniziali.tariffaOraria ||
      prezzoAPulizia !== valoriIniziali.prezzoAPulizia ||
      note !== valoriIniziali.note
    );
  }

  function richiediChiusura() {
    if (!modificato() || window.confirm("Hai delle modifiche non salvate. Vuoi chiudere senza salvare?")) {
      onAnnulla();
    }
  }

  useImperativeHandle(ref, () => ({ richiediChiusura }));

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
    <form
      onSubmit={handleSubmit}
      className="glass-card flex max-h-[85vh] flex-col gap-4 overflow-y-auto p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-ink">
          {appartamento ? "Modifica appartamento" : "Nuovo appartamento"}
        </h2>
        <button
          type="button"
          onClick={richiediChiusura}
          aria-label="Chiudi"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg text-ink-soft transition-colors hover:bg-white/50 hover:text-ink"
        >
          ✕
        </button>
      </div>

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

      <Campo label="Tariffa oraria (CHF)" htmlFor="tariffa">
        <input
          id="tariffa"
          type="number"
          min="0"
          step="0.5"
          inputMode="decimal"
          value={tariffaOraria}
          onChange={(e) => setTariffaOraria(e.target.value)}
          onWheel={(e) => e.currentTarget.blur()}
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
          onWheel={(e) => e.currentTarget.blur()}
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
          onClick={richiediChiusura}
          className="h-12 flex-1 rounded-xl border border-ink/15 bg-white/40 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
        >
          Annulla
        </button>
        <button
          type="submit"
          disabled={salvataggio}
          className="h-12 flex-1 rounded-xl bg-accent-gold text-sm font-medium text-ink transition-colors hover:bg-accent-gold-hover disabled:opacity-60"
        >
          {salvataggio ? "Salvataggio..." : "Salva"}
        </button>
      </div>
    </form>
  );
});

export default AppartamentoForm;
