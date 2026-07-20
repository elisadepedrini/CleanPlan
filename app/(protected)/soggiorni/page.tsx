"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/database.types";
import SoggiornoForm, { type FormModalHandle } from "@/components/SoggiornoForm";
import Modal from "@/components/Modal";

type Appartamento = Tables<"appartamenti">;
type Soggiorno = Tables<"soggiorni">;

function formatDataIt(data: string) {
  const [anno, mese, giorno] = data.split("-");
  return `${giorno}/${mese}/${anno}`;
}

function oggiIso() {
  const oggi = new Date();
  const anno = oggi.getFullYear();
  const mese = String(oggi.getMonth() + 1).padStart(2, "0");
  const giorno = String(oggi.getDate()).padStart(2, "0");
  return `${anno}-${mese}-${giorno}`;
}

function SoggiornoRiga({
  soggiorno,
  appartamento,
}: {
  soggiorno: Soggiorno;
  appartamento: Appartamento | undefined;
}) {
  return (
    <Link
      href={`/appartamenti/${soggiorno.appartamento_id}`}
      className="glass-card flex flex-col gap-2 p-4 transition-opacity hover:opacity-80"
    >
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-ink-soft">
          {appartamento?.nome ?? "Appartamento eliminato"}
        </span>
      </div>

      <span className="text-base font-medium text-ink">
        {soggiorno.check_in
          ? `${formatDataIt(soggiorno.check_in)} → ${formatDataIt(soggiorno.check_out)}`
          : `Check-in non indicato → ${formatDataIt(soggiorno.check_out)}`}
      </span>

      <p className="text-sm text-ink-soft">
        {soggiorno.ospiti != null ? `${soggiorno.ospiti} ospiti` : "Numero ospiti non impostato"}
      </p>

      {soggiorno.note && <p className="text-sm text-ink-soft">{soggiorno.note}</p>}
    </Link>
  );
}

export default function SoggiorniPage() {
  const [soggiorni, setSoggiorni] = useState<Soggiorno[]>([]);
  const [appartamenti, setAppartamenti] = useState<Appartamento[]>([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);
  const [formAperto, setFormAperto] = useState(false);
  const formRef = useRef<FormModalHandle>(null);

  const carica = useCallback(async () => {
    const supabase = createClient();

    const [{ data: sog, error: erroreSog }, { data: app, error: erroreApp }] =
      await Promise.all([
        supabase.from("soggiorni").select("*").order("check_in"),
        supabase.from("appartamenti").select("*").order("nome"),
      ]);

    if (erroreSog || erroreApp) {
      setErrore("Errore nel caricamento dei soggiorni.");
    } else {
      setErrore(null);
      setSoggiorni(sog ?? []);
      setAppartamenti(app ?? []);
    }
    setCaricamento(false);
  }, []);

  useEffect(() => {
    carica();
  }, [carica]);

  async function handleSalvato() {
    setFormAperto(false);
    await carica();
  }

  const appartamentiPerId = new Map(appartamenti.map((a) => [a.id, a]));
  const appartamentiAttivi = appartamenti.filter((a) => a.attivo);

  const oggi = oggiIso();
  const prossimi = [...soggiorni]
    .filter((s) => s.check_out >= oggi)
    .sort((a, b) => (a.check_in ?? a.check_out).localeCompare(b.check_in ?? b.check_out));
  const passati = [...soggiorni]
    .filter((s) => s.check_out < oggi)
    .sort((a, b) => (b.check_in ?? b.check_out).localeCompare(a.check_in ?? a.check_out));

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 pb-24">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-ink">Soggiorni</h1>
        {!formAperto && (
          <button
            type="button"
            onClick={() => setFormAperto(true)}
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
            soggiorno={null}
            appartamenti={appartamentiAttivi}
            appartamentoIdDefault={appartamentiAttivi[0]?.id ?? ""}
            onSalvato={handleSalvato}
            onAnnulla={() => setFormAperto(false)}
          />
        </Modal>
      )}

      {caricamento ? (
        <p className="text-sm text-ink-soft">Caricamento...</p>
      ) : errore ? (
        <p className="text-sm text-red-600">{errore}</p>
      ) : (
        <>
          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
              Prossimi
            </h2>
            {prossimi.length === 0 ? (
              <p className="text-sm text-ink-soft">Nessun soggiorno in programma.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {prossimi.map((s) => (
                  <SoggiornoRiga
                    key={s.id}
                    soggiorno={s}
                    appartamento={appartamentiPerId.get(s.appartamento_id)}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
              Passati
            </h2>
            {passati.length === 0 ? (
              <p className="text-sm text-ink-soft">Nessun soggiorno passato.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {passati.map((s) => (
                  <SoggiornoRiga
                    key={s.id}
                    soggiorno={s}
                    appartamento={appartamentiPerId.get(s.appartamento_id)}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
