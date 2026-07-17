"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/database.types";
import PuliziaForm from "@/components/PuliziaForm";
import PuliziaRow from "@/components/PuliziaRow";

type Appartamento = Tables<"appartamenti">;
type Soggiorno = Tables<"soggiorni">;
type Pulizia = Tables<"pulizie">;

const GIORNI_SETTIMANA = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

function dataIso(data: Date) {
  const anno = data.getFullYear();
  const mese = String(data.getMonth() + 1).padStart(2, "0");
  const giorno = String(data.getDate()).padStart(2, "0");
  return `${anno}-${mese}-${giorno}`;
}

function isoAData(iso: string) {
  const [anno, mese, giorno] = iso.split("-").map(Number);
  return new Date(anno, mese - 1, giorno);
}

function primaMaiuscola(testo: string) {
  return testo.charAt(0).toUpperCase() + testo.slice(1);
}

// Griglia mensile con settimana che inizia di lunedì: include i giorni di
// contorno del mese precedente/successivo necessari a completare le settimane.
function inizioSettimana(data: Date) {
  const giorno = data.getDay();
  const offset = (giorno + 6) % 7;
  return new Date(data.getFullYear(), data.getMonth(), data.getDate() - offset);
}

function fineSettimana(data: Date) {
  const giorno = data.getDay();
  const offset = (7 - giorno) % 7;
  return new Date(data.getFullYear(), data.getMonth(), data.getDate() + offset);
}

function costruisciGriglia(cursore: Date) {
  const primoGiorno = new Date(cursore.getFullYear(), cursore.getMonth(), 1);
  const ultimoGiorno = new Date(cursore.getFullYear(), cursore.getMonth() + 1, 0);
  const inizio = inizioSettimana(primoGiorno);
  const fine = fineSettimana(ultimoGiorno);

  const giorni: Date[] = [];
  const cursoreGiorno = new Date(inizio);
  while (cursoreGiorno <= fine) {
    giorni.push(new Date(cursoreGiorno));
    cursoreGiorno.setDate(cursoreGiorno.getDate() + 1);
  }
  return giorni;
}

