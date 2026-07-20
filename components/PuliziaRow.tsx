"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/database.types";

type Appartamento = Tables<"appartamenti">;
type Soggiorno = Tables<"soggiorni">;
type Pulizia = Tables<"pulizie">;

function tipoTesto(tipo: Pulizia["tipo"]) {
  if (tipo === "checkout") return "Check-out";
  if (tipo === "intermedia") return "Intermedia";
  return "Extra";
}

export default function PuliziaRow({
  pulizia,
  appartamento,
  soggiorno,
  onAggiornata,
}: {
  pulizia: Pulizia;
  appartamento: Appartamento | undefined;
  soggiorno: Soggiorno | undefined;
  onAggiornata: (pulizia: Pulizia) => void;
}) {
  const [ore, setOre] = useState(pulizia.ore != null ? String(pulizia.ore) : "");
  const [salvataggioFatto, setSalvataggioFatto] = useState(false);

  // Se la pulizia viene aggiornata dall'esterno (es. un'altra riga con lo
  // stesso id dopo un salvataggio), riallinea il campo ore mostrato.
  const [oreSorgente, setOreSorgente] = useState(pulizia.ore);
  if (oreSorgente !== pulizia.ore) {
    setOreSorgente(pulizia.ore);
    setOre(pulizia.ore != null ? String(pulizia.ore) : "");
  }

  async function salvaOre() {
    const nuovoValore = ore.trim() === "" ? null : Number(ore);
    if (nuovoValore === pulizia.ore) return;

    const supabase = createClient();
    const { data, error } = await supabase
      .from("pulizie")
      .update({ ore: nuovoValore })
      .eq("id", pulizia.id)
      .select()
      .single();

    if (!error && data) onAggiornata(data);
  }

  async function toggleFatto() {
    setSalvataggioFatto(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("pulizie")
      .update({ fatto: !pulizia.fatto })
      .eq("id", pulizia.id)
      .select()
      .single();

    setSalvataggioFatto(false);
    if (!error && data) onAggiornata(data);
  }

  return (
    <div className="flex items-start gap-3 rounded-xl border border-ink/10 bg-white/40 p-3">
      <span
        className="mt-1 h-3 w-3 shrink-0 rounded-full border border-ink/10"
        style={{ backgroundColor: appartamento?.colore ?? "var(--accent)" }}
      />
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-base font-medium text-ink">
            {appartamento?.nome ?? "Appartamento eliminato"}
          </span>
          <span className="text-sm text-ink-soft">{tipoTesto(pulizia.tipo)}</span>
          {soggiorno?.ospiti != null && (
            <span className="text-sm text-ink-soft">{soggiorno.ospiti} ospiti</span>
          )}
          {pulizia.note && <span className="text-sm text-ink-soft">{pulizia.note}</span>}
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor={`ore-${pulizia.id}`}
            className="flex items-center gap-2 text-sm font-medium text-ink-soft"
          >
            Ore
            <input
              id={`ore-${pulizia.id}`}
              type="number"
              min="0"
              step="0.25"
              inputMode="decimal"
              value={ore}
              onChange={(e) => setOre(e.target.value)}
              onBlur={salvaOre}
              onWheel={(e) => e.currentTarget.blur()}
              className="h-10 w-20 rounded-lg border border-ink/15 bg-white/70 px-2 text-center text-sm text-ink focus:border-accent focus:outline-none"
            />
          </label>

          <button
            type="button"
            onClick={toggleFatto}
            disabled={salvataggioFatto}
            className={[
              "flex h-10 flex-1 items-center justify-center rounded-lg text-sm font-medium transition-colors disabled:opacity-60",
              pulizia.fatto
                ? "bg-accent text-white"
                : "border border-ink/15 bg-white/40 text-ink-soft",
            ].join(" ")}
          >
            {pulizia.fatto ? "✓ Fatto" : "Da fare"}
          </button>
        </div>
      </div>
    </div>
  );
}
