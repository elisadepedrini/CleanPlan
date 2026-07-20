"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/database.types";

type Appartamento = Tables<"appartamenti">;
type Pulizia = Tables<"pulizie">;

type DatoMese = { mese: string; svolto: number; previsione: number };

const MESI = ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"];

function creaMesiVuoti(): DatoMese[] {
  return MESI.map((mese) => ({ mese, svolto: 0, previsione: 0 }));
}

// Forfait (prezzo_a_pulizia) se impostato, altrimenti a ore. Se manca sia il
// prezzo che le ore (o la tariffa oraria), la pulizia conta 0 nella stima.
function calcolaImporto(pulizia: Pulizia, appartamento: Appartamento | undefined) {
  if (!appartamento) return 0;
  if (appartamento.prezzo_a_pulizia != null) return appartamento.prezzo_a_pulizia;
  if (pulizia.ore != null && appartamento.tariffa_oraria != null) {
    return pulizia.ore * appartamento.tariffa_oraria;
  }
  return 0;
}

function formattaNumero(valore: number) {
  const arrotondato = Math.round(valore * 100) / 100;
  return arrotondato % 1 === 0 ? String(arrotondato) : arrotondato.toFixed(2);
}

function GraficoBarre({
  titolo,
  dati,
  formattaValore,
  caricamento,
}: {
  titolo: string;
  dati: DatoMese[];
  formattaValore: (valore: number) => string;
  caricamento: boolean;
}) {
  return (
    <div className="glass-card flex flex-col gap-3 p-4">
      <h2 className="text-base font-semibold text-ink">{titolo}</h2>
      {caricamento ? (
        <p className="text-sm text-ink-soft">Caricamento...</p>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dati} margin={{ top: 4, right: 8, left: -16, bottom: 0 }} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(61, 46, 90, 0.12)" vertical={false} />
              <XAxis
                dataKey="mese"
                tick={{ fontSize: 11, fill: "var(--ink-soft)" }}
                axisLine={{ stroke: "rgba(61, 46, 90, 0.15)" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--ink-soft)" }}
                axisLine={false}
                tickLine={false}
                width={38}
                tickFormatter={formattaNumero}
                allowDecimals={false}
              />
              <Tooltip
                formatter={(valore, nome) => [formattaValore(Number(valore) || 0), nome ?? ""]}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid rgba(255,255,255,0.65)",
                  background: "rgba(255,255,255,0.92)",
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="svolto" name="Svolto" fill="var(--accent)" radius={[4, 4, 0, 0]} />
              <Bar
                dataKey="previsione"
                name="Previsione"
                fill="var(--accent-gold)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default function StatistichePage() {
  const [anno, setAnno] = useState(() => new Date().getFullYear());
  const [appartamenti, setAppartamenti] = useState<Appartamento[]>([]);
  const [pulizie, setPulizie] = useState<Pulizia[]>([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);

  useEffect(() => {
    let attivo = true;

    async function carica() {
      setCaricamento(true);
      const supabase = createClient();
      const inizioAnno = `${anno}-01-01`;
      const fineAnno = `${anno}-12-31`;

      const [{ data: pul, error: erroreP }, { data: app, error: erroreApp }] = await Promise.all([
        supabase.from("pulizie").select("*").gte("data", inizioAnno).lte("data", fineAnno),
        supabase.from("appartamenti").select("*"),
      ]);

      if (!attivo) return;

      if (erroreP || erroreApp) {
        setErrore("Errore nel caricamento delle statistiche.");
      } else {
        setErrore(null);
        setPulizie(pul ?? []);
        setAppartamenti(app ?? []);
      }
      setCaricamento(false);
    }

    carica();
    return () => {
      attivo = false;
    };
  }, [anno]);

  const appartamentiPerId = useMemo(
    () => new Map(appartamenti.map((a) => [a.id, a])),
    [appartamenti],
  );

  const { datiOre, datiNumero, datiStima } = useMemo(() => {
    const ore = creaMesiVuoti();
    const numero = creaMesiVuoti();
    const stima = creaMesiVuoti();

    for (const p of pulizie) {
      const meseIndex = Number(p.data.slice(5, 7)) - 1;
      if (meseIndex < 0 || meseIndex > 11) continue;

      const appartamento = appartamentiPerId.get(p.appartamento_id);
      const oreValore = p.ore ?? 0;
      const importo = calcolaImporto(p, appartamento);

      ore[meseIndex].previsione += oreValore;
      numero[meseIndex].previsione += 1;
      stima[meseIndex].previsione += importo;

      if (p.fatto) {
        ore[meseIndex].svolto += oreValore;
        numero[meseIndex].svolto += 1;
        stima[meseIndex].svolto += importo;
      }
    }

    return { datiOre: ore, datiNumero: numero, datiStima: stima };
  }, [pulizie, appartamentiPerId]);

  function annoPrecedente() {
    setAnno((a) => a - 1);
  }

  function annoSuccessivo() {
    setAnno((a) => a + 1);
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 pb-24">
      <div className="glass-card flex items-center justify-between gap-2 p-4">
        <button
          type="button"
          onClick={annoPrecedente}
          aria-label="Anno precedente"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/40 text-lg font-semibold text-ink transition-colors hover:bg-white/60"
        >
          ‹
        </button>
        <h1 className="text-lg font-semibold text-ink">{anno}</h1>
        <button
          type="button"
          onClick={annoSuccessivo}
          aria-label="Anno successivo"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/40 text-lg font-semibold text-ink transition-colors hover:bg-white/60"
        >
          ›
        </button>
      </div>

      {errore && <p className="text-sm text-red-600">{errore}</p>}

      <GraficoBarre
        titolo="Numero di pulizie per mese"
        dati={datiNumero}
        formattaValore={(v) => formattaNumero(v)}
        caricamento={caricamento}
      />

      <GraficoBarre
        titolo="Stima stipendio per mese"
        dati={datiStima}
        formattaValore={(v) => `CHF ${formattaNumero(v)}`}
        caricamento={caricamento}
      />

       <GraficoBarre
        titolo="Ore per mese"
        dati={datiOre}
        formattaValore={(v) => `${formattaNumero(v)} h`}
        caricamento={caricamento}
      />
      
    </div>
  );
}
