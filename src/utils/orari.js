// Orari reali Pizza Pazza. Indice = getDay() (0=domenica ... 6=sabato).
// apertura/chiusura in minuti dalla mezzanotte; chiusura > 1440 = dopo mezzanotte.
export const ORARI = [
  { apertura: 16 * 60, chiusura: 24 * 60 }, // Domenica 16:00-00:00
  { apertura: 16 * 60, chiusura: 24 * 60 }, // Lunedì
  null, // Martedì chiuso
  { apertura: 16 * 60, chiusura: 24 * 60 }, // Mercoledì
  { apertura: 16 * 60, chiusura: 24 * 60 }, // Giovedì
  { apertura: 16 * 60, chiusura: 24 * 60 }, // Venerdì
  { apertura: 15 * 60 + 30, chiusura: 25 * 60 }, // Sabato 15:30-01:00
];

const NOMI_GIORNI = [
  "domenica",
  "lunedì",
  "martedì",
  "mercoledì",
  "giovedì",
  "venerdì",
  "sabato",
];

const formatta = (minuti) => {
  const m = ((minuti % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/**
 * Stato apertura all'istante `ora` (default: adesso).
 * Ritorna { aperto: boolean, testo: string } es.
 * "Aperto ora · chiude alle 00:00" / "Chiuso · apre alle 16:00".
 */
export function statoApertura(ora = new Date()) {
  const minuti = ora.getHours() * 60 + ora.getMinutes();
  const giorno = ora.getDay();

  // Dopo mezzanotte: siamo ancora nel turno del giorno prima
  // (in pratica solo la domenica 00:00-01:00, dal sabato).
  const ieri = ORARI[(giorno + 6) % 7];
  if (ieri && ieri.chiusura > 1440 && minuti < ieri.chiusura - 1440) {
    return {
      aperto: true,
      testo: `Aperto ora · chiude alle ${formatta(ieri.chiusura)}`,
    };
  }

  const oggi = ORARI[giorno];
  if (oggi && minuti >= oggi.apertura && minuti < oggi.chiusura) {
    return {
      aperto: true,
      testo: `Aperto ora · chiude alle ${formatta(oggi.chiusura)}`,
    };
  }

  // Chiuso: prossima apertura (oggi se deve ancora aprire, altrimenti i giorni dopo)
  if (oggi && minuti < oggi.apertura) {
    return { aperto: false, testo: `Chiuso · apre alle ${formatta(oggi.apertura)}` };
  }
  for (let avanti = 1; avanti <= 7; avanti++) {
    const prossimo = ORARI[(giorno + avanti) % 7];
    if (prossimo) {
      const quando =
        avanti === 1 ? "domani" : NOMI_GIORNI[(giorno + avanti) % 7];
      return {
        aperto: false,
        testo: `Chiuso · apre ${quando} alle ${formatta(prossimo.apertura)}`,
      };
    }
  }
  return { aperto: false, testo: "Chiuso" };
}
