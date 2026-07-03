# Project: Cleaning Manager (Gestionale Pulizie)

App per una sola utente: mia madre, che pulisce appartamenti vacanza
nella zona Engadina / St. Moritz. Sostituisce il suo calendario di carta.

## Cosa fa lei
- Pulisce un appartamento il giorno del CHECK-OUT degli ospiti (ricambio).
- A volte fa anche pulizie INTERMEDIE mentre gli ospiti sono ancora dentro.
- Alcuni appartamenti sono di un'agenzia, altri sono suoi clienti privati.
- Gli appartamenti si usano in INVERNO, in ESTATE, o entrambi (etichette indipendenti).

## Idea centrale
I giorni di lavoro NON si scrivono a mano. Quando lei inserisce un SOGGIORNO
(check-in, check-out, numero ospiti), l'app crea in automatico la pulizia di
CHECK-OUT sulla data di check-out. Il calendario mensile si costruisce dalla
tabella `pulizie`, quindi pulizie di checkout e intermedie appaiono uguali su di esso.

## Stack e convenzioni
- Next.js App Router + TypeScript.
- Supabase per database + auth (login email/password, un solo utente).
- Tailwind CSS. Mobile-first: tap target grandi, poca digitazione.
- Lingua UI: italiano.
- Tieni tutto semplice. Nessuna feature che non sia nella fase corrente.

## Modello dati (gia' creato in Supabase, vedi pulizie.sql)
- appartamenti: nome, inverno(bool), estate(bool), indirizzo, colore,
  tariffa_oraria, prezzo_a_pulizia, note, attivo.
- soggiorni: appartamento_id, check_in, check_out, ospiti, note,
  fonte('manuale'/'ical'), id_esterno.
- pulizie: appartamento_id, soggiorno_id, data, tipo('checkout'/'intermedia'/'extra'),
  ore, fatto, note.

## Regola di business da rispettare nel codice
- Alla CREAZIONE di un soggiorno: crea anche una riga in `pulizie`
  (tipo='checkout', data = check_out, soggiorno_id = il nuovo soggiorno).
- Alla MODIFICA del check_out di un soggiorno: sposta la `data` della pulizia di checkout collegata.
- Alla CANCELLAZIONE di un soggiorno: il cascade del DB elimina gia' le sue pulizie.

## Regola stima stipendio (serve piu' avanti, nella fase grafici)
Per ogni pulizia del mese:
  importo = appartamento.prezzo_a_pulizia  (se impostato)  -> agenzia / forfait
            altrimenti  ore * appartamento.tariffa_oraria  -> clienti propri / a ora
Somma per mese. Chiamalo sempre "stima".
