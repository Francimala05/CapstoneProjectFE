import React, { useEffect, useState } from "react";
import { statoApertura } from "../utils/orari";
import useStatoLocale from "../hooks/useStatoLocale";

/**
 * Badge "Aperto ora / Chiuso": orari reali + chiusura manuale dal backend.
 * Se l'endpoint stato-locale non risponde, valgono solo gli orari.
 */
function BadgeApertura() {
  const [stato, setStato] = useState(() => statoApertura());
  const { chiusoManualmente } = useStatoLocale();

  useEffect(() => {
    const id = setInterval(() => setStato(statoApertura()), 60 * 1000);
    return () => clearInterval(id);
  }, []);

  const chiuso = chiusoManualmente === true;
  const aperto = !chiuso && stato.aperto;
  const testo = chiuso ? "Chiuso" : stato.testo;

  return (
    <p className={`badge-apertura ${aperto ? "aperto" : "chiuso"}`} role="status">
      <span className="badge-pallino" aria-hidden="true" />
      {testo}
    </p>
  );
}

export default BadgeApertura;
