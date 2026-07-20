"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/database.types";

type Appartamento = Tables<"appartamenti">;
type Soggiorno = Tables<"soggiorni">;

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

export default function SoggiornoForm({
  soggiorno,
  appartamenti,
  appartamentoIdDefault,
  onSalvato,
  onAnnulla,
}: {
  soggiorno: Soggiorno | null;
  appartamenti: Appartamento[];
  appartamentoIdDefault: string;
  onSalvato: () => void;
  onAnnulla: () => void;
}) {
  const [appartamentoId, setAppartamentoId] = useState(
    soggiorno?.appartamento_id ?? appartamentoIdDefault,
  );
  const [checkIn, setCheckIn] = useState(soggiorno?.check_in ?? "");
  const [checkOut, setCheckOut] = useState(soggiorno?.check_out ?? "");
  const [ospiti, setOspiti] = useState(
    soggiorno?.ospiti != null ? String(soggiorno.ospiti) : "",
  );
  const [note, setNote] = useState(soggiorno?.note ?? "");
  const [errore, setErrore] = useState<string | null>(null);
  const [salvataggio, setSalvataggio] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!checkOut) {
      setErrore("Inserisci il check-out.");
      return;
    }

    if (checkIn && checkOut < checkIn) {
      setErrore("Il check-out deve essere uguale o successivo al check-in.");
      return;
    }

    setErrore(null);
    setSalvataggio(true);

    const supabase = createClient();

    // Sovrapposizione tra intervalli [check_in, check_out): due soggiorni che
    // condividono solo il giorno di confine non contano come sovrapposti. Se il
    // check_in non è impostato, il soggiorno è un punto sul check_out: si usa
    // quello per entrambi i lati del confronto.
    let controlloSovrapposizione = supabase
      .from("soggiorni")
      .select("id")
      .eq("appartamento_id", appartamentoId)
      .lt("check_in", checkOut)
      .gt("check_out", checkIn || checkOut);

    if (soggiorno) {
      controlloSovrapposizione = controlloSovrapposizione.neq("id", soggiorno.id);
    }

    const { data: sovrapposti, error: erroreSovrapposizione } =
      await controlloSovrapposizione;

    if (erroreSovrapposizione) {
      setErrore("Errore nel controllo delle date. Riprova.");
      setSalvataggio(false);
      return;
    }

    if (sovrapposti && sovrapposti.length > 0) {
      const continua = window.confirm(
        "Attenzione: in queste date c'è già un soggiorno per questo appartamento. Vuoi salvare comunque?",
      );
      if (!continua) {
        setSalvataggio(false);
        return;
      }
    }

    const valori = {
      appartamento_id: appartamentoId,
      check_in: checkIn || null,
      check_out: checkOut,
      ospiti: ospiti ? Number(ospiti) : null,
      note: note.trim() || null,
    };

    if (soggiorno) {
      const { error } = await supabase
        .from("soggiorni")
        .update(valori)
        .eq("id", soggiorno.id);

      if (error) {
        setErrore("Errore nel salvataggio. Riprova.");
        setSalvataggio(false);
        return;
      }

      // La pulizia di checkout collegata segue la nuova data (e appartamento).
      const { error: erroreCollegata } = await supabase
        .from("pulizie")
        .update({ data: checkOut, appartamento_id: appartamentoId })
        .eq("soggiorno_id", soggiorno.id)
        .eq("tipo", "checkout");

      if (erroreCollegata) {
        setErrore("Soggiorno salvato, ma non è stato possibile aggiornare la pulizia collegata.");
        setSalvataggio(false);
        return;
      }
    } else {
      const { data: nuovoSoggiorno, error } = await supabase
        .from("soggiorni")
        .insert(valori)
        .select()
        .single();

      if (error || !nuovoSoggiorno) {
        setErrore("Errore nel salvataggio. Riprova.");
        setSalvataggio(false);
        return;
      }

      const { error: erroreCollegata } = await supabase.from("pulizie").insert({
        appartamento_id: appartamentoId,
        soggiorno_id: nuovoSoggiorno.id,
        data: checkOut,
        tipo: "checkout",
        ore: null,
        fatto: false,
      });

      if (erroreCollegata) {
        setErrore("Soggiorno salvato, ma non è stato possibile creare la pulizia di checkout.");
        setSalvataggio(false);
        return;
      }
    }

    setSalvataggio(false);
    onSalvato();
  }

  return (
    <form onSubmit={handleSubmit} className="glass-card flex flex-col gap-4 p-4">
      <h2 className="text-base font-semibold text-ink">
        {soggiorno ? "Modifica soggiorno" : "Nuovo soggiorno"}
      </h2>

      <Campo label="Appartamento" htmlFor="appartamento">
        <select
          id="appartamento"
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

      <Campo label="Check-in (opzionale)" htmlFor="check_in">
        <input
          id="check_in"
          type="date"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
          className={inputClass}
        />
      </Campo>

      <Campo label="Check-out" htmlFor="check_out">
        <input
          id="check_out"
          type="date"
          required
          min={checkIn || undefined}
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          className={inputClass}
        />
      </Campo>

      <Campo label="Ospiti" htmlFor="ospiti">
        <input
          id="ospiti"
          type="number"
          min="0"
          step="1"
          inputMode="numeric"
          value={ospiti}
          onChange={(e) => setOspiti(e.target.value)}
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
