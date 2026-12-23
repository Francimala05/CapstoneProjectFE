import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "../assets/styles/Ordini.css";
import { authHeaders, MESSAGGIO_NON_AUTORIZZATO, isErroreAutorizzazione, tokenScaduto, pulisciSessione } from "../utils/auth";

function Prenotazioni() {
  const [prenotazioni, setPrenotazioni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [messaggio, setMessaggio] = useState(null);
  const [confermaId, setConfermaId] = useState(null);
  const navigate = useNavigate();


  useEffect(() => {
    const fetchPrenotazioni = async () => {
      // Token scaduto lato client: pulisci la sessione e rimanda al login
      // proprietario, invece di mostrare solo un errore.
      if (tokenScaduto()) {
        pulisciSessione();
        navigate("/login", { replace: true, state: { messaggio: MESSAGGIO_NON_AUTORIZZATO } });
        return;
      }
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8085"}/api/prenotazioni`, {
          headers: authHeaders(),
        });

        if (isErroreAutorizzazione(res.status)) {
          // Token rifiutato dal backend (scaduto/non valido): stessa strada.
          pulisciSessione();
          navigate("/login", { replace: true, state: { messaggio: MESSAGGIO_NON_AUTORIZZATO } });
          return;
        }
        if (!res.ok) {
          throw new Error("Errore nel caricamento delle prenotazioni.");
        }

        const data = await res.json();
        console.log("Prenotazioni:", data);
        setPrenotazioni(data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPrenotazioni();
  }, [navigate]);

  const isSameDay = (date1, date2) =>
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate();

  const isPast = (prenotazione) =>
    new Date(prenotazione.data + "T" + prenotazione.orario) < new Date();

  const nomeCliente = (p) =>
    p.nome ||
    [p.utente?.cognome, p.utente?.nome].filter(Boolean).join(" ") ||
    "N/A";

  // Il messaggio di esito si nasconde da solo dopo ~4 secondi.
  useEffect(() => {
    if (!messaggio) return undefined;
    const timer = window.setTimeout(() => setMessaggio(null), 4000);
    return () => window.clearTimeout(timer);
  }, [messaggio]);

  const eliminaPrenotazione = async (p) => {
    setConfermaId(null);
    setMessaggio(null);

    // Rimozione ottimistica: sparisce subito dalla lista, senza aspettare
    // la risposta del backend (che può metterci un po' a svegliarsi).
    setPrenotazioni((prev) =>
      prev.filter((x) => x.idPrenotazione !== p.idPrenotazione)
    );
    const ripristina = () =>
      setPrenotazioni((prev) =>
        prev.some((x) => x.idPrenotazione === p.idPrenotazione)
          ? prev
          : [...prev, p]
      );

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:8085"}/api/prenotazioni/${p.idPrenotazione}`,
        { method: "DELETE", headers: authHeaders() }
      );

      if (isErroreAutorizzazione(res.status)) {
        ripristina();
        pulisciSessione();
        navigate("/login", { replace: true, state: { messaggio: MESSAGGIO_NON_AUTORIZZATO } });
        return;
      }
      if (!res.ok) {
        throw new Error("Eliminazione non riuscita, riprova.");
      }

      setMessaggio({
        tipo: "successo",
        testo: `Prenotazione di ${nomeCliente(p)} eliminata.`,
      });
    } catch (err) {
      ripristina();
      setMessaggio({ tipo: "errore", testo: err.message });
    }
  };

  const prenotazioniFiltrate = prenotazioni
    .filter((p) => isSameDay(new Date(p.data), selectedDate))
    .sort(
      (a, b) =>
        new Date(a.data + "T" + a.orario) - new Date(b.data + "T" + b.orario)
    );

  return (
    <div className="profilo-container">
      <h1 className="profilo-title">Gestione Prenotazioni Ricevute</h1>

      <div className="calendar-orders-container">
        <div className="calendar-container">
          <Calendar
            onChange={(data) => {
              setSelectedDate(data);
              setMessaggio(null);
              setConfermaId(null);
            }}
            value={selectedDate}
            locale="it-IT"
          />
        </div>

        <div className="ordini-info">
          {messaggio && (
            <p
              role="status"
              style={{
                color: messaggio.tipo === "successo" ? "#ffc107" : "#e57373",
                fontWeight: 600,
              }}
            >
              {messaggio.testo}
            </p>
          )}
          {loading ? (
            <p>Caricamento prenotazioni...</p>
          ) : error ? (
            <p style={{ color: "red" }}>{error}</p>
          ) : prenotazioniFiltrate.length === 0 ? (
            <p>Nessuna prenotazione per questa data.</p>
          ) : (
            prenotazioniFiltrate.map((p) => (
              <div
                key={p.idPrenotazione}
                className={isPast(p) ? "ordine-passato" : "ordine-futuro"}
              >
                <h4>{p.orario}</h4>

                <p>
                  <strong>Cliente:</strong> {nomeCliente(p)}
                </p>

                {(p.telefono || p.utente?.telefono) && (
                  <p>
                    <strong>Telefono:</strong>{" "}
                    <a href={`tel:${p.telefono || p.utente.telefono}`}>
                      {p.telefono || p.utente.telefono}
                    </a>
                  </p>
                )}

                <p>
                  <strong>Numero persone:</strong> {p.numeroPersone}
                </p>

                {p.altrePreferenze && (
                  <p>
                    <strong>Note:</strong> {p.altrePreferenze}
                  </p>
                )}

                {confermaId === p.idPrenotazione ? (
                  <div
                    style={{
                      position: "relative",
                      zIndex: 5,
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "0.6rem",
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>
                      Confermi eliminazione?
                    </span>
                    <button
                      type="button"
                      onClick={() => eliminaPrenotazione(p)}
                      style={{
                        position: "relative",
                        zIndex: 6,
                        background: "#c0392b",
                        color: "#fff8e7",
                        border: "1px solid #c0392b",
                        borderRadius: "999px",
                        padding: "0.4rem 1.1rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Sì, elimina
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfermaId(null)}
                      style={{
                        position: "relative",
                        zIndex: 6,
                        background: "transparent",
                        color: "#fff8e7",
                        border: "1px solid rgba(255, 248, 231, 0.6)",
                        borderRadius: "999px",
                        padding: "0.4rem 1.1rem",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Annulla
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMessaggio(null);
                      setConfermaId(p.idPrenotazione);
                    }}
                    style={{
                      position: "relative",
                      zIndex: 5,
                      background: "transparent",
                      color: "#e57373",
                      border: "1px solid #e57373",
                      borderRadius: "999px",
                      padding: "0.35rem 1.1rem",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Elimina
                  </button>
                )}

                <hr className="order-separator" />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Prenotazioni;
