"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/database.types";
import AppartamentoForm, { type FormModalHandle } from "@/components/AppartamentoForm";
import Modal from "@/components/Modal";

type Appartamento = Tables<"appartamenti">;

function tariffaTesto(appartamento: Appartamento) {
  if (appartamento.prezzo_a_pulizia != null) {
    return `CHF ${appartamento.prezzo_a_pulizia} a pulizia`;
  }
  if (appartamento.tariffa_oraria != null) {
    return `CHF ${appartamento.tariffa_oraria}/ora`;
  }
  return "Nessuna tariffa impostata";
}

function AppartamentoCard({
  appartamento,
  onModifica,
  onArchivia,
  onElimina,
}: {
  appartamento: Appartamento;
  onModifica: (a: Appartamento) => void;
  onArchivia: (a: Appartamento) => void;
  onElimina: (a: Appartamento) => void;
}) {
  return (
    <div className="glass-card flex flex-col gap-2 p-4">
      <Link
        href={`/appartamenti/${appartamento.id}`}
        className="flex flex-col gap-2 transition-opacity hover:opacity-80"
      >
        <div className="flex items-center gap-3">
          <span className="min-w-0 flex-1 truncate text-base font-medium text-ink">
            {appartamento.nome}
          </span>
        </div>

        {appartamento.indirizzo && (
          <p className="text-sm text-ink-soft">{appartamento.indirizzo}</p>
        )}

        <p className="text-sm text-ink-soft">{tariffaTesto(appartamento)}</p>

        {appartamento.note && (
          <p className="text-sm text-ink-soft">{appartamento.note}</p>
        )}
      </Link>

      <div className="mt-2 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onModifica(appartamento)}
          aria-label="Modifica"
          className="flex h-10 flex-1 items-center justify-center gap-1 rounded-lg border border-ink/15 bg-white/40 text-xs font-medium text-ink-soft transition-colors hover:text-ink"
        >
          <i className="bi bi-pencil text-sm" aria-hidden="true" />
          <span className="hidden sm:inline">Modifica</span>
        </button>
        <button
          type="button"
          onClick={() => onArchivia(appartamento)}
          aria-label="Archivia"
          className="flex h-10 flex-1 items-center justify-center gap-1 rounded-lg border border-ink/15 bg-white/40 text-xs font-medium text-ink-soft transition-colors hover:text-ink"
        >
          <i className="bi bi-archive text-sm" aria-hidden="true" />
          <span className="hidden sm:inline">Archivia</span>
        </button>
        <button
          type="button"
          onClick={() => onElimina(appartamento)}
          aria-label="Elimina"
          className="flex h-10 flex-1 items-center justify-center gap-1 rounded-lg border border-red-300 bg-red-50 text-xs font-medium text-red-600 transition-colors hover:bg-red-100"
        >
          <i className="bi bi-trash text-sm" aria-hidden="true" />
          <span className="hidden sm:inline">Elimina</span>
        </button>
      </div>
    </div>
  );
}

function AppartamentoArchiviatoCard({
  appartamento,
  onRipristina,
}: {
  appartamento: Appartamento;
  onRipristina: (a: Appartamento) => void;
}) {
  return (
    <div className="glass-card flex flex-col gap-2 p-4 opacity-60">
      <Link href={`/appartamenti/${appartamento.id}`} className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span
            className="h-4 w-4 shrink-0 rounded-full border border-ink/10"
            style={{ backgroundColor: appartamento.colore ?? "var(--accent)" }}
          />
          <span className="min-w-0 flex-1 truncate text-base font-medium text-ink-soft">
            {appartamento.nome}
          </span>
        </div>

        {appartamento.indirizzo && (
          <p className="text-sm text-ink-soft">{appartamento.indirizzo}</p>
        )}

        <p className="text-sm text-ink-soft">{tariffaTesto(appartamento)}</p>
      </Link>

      <button
        type="button"
        onClick={() => onRipristina(appartamento)}
        className="mt-2 h-11 rounded-xl border border-ink/15 bg-white/40 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
      >
        Ripristina
      </button>
    </div>
  );
}

