# CleanPlan

Web app mobile-first che aiuta una donna delle pulizie di case vacanza nella zona dell'Engadina / St. Moritz a organizzare il lavoro, sostituendo il calendario di carta.

> App per una sola utente, costruita per una persona reale. L'obiettivo è l'inserimento rapido dei dati (aggiungere un soggiorno richiede meno di 15 secondi) e un calendario che si riempie da solo.

## Cosa fa

- **Appartamenti** — gestiti in due stagioni (Inverno / Estate), con prezzo per appartamento (forfait o a ore). Si archiviano invece di eliminarli, per conservare lo storico.
- **Soggiorni** — inserendo un soggiorno (check-in, check-out, ospiti), l'app crea **in automatico** la pulizia di check-out nel giorno giusto.
- **Calendario mensile** — la home page, costruita dalla tabella delle pulizie: ogni giorno di lavoro mostra gli appartamenti da pulire; il giorno corrente è evidenziato.
- **Pulizie manuali** — pulizie intermedie/extra aggiunte a mano, con ore e spunta "fatto".
- **Statistiche** — ore al mese, pulizie al mese e stima dell'entrata mensile (CHF), con selettore dell'anno.

## Stack tecnologico

- **Next.js** (App Router) + **TypeScript**
- **Supabase** — database PostgreSQL + autenticazione email/password, con Row Level Security
- **Tailwind CSS** — mobile-first, interfaccia glassmorphism
- **Recharts** — grafici
- **Bootstrap Icons**, **Roboto** (via `next/font`)

## Note di architettura

- I giorni di lavoro non si inseriscono mai a mano: derivano dai soggiorni degli ospiti. Il calendario legge un'unica tabella `pulizie`, così le pulizie di check-out automatiche e quelle manuali vengono mostrate allo stesso modo.
- Tutto l'accesso ai dati è protetto dalla Row Level Security di Supabase: solo l'utente autenticato può leggere o scrivere.

## Avvio in locale

```bash
npm install
npm run dev
```

Crea un file `.env.local` con i valori del tuo progetto Supabase:

```
NEXT_PUBLIC_SUPABASE_URL=url-del-tuo-progetto
NEXT_PUBLIC_SUPABASE_ANON_KEY=la-tua-anon-key
```

Lo schema del database è in `pulizie.sql` (da eseguire nell'SQL editor di Supabase).

## Stato

Costruita a fasi, completa nelle funzionalità. Lingua dell'interfaccia: italiano.