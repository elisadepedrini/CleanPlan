"use client";

import { use, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/database.types";
import SoggiornoForm, { type FormModalHandle } from "@/components/SoggiornoForm";
import Modal from "@/components/Modal";

type Appartamento = Tables<"appartamenti">;
type Soggiorno = Tables<"soggiorni">;

function tariffaTesto(appartamento: Appartamento) {
  if (appartamento.prezzo_a_pulizia != null) {
    return `CHF ${appartamento.prezzo_a_pulizia} a pulizia`;
  }
  if (appartamento.tariffa_oraria != null) {
    return `CHF ${appartamento.tariffa_oraria}/ora`;
  }
  return "Nessuna tariffa impostata";
}

function stagioniTesto(appartamento: Appartamento) {
  const stagioni = [
    appartamento.inverno ? "Inverno" : null,
    appartamento.estate ? "Estate" : null,
  ].filter(Boolean);
  return stagioni.length > 0 ? stagioni.join(" · ") : "Nessuna stagione impostata";
}

function formatDataIt(data: string) {
  const [anno, mese, giorno] = data.split("-");
  return `${giorno}/${mese}/${anno}`;
}

function SoggiornoRow({
  soggiorno,
  onModifica,
  onElimina,
}: {
  soggiorno: Soggiorno;
  onModifica: (s: Soggiorno) => void;
  onElimina: (s: Soggiorno) => void;
}) {
  return (
    <div className="glass-card flex flex-col gap-2 p-4">
      <span className="text-base font-medium text-ink">
        {soggiorno.check_in
          ? `${formatDataIt(soggiorno.check_in)} → ${formatDataIt(soggiorno.check_out)}`
          : `Check-in non indicato → ${formatDataIt(soggiorno.check_out)}`}
      </span>

      <p className="text-sm text-ink-soft">
        {soggiorno.ospiti != null ? `${soggiorno.ospiti} ospiti` : "Numero ospiti non impostato"}
      </p>

      {soggiorno.note && <p className="text-sm text-ink-soft">{soggiorno.note}</p>}

      <div className="mt-2 flex gap-3">
        <button
          type="button"
          onClick={() => onModifica(soggiorno)}
          className="h-11 flex-1 rounded-xl border border-ink/15 bg-white/40 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
        >
          Modifica
        </button>
        <button
          type="button"
          onClick={() => onElimina(soggiorno)}
          className="h-11 flex-1 rounded-xl border border-red-300 bg-red-50 text-sm font-medium text-red-600 transition-colors hover:bg-red-100"
        >
          Elimina
        </button>
      </div>
    </div>
  );
}

export default function AppartamentoDettaglioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [appartamento, setAppartamento] = useState<Appartamento | null>(null);
  const [soggiorni, setSoggiorni] = useState<Soggiorno[]>([]);
  const [appartamentiAttivi, setAppartamentiAttivi] = useState<Appartamento[]>([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);
  const [formAperto, setFormAperto] = useState(false);
  const [inModifica, setInModifica] = useState<Soggiorno | null>(null);
  const formRef = useRef<FormModalHandle>(null);

  const carica = useCallback(async () => {
    const supabase = createClient();

    const [
      { data: app, error: erroreApp },
      { data: sog, error: erroreSog },
      { data: attivi },
    ] = await Promise.all([
      supabase.from("appartamenti").select("*").eq("id", id).single(),
      supabase.from("soggiorni").select("*").eq("appartamento_id", id).order("check_in"),
      supabase.from("appartamenti").select("*").eq("attivo", true).order("nome"),
    ]);

    if (erroreApp || !app || erroreSog) {
      setErrore("Appartamento non trovato.");
    } else {
      setErrore(null);
      setAppartamento(app);
      setSoggiorni(sog ?? []);
      setAppartamentiAttivi(attivi ?? []);
    }
    setCaricamento(false);
  }, [id]);

  useEffect(() => {
    carica();
  }, [carica]);

  function apriNuovo() {
    setInModifica(null);
    setFormAperto(true);
  }

  function apriModifica(soggiorno: Soggiorno) {
    setInModifica(soggiorno);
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

  async function handleElimina(soggiorno: Soggiorno) {
    const conferma = window.confirm(
      "Eliminare questo soggiorno? Verrà eliminata anche la pulizia di check-out collegata. L'operazione non è reversibile.",
    );
    if (!conferma) return;
    const supabase = createClient();
    await supabase.from("soggiorni").delete().eq("id", soggiorno.id);
    await carica();
  }

  // Il dropdown mostra gli appartamenti attivi; se questo appartamento è
  // archiviato lo includiamo comunque, altrimenti non ci sarebbe un default valido.
  const opzioniAppartamenti =
    appartamento && !appartamentiAttivi.some((a) => a.id === appartamento.id)
      ? [...appartamentiAttivi, appartamento].sort((a, b) => a.nome.localeCompare(b.nome))
      : appartamentiAttivi;

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 pb-24">
      <Link href="/appartamenti" className="text-sm font-medium text-ink-soft hover:text-ink">
        ← Appartamenti
      </Link>

      {caricamento ? (
        <p className="text-sm text-ink-soft">Caricamento...</p>
      ) : errore || !appartamento ? (
        <p className="text-sm text-red-600">{errore ?? "Appartamento non trovato."}</p>
      ) : (
        <>
          <div className="glass-card flex flex-col gap-2 p-4">
            <div className="flex items-center gap-3">
              <span
                className="h-4 w-4 shrink-0 rounded-full border border-ink/10"
                style={{ backgroundColor: appartamento.colore ?? "var(--accent)" }}
              />
              <h1 className="flex-1 text-xl font-semibold text-ink">{appartamento.nome}</h1>
            </div>

            {appartamento.indirizzo && (
              <p className="text-sm text-ink-soft">{appartamento.indirizzo}</p>
            )}

            <p className="text-sm text-ink-soft">{stagioniTesto(appartamento)}</p>
            <p className="text-sm text-ink-soft">{tariffaTesto(appartamento)}</p>

            {appartamento.note && (
              <p className="text-sm text-ink-soft">{appartamento.note}</p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-ink">Soggiorni</h2>
            {!formAperto && (
              <button
                type="button"
                onClick={apriNuovo}
                className="h-12 shrink-0 rounded-xl bg-accent-gold px-4 text-sm font-medium text-ink transition-colors hover:bg-accent-gold-hover"
              >
                + Nuovo soggiorno
              </button>
            )}
          </div>

          {formAperto && (
            <Modal onOverlayClick={() => formRef.current?.richiediChiusura()}>
              <SoggiornoForm
                ref={formRef}
                soggiorno={inModifica}
                appartamenti={opzioniAppartamenti}
                appartamentoIdDefault={id}
                onSalvato={handleSalvato}
                onAnnulla={chiudiForm}
              />
            </Modal>
          )}

          {soggiorni.length === 0 ? (
            <p className="text-sm text-ink-soft">Nessun soggiorno registrato.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {soggiorni.map((s) => (
                <SoggiornoRow
                  key={s.id}
                  soggiorno={s}
                  onModifica={apriModifica}
                  onElimina={handleElimina}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