function Gruppo({
  titolo,
  appartamenti,
  onModifica,
  onArchivia,
  onElimina,
}: {
  titolo: string;
  appartamenti: Appartamento[];
  onModifica: (a: Appartamento) => void;
  onArchivia: (a: Appartamento) => void;
  onElimina: (a: Appartamento) => void;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
        {titolo}
      </h2>
      {appartamenti.length === 0 ? (
        <p className="text-sm text-ink-soft">Nessun appartamento.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {appartamenti.map((a) => (
            <AppartamentoCard
              key={a.id}
              appartamento={a}
              onModifica={onModifica}
              onArchivia={onArchivia}
              onElimina={onElimina}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default function AppartamentiPage() {
  const [appartamenti, setAppartamenti] = useState<Appartamento[]>([]);
  const [caricamento, setCaricamento] = useState(true);
  const [erroreCaricamento, setErroreCaricamento] = useState<string | null>(null);
  const [formAperto, setFormAperto] = useState(false);
  const [inModifica, setInModifica] = useState<Appartamento | null>(null);
  const [mostraArchiviati, setMostraArchiviati] = useState(false);
  const formRef = useRef<FormModalHandle>(null);

  const carica = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("appartamenti")
      .select("*")
      .order("nome");

    if (error) {
      setErroreCaricamento("Errore nel caricamento degli appartamenti.");
    } else {
      setErroreCaricamento(null);
      setAppartamenti(data ?? []);
    }
    setCaricamento(false);
  }, []);

  useEffect(() => {
    carica();
  }, [carica]);

  function apriNuovo() {
    setInModifica(null);
    setFormAperto(true);
  }

  function apriModifica(appartamento: Appartamento) {
    setInModifica(appartamento);
    setFormAperto(true);
  }

  function chiudiForm() {
    setFormAperto(false);
    setInModifica(null);
  }

  async function handleSalvato() {
    chiudiForm();
    await carica();
  }

  async function handleArchivia(appartamento: Appartamento) {
    if (!window.confirm(`Archiviare "${appartamento.nome}"?`)) return;
    const supabase = createClient();
    await supabase
      .from("appartamenti")
      .update({ attivo: false })
      .eq("id", appartamento.id);
    await carica();
  }

  async function handleElimina(appartamento: Appartamento) {
    const conferma = window.confirm(
      `Eliminando questo appartamento sparirà anche tutto il suo storico: soggiorni, pulizie, ore e guadagni registrati. L'operazione non è reversibile. Vuoi continuare?`,
    );
    if (!conferma) return;
    const supabase = createClient();
    await supabase.from("appartamenti").delete().eq("id", appartamento.id);
    await carica();
  }

  async function handleRipristina(appartamento: Appartamento) {
    const supabase = createClient();
    await supabase
      .from("appartamenti")
      .update({ attivo: true })
      .eq("id", appartamento.id);
    await carica();
  }

  const attivi = appartamenti.filter((a) => a.attivo);
  const archiviati = appartamenti.filter((a) => !a.attivo);
  const inverno = attivi.filter((a) => a.inverno);
  const estate = attivi.filter((a) => a.estate);

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 pb-24">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-ink">Appartamenti</h1>
        {!formAperto && (
          <button
            type="button"
            onClick={apriNuovo}
            className="h-12 shrink-0 rounded-xl bg-accent-gold px-4 text-sm font-medium text-ink transition-colors hover:bg-accent-gold-hover"
          >
            + Nuovo appartamento
          </button>
        )}
      </div>

      {formAperto && (
        <Modal onOverlayClick={() => formRef.current?.richiediChiusura()}>
          <AppartamentoForm
            ref={formRef}
            appartamento={inModifica}
            onSalvato={handleSalvato}
            onAnnulla={chiudiForm}
          />
        </Modal>
      )}

      {caricamento ? (
        <p className="text-sm text-ink-soft">Caricamento...</p>
      ) : erroreCaricamento ? (
        <p className="text-sm text-red-600">{erroreCaricamento}</p>
      ) : (
        <>
          <Gruppo
            titolo="Inverno"
            appartamenti={inverno}
            onModifica={apriModifica}
            onArchivia={handleArchivia}
            onElimina={handleElimina}
          />
          <Gruppo
            titolo="Estate"
            appartamenti={estate}
            onModifica={apriModifica}
            onArchivia={handleArchivia}
            onElimina={handleElimina}
          />

          <button
            type="button"
            onClick={() => setMostraArchiviati((v) => !v)}
            className="h-12 rounded-xl border border-ink/15 bg-white/40 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
          >
            {mostraArchiviati ? "Nascondi archiviati" : "Mostra archiviati"}
          </button>

          {mostraArchiviati && (
            <section className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
                Archiviati
              </h2>
              {archiviati.length === 0 ? (
                <p className="text-sm text-ink-soft">
                  Nessun appartamento archiviato.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {archiviati.map((a) => (
                    <AppartamentoArchiviatoCard
                      key={a.id}
                      appartamento={a}
                      onRipristina={handleRipristina}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
