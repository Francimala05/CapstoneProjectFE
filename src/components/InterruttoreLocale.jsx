import React, { useEffect, useState } from "react";
import { Form } from "react-bootstrap";
import "../assets/styles/InterruttoreLocale.css";
import { authHeaders, MESSAGGIO_NON_AUTORIZZATO, isErroreAutorizzazione } from "../utils/auth";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:8085";

/**
 * Interruttore apertura/chiusura manuale del locale (vista proprietario).
 * Condiviso tra Gestione Menù e homepage proprietario.
 */
function InterruttoreLocale({ id = "interruttore-chiusura-locale" }) {
  const [stato, setStato] = useState({ chiuso: null, invio: false, messaggio: "" });

  useEffect(() => {
    fetch(`${BASE}/api/stato-locale`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status))))
      .then((d) => setStato((prev) => ({ ...prev, chiuso: Boolean(d.chiusoManualmente) })))
      .catch(() =>
        setStato((prev) => ({ ...prev, messaggio: "Stato locale non disponibile al momento." }))
      );
  }, []);

  const cambia = async (chiudi) => {
    if (
      chiudi &&
      !window.confirm(
        "Chiudere il locale? I clienti vedranno \u201cChiuso\u201d e non potranno prenotare online."
      )
    )
      return;
    setStato((prev) => ({ ...prev, invio: true, messaggio: "" }));
    try {
      const res = await fetch(`${BASE}/api/stato-locale`, {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ chiusoManualmente: chiudi }),
      });
      if (isErroreAutorizzazione(res.status)) throw new Error(MESSAGGIO_NON_AUTORIZZATO);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const d = await res.json().catch(() => ({}));
      setStato({
        chiuso: Boolean(d.chiusoManualmente ?? chiudi),
        invio: false,
        messaggio: chiudi
          ? "Locale chiuso: badge e prenotazioni online bloccati."
          : "Locale riaperto: badge e prenotazioni online attivi.",
      });
    } catch (err) {
      setStato((prev) => ({
        ...prev,
        invio: false,
        messaggio: "Errore nel cambio stato: " + err.message,
      }));
    }
  };

  return (
    <div className={`stato-locale-card ${stato.chiuso ? "chiuso" : ""}`}>
      <span className="stato-locale-testo">
        <span className="pallino" aria-hidden="true" />
        {stato.chiuso === null
          ? "Stato locale…"
          : stato.chiuso
            ? "Locale chiuso"
            : "Locale aperto"}
      </span>
      <Form.Check
        type="switch"
        id={id}
        className="stato-locale-switch"
        label={stato.invio ? "Aggiorno…" : stato.chiuso ? "Riapri il locale" : "Chiudi il locale"}
        checked={Boolean(stato.chiuso)}
        disabled={stato.invio || stato.chiuso === null}
        onChange={(e) => cambia(e.target.checked)}
      />
      {stato.messaggio && (
        <span className="stato-locale-messaggio" role="status">
          {stato.messaggio}
        </span>
      )}
    </div>
  );
}

export default InterruttoreLocale;