export default function CalendarioPage() {
  const [cursore, setCursore] = useState(() => {
    const oggi = new Date();
    return new Date(oggi.getFullYear(), oggi.getMonth(), 1);
  });
  const [appartamenti, setAppartamenti] = useState<Appartamento[]>([]);
  const [soggiorni, setSoggiorni] = useState<Soggiorno[]>([]);
  const [pulizie, setPulizie] = useState<Pulizia[]>([]);
  const [errore, setErrore] = useState<string | null>(null);

  const griglia = useMemo(() => costruisciGriglia(cursore), [cursore]);
  const oggiIso = useMemo(() => dataIso(new Date()), []);

  // All'apertura (e ad ogni cambio mese) seleziona oggi se è nel mese
  // visualizzato, altrimenti non seleziona nessun giorno. Si aggiorna lo
  // stato durante il render (non in un effect) seguendo il pattern di React
  // per "adjusting state when a prop changes".
  const stessoMeseDiOggi = (() => {
    const oggi = isoAData(oggiIso);
    return oggi.getFullYear() === cursore.getFullYear() && oggi.getMonth() === cursore.getMonth();
  })();
  const [dataSelezionata, setDataSelezionata] = useState<string | null>(
    stessoMeseDiOggi ? oggiIso : null,
  );
  const [cursorePrecedente, setCursorePrecedente] = useState(cursore);
  if (cursorePrecedente.getTime() !== cursore.getTime()) {
    setCursorePrecedente(cursore);
    setDataSelezionata(stessoMeseDiOggi ? oggiIso : null);
  }

  useEffect(() => {
    let attivo = true;

    async function carica() {
      const supabase = createClient();
      const inizioIso = dataIso(griglia[0]);
      const fineIso = dataIso(griglia[griglia.length - 1]);

      const [
        { data: pul, error: erroreP },
        { data: app, error: erroreApp },
        { data: sog, error: erroreSog },
      ] = await Promise.all([
        supabase
          .from("pulizie")
          .select("*")
          .gte("data", inizioIso)
          .lte("data", fineIso)
          .order("created_at"),
        supabase.from("appartamenti").select("*").order("nome"),
        supabase.from("soggiorni").select("*"),
      ]);

      if (!attivo) return;

      if (erroreP || erroreApp || erroreSog) {
        setErrore("Errore nel caricamento del calendario.");
      } else {
        setErrore(null);
        setPulizie(pul ?? []);
        setAppartamenti(app ?? []);
        setSoggiorni(sog ?? []);
      }
    }

    carica();
    return () => {
      attivo = false;
    };
  }, [griglia]);

  const [formPuliziaAperto, setFormPuliziaAperto] = useState(false);
  const [formPuliziaOrigine, setFormPuliziaOrigine] = useState<"top" | "pannello">("top");
  const [dataPuliziaDefault, setDataPuliziaDefault] = useState("");

  // Chiude il form di nuova pulizia quando cambia il giorno selezionato (tocco
  // su un altro giorno o cambio mese), per non lasciare aperto un form legato
  // a una data non più visibile. Stesso pattern di cursorePrecedente sopra.
  const [dataSelezionataPrecedente, setDataSelezionataPrecedente] = useState(dataSelezionata);
  if (dataSelezionataPrecedente !== dataSelezionata) {
    setDataSelezionataPrecedente(dataSelezionata);
    setFormPuliziaAperto(false);
  }

  function apriNuovaPuliziaDaTop() {
    setDataPuliziaDefault("");
    setFormPuliziaOrigine("top");
    setFormPuliziaAperto(true);
  }

  function apriNuovaPuliziaDaPannello() {
    if (!dataSelezionata) return;
    setDataPuliziaDefault(dataSelezionata);
    setFormPuliziaOrigine("pannello");
    setFormPuliziaAperto(true);
  }

  function chiudiFormPulizia() {
    setFormPuliziaAperto(false);
  }

  function handlePuliziaSalvata(nuovaPulizia: Pulizia) {
    setPulizie((prev) => [...prev, nuovaPulizia]);
    chiudiFormPulizia();
  }

  function handlePuliziaAggiornata(pulizia: Pulizia) {
    setPulizie((prev) => prev.map((p) => (p.id === pulizia.id ? pulizia : p)));
  }

  const appartamentiPerId = useMemo(
    () => new Map(appartamenti.map((a) => [a.id, a])),
    [appartamenti],
  );
  const soggiorniPerId = useMemo(() => new Map(soggiorni.map((s) => [s.id, s])), [soggiorni]);
  const pulizePerData = useMemo(() => {
    const mappa = new Map<string, Pulizia[]>();
    for (const p of pulizie) {
      const lista = mappa.get(p.data) ?? [];
      lista.push(p);
      mappa.set(p.data, lista);
    }
    return mappa;
  }, [pulizie]);

  const appartamentiAttivi = appartamenti.filter((a) => a.attivo);

  const titoloMese = primaMaiuscola(
    new Intl.DateTimeFormat("it-IT", { month: "long", year: "numeric" }).format(cursore),
  );

  const pulizieGiorno = dataSelezionata ? (pulizePerData.get(dataSelezionata) ?? []) : [];

  const titoloGiorno = dataSelezionata
    ? primaMaiuscola(
        new Intl.DateTimeFormat("it-IT", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(isoAData(dataSelezionata)),
      )
    : null;

  function mesePrecedente() {
    setCursore((c) => new Date(c.getFullYear(), c.getMonth() - 1, 1));
  }

  function meseSuccessivo() {
    setCursore((c) => new Date(c.getFullYear(), c.getMonth() + 1, 1));
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 pb-24">
      <div className="flex items-center justify-end gap-3">
        {!(formPuliziaAperto && formPuliziaOrigine === "top") && (
          <button
            type="button"
            onClick={apriNuovaPuliziaDaTop}
            className="h-12 shrink-0 rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            + Nuova pulizia
          </button>
        )}
      </div>

      {formPuliziaAperto && formPuliziaOrigine === "top" && (
        <PuliziaForm
          appartamenti={appartamentiAttivi}
          dataDefault={dataPuliziaDefault}
          appartamentoIdDefault={appartamentiAttivi[0]?.id ?? ""}
          onSalvato={handlePuliziaSalvata}
          onAnnulla={chiudiFormPulizia}
        />
      )}

      <div className="glass-card flex flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={mesePrecedente}
            aria-label="Mese precedente"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/40 text-lg font-semibold text-ink transition-colors hover:bg-white/60"
          >
            ‹
          </button>
          <h1 className="text-lg font-semibold text-ink">{titoloMese}</h1>
          <button
            type="button"
            onClick={meseSuccessivo}
            aria-label="Mese successivo"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/40 text-lg font-semibold text-ink transition-colors hover:bg-white/60"
          >
            ›
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase tracking-wide text-ink-soft">
          {GIORNI_SETTIMANA.map((g) => (
            <span key={g}>{g}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {griglia.map((giorno) => {
            const iso = dataIso(giorno);
            const inMese = giorno.getMonth() === cursore.getMonth();
            const pulizieDelGiorno = pulizePerData.get(iso) ?? [];

            const colori: string[] = [];
            const vistiId = new Set<string>();
            for (const p of pulizieDelGiorno) {
              if (vistiId.has(p.appartamento_id)) continue;
              vistiId.add(p.appartamento_id);
              colori.push(appartamentiPerId.get(p.appartamento_id)?.colore ?? "var(--accent)");
            }

            const eOggi = iso === oggiIso;
            const eSelezionato = iso === dataSelezionata;

            return (
              <button
                key={iso}
                type="button"
                onClick={() => setDataSelezionata(iso)}
                aria-current={eOggi ? "date" : undefined}
                className={[
                  "relative flex aspect-square flex-col items-center justify-center gap-1 rounded-xl text-sm font-medium transition-colors",
                  eSelezionato ? "bg-accent/20" : "bg-white/30 hover:bg-white/50",
                  eOggi ? "border-2 border-accent" : "border border-transparent",
                  inMese ? "text-ink" : "text-ink-soft/40",
                ].join(" ")}
              >
                <span>{giorno.getDate()}</span>
                <span className="flex h-1.5 items-center gap-0.5">
                  {colori.slice(0, 4).map((colore, i) => (
                    <span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: colore }}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {errore && <p className="text-sm text-red-600">{errore}</p>}

      {appartamentiAttivi.length > 0 && (
        <div className="glass-card flex flex-col gap-2 p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">Legenda</h2>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {appartamentiAttivi.map((a) => (
              <div key={a.id} className="flex items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full border border-ink/10"
                  style={{ backgroundColor: a.colore ?? "var(--accent)" }}
                />
                <span className="text-sm text-ink-soft">{a.nome}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="glass-card flex flex-col gap-3 p-4">
        {dataSelezionata ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-ink">{titoloGiorno}</h2>
              {!(formPuliziaAperto && formPuliziaOrigine === "pannello") && (
                <button
                  type="button"
                  onClick={apriNuovaPuliziaDaPannello}
                  className="h-10 shrink-0 rounded-xl border border-ink/15 bg-white/40 px-3 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
                >
                  + Aggiungi pulizia
                </button>
              )}
            </div>

            {formPuliziaAperto && formPuliziaOrigine === "pannello" && (
              <PuliziaForm
                appartamenti={appartamentiAttivi}
                dataDefault={dataPuliziaDefault}
                appartamentoIdDefault={appartamentiAttivi[0]?.id ?? ""}
                onSalvato={handlePuliziaSalvata}
                onAnnulla={chiudiFormPulizia}
              />
            )}

            {pulizieGiorno.length === 0 ? (
              <p className="text-sm text-ink-soft">Nessuna pulizia · A casa</p>
            ) : (
              <div className="flex flex-col gap-3">
                {pulizieGiorno.map((p) => (
                  <PuliziaRow
                    key={p.id}
                    pulizia={p}
                    appartamento={appartamentiPerId.get(p.appartamento_id)}
                    soggiorno={p.soggiorno_id ? soggiorniPerId.get(p.soggiorno_id) : undefined}
                    onAggiornata={handlePuliziaAggiornata}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-ink-soft">Tocca un giorno per vedere le pulizie.</p>
        )}
      </div>
    </div>
  );
}
