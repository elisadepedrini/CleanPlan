"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/database.types";

type Appartamento = Tables<"appartamenti">;
type Pulizia = Tables<"pulizie">;

const inputClass =
  "h-12 rounded-xl border border-ink/15 bg-white/70 px-4 text-base text-ink focus:border-accent focus:outline-none";

const TIPI = [
  {
    valore: "intermedia" as const,
    titolo: "Intermedia",
    aiuto: "Pulizia con ospiti ancora presenti",
  },
  {
    valore: "extra" as const,
    titolo: "Extra",
    aiuto: "Qualsiasi altra pulizia",
  },
];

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

export default function PuliziaForm({
  appartamenti,
  dataDefault,
  appartamentoIdDefault,
  onSalvato,
  onAnnulla,
}: {
  appartamenti: Appartamento[];
  dataDefault: string;
  appartamentoIdDefault: string;
  onSalvato: (pulizia: Pulizia) => void;
  onAnnulla: () => void;
}) {
  const [appartamentoId, setAppartamentoId] = useState(appartamentoIdDefault);
  const [data, setData] = useState(dataDefault);
  const [tipo, setTipo] = useState<"intermedia" | "extra">("intermedia");
  const [ore, setOre] = useState("");
  const [note, setNote] = useState("");
  const [errore, setErrore] = useState<string | null>(null);
  const [salvataggio, setSalvataggio] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!appartamentoId) {
      setErrore("Seleziona un appartamento.");
      return;
    }

    if (!data) {
      setErrore("Inserisci la data.");
      return;
    }

    setErrore(null);
    setSalvataggio(true);

    const supabase = createClient();
    const { data: nuovaPulizia, error } = await supabase
      .from("pulizie")
      .insert({
        appartamento_id: appartamentoId,
        soggiorno_id: null,
        data,
        tipo,
        ore: ore ? Number(ore) : null,
        fatto: false,
        note: note.trim() || null,
      })
      .select()
      .single();

    setSalvataggio(false);

    if (error || !nuovaPulizia) {
      setErrore("Errore nel salvataggio. Riprova.");
      return;
    }

    onSalvato(nuovaPulizia);
  }

  return (
    <form onSubmit={handleSubmit} className="glass-card flex flex-col gap-4 p-4">
      <h2 className="text-base font-semibold text-ink">Nuova pulizia</h2>

      <Campo label="Appartamento" htmlFor="pulizia-appartamento">
        <select
          id="pulizia-appartamento"
          value={appartamentoId}
          onChange={(e) => setAppartamentoId(e.target.value)}
          className={inputClass}
        >
          {appartamenti.map((a) => (
            <option key={a.id} value={a.id}>
              {a.nome}
            </option>
          ))}
        </select>
      </Campo>

      <Campo label="Data" htmlFor="pulizia-data">
        <input
          id="pulizia-data"
          type="date"
          required
          value={data}
          onChange={(e) => setData(e.target.value)}
          className={inputClass}
        />
      </Campo>

      <Campo label="Tipo" htmlFor="pulizia-tipo">
        <div className="flex flex-col gap-2" id="pulizia-tipo">
          {TIPI.map((opzione) => (
            <button
              key={opzione.valore}
              type="button"
              onClick={() => setTipo(opzione.valore)}
              className={[
                "flex flex-col items-start gap-0.5 rounded-xl border px-4 py-3 text-left transition-colors",
                tipo === opzione.valore
                  ? "border-accent bg-accent/10"
                  : "border-ink/15 bg-white/70",
              ].join(" ")}
            >
              <span className="text-base font-medium text-ink">{opzione.titolo}</span>
              <span className="text-sm text-ink-soft">{opzione.aiuto}</span>
            </button>
          ))}
        </div>
      </Campo>

      <Campo label="Ore (opzionale)" htmlFor="pulizia-ore">
        <input
          id="pulizia-ore"
          type="number"
          min="0"
          step="0.25"
          inputMode="decimal"
          value={ore}
          onChange={(e) => setOre(e.target.value)}
          onWheel={(e) => e.currentTarget.blur()}
          className={inputClass}
        />
      </Campo>

      <Campo label="Note" htmlFor="pulizia-note">
        <textarea
          id="pulizia-note"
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
          className="h-12 flex-1 rounded-xl bg-accent-gold text-sm font-medium text-ink transition-colors hover:bg-accent-gold-hover disabled:opacity-60"
        >
          {salvataggio ? "Salvataggio..." : "Salva"}
        </button>
      </div>
    </form>
  );
}
