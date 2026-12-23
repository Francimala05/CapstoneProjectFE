import { useEffect, useState } from "react";
import { authHeaders, getRuolo, isErroreAutorizzazione, MESSAGGIO_NON_AUTORIZZATO } from "../utils/auth";
import "../assets/styles/Profilo.css";
import { CaretDownFill, CaretRightFill } from "react-bootstrap-icons";
import { useNavigate } from "react-router-dom";
import { Spinner } from "react-bootstrap";

function Profilo() {
  const [userData, setUserData] = useState(null);
  const [prenotazioni, setPrenotazioni] = useState([]);
  const [ordiniAsporto, setOrdiniAsporto] = useState([]);
  const [ordiniDomicilio, setOrdiniDomicilio] = useState([]);
  const [error, setError] = useState(null);
  const [isInfoVisible, setIsInfoVisible] = useState(true);
  const [isPrenotazioniVisible, setIsPrenotazioniVisible] = useState(false);
  const [isOrdiniVisible, setIsOrdiniVisible] = useState(false);
  const navigate = useNavigate();
  const isLoggedIn = localStorage.getItem("authToken");
  const ruolo = getRuolo();
  console.log("Ruolo attuale:", ruolo);
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("authToken");
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    const userId = localStorage.getItem("idUtente");
    console.log("ID utente letto da localStorage:", userId);
    const username = localStorage.getItem("username");

    if (!username) {
      navigate("/login");
      return;
    }

    fetchUserData(username);
    fetchPrenotazioni(username);
  }, [navigate]);

  const fetchUserData = (username) => {
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8085"}/utente/get/${encodeURIComponent(username)}`, {
      method: "GET",
      headers: authHeaders(),
    })
      .then((response) => {
        if (isErroreAutorizzazione(response.status)) {
          throw new Error(MESSAGGIO_NON_AUTORIZZATO);
        }
        if (!response.ok) throw new Error("Errore nel recupero dei dati del profilo.");
        return response.json();
      })
      .then((data) => setUserData(data))
      .catch((err) => setError(err.message));
  };

  const fetchPrenotazioni = (username) => {
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8085"}/api/prenotazioni/utente/${encodeURIComponent(username)}`, {
      method: "GET",
      headers: authHeaders(),
    })
      .then((response) => {
        if (isErroreAutorizzazione(response.status)) {
          throw new Error(MESSAGGIO_NON_AUTORIZZATO);
        }
        if (response.status === 404) {
          return [];
        }
        if (!response.ok) {
          throw new Error(`Errore HTTP: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => setPrenotazioni(data || []))
      .catch((err) => {
        setPrenotazioni([]);
        if (err.message === MESSAGGIO_NON_AUTORIZZATO) setError(err.message);
      });
  };

  const fetchOrdini = () => {
    const userId = localStorage.getItem("idUtente");
    console.log("ID utente recuperato:", userId);
    if (!userId) {
      console.error("ID utente non disponibile");
      return;
    }

    console.log("Chiamata API per ordini con ID utente:", userId);

    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8085"}/api/ordini/asporto/utente/${userId}`, {
      method: "GET",
      headers: authHeaders(),
    })
      .then((response) => {
        if (!response.ok) {
          if (response.status === 404) {
            console.log("Nessun ordine a asporto trovato per questo utente.");
            return [];
          }
          if (isErroreAutorizzazione(response.status)) {
            throw new Error(MESSAGGIO_NON_AUTORIZZATO);
          }
          throw new Error(`Errore HTTP: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        setOrdiniAsporto(data);
        console.log("Dati ricevuti:", data);
      })
      .catch((err) => {
        setOrdiniAsporto([]);
        if (err.message === MESSAGGIO_NON_AUTORIZZATO) setError(err.message);
      });

    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8085"}/api/ordini/domicilio/utente/${userId}`, {
      method: "GET",
      headers: authHeaders(),
    })
      .then((response) => {
        if (!response.ok) {
          if (response.status === 404) {
            console.log("Nessun ordine a domicilio trovato per questo utente.");
            return [];
          }
          if (isErroreAutorizzazione(response.status)) {
            throw new Error(MESSAGGIO_NON_AUTORIZZATO);
          }
          throw new Error(`Errore HTTP: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => setOrdiniDomicilio(data))
      .catch((err) => {
        setOrdiniDomicilio([]);
        if (err.message === MESSAGGIO_NON_AUTORIZZATO) setError(err.message);
      });
  };
  const isPast = (item) => new Date(item.data + "T" + item.orario) < new Date();

  const sortByDate = (a, b) =>
    new Date(a.data + "T" + a.orario) - new Date(b.data + "T" + b.orario);

  const sortedPrenotazioni = prenotazioni.sort(sortByDate);
  const sortedOrdiniAsporto = ordiniAsporto.sort(sortByDate);
  const sortedOrdiniDomicilio = ordiniDomicilio.sort(sortByDate);

  const sortedOrdini = [...sortedOrdiniAsporto, ...sortedOrdiniDomicilio].sort(
    sortByDate
  );

  const futurePrenotazioni = sortedPrenotazioni.filter((p) => !isPast(p));
  const pastPrenotazioni = sortedPrenotazioni.filter((p) => isPast(p));

  const futureOrdini = sortedOrdini.filter((o) => !isPast(o));
  const pastOrdini = sortedOrdini.filter((o) => isPast(o));

  const toggleInfoSection = () => setIsInfoVisible((prev) => !prev);
  const togglePrenotazioniSection = () =>
    setIsPrenotazioniVisible((prev) => !prev);
  const toggleOrdiniSection = () => setIsOrdiniVisible((prev) => !prev);

  if (!isLoggedIn) {
    return <p style={{ color: "yellow" }}>Informazioni non disponibili</p>;
  }

  if (error) {
    return <p style={{ color: "yellow" }}>{error}</p>;
  }

  return (
    <div>
      <h1 className="text-warning profilo-title">
        {userData ? (
          `Bentornato/a sul tuo profilo, ${userData.nome}!`
        ) : (
          <Spinner variant="warning" />
        )}
      </h1>
      {userData ? (
        <div className="profilo-container">
          <h2
            onClick={toggleInfoSection}
            className="profilo-toggle title-section text-warning"
          >
            {isInfoVisible
              ? "Le tue informazioni personali"
              : "Le tue informazioni personali"}{" "}
            {isInfoVisible ? <CaretDownFill /> : <CaretRightFill />}
          </h2>

          {isInfoVisible && (
            <div className="personal-info">
              <h5>
                <span> Nome:</span> {userData.nome} <br />
                <span> Cognome: </span>
                {userData.cognome} <br />
                <span> Username: </span>
                {userData.username} <br />
                <span> Email:</span> {userData.email} <br />
                <span> Ruolo: </span>
                {ruolo === "PROPRIETARIO" ? "Proprietario" : ruolo}
              </h5>
            </div>
          )}
          {ruolo !== "PROPRIETARIO" && (
            <>
              <h2
                onClick={togglePrenotazioniSection}
                className="profilo-toggle title-section text-warning"
              >
                {isPrenotazioniVisible
                  ? "Le tue prenotazioni"
                  : "Le tue prenotazioni"}{" "}
                {isPrenotazioniVisible ? <CaretDownFill /> : <CaretRightFill />}
              </h2>
              {isPrenotazioniVisible && (
                <div className="prenotazioni-info">
                  <h3>Prenotazioni future:</h3>
                  {futurePrenotazioni.length > 0 ? (
                    <div>
                      {futurePrenotazioni.map((prenotazione) => (
                        <div
                          key={prenotazione.idPrenotazione}
                          className={
                            isPast(prenotazione)
                              ? "ordine-passato"
                              : "ordine-futuro"
                          }
                        >
                          <h4>
                            Prenotazione per il {prenotazione.data} alle{" "}
                            {prenotazione.orario}
                          </h4>
                          <p>Numero Persone: {prenotazione.numeroPersone}</p>
                          <p>
                            Preferenze:{" "}
                            {prenotazione.altrePreferenze ||
                              "Nessuna preferenza"}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>Non hai prenotazioni future.</p>
                  )}

                  <h3>Prenotazioni passate:</h3>
                  {pastPrenotazioni.length > 0 ? (
                    <div>
                      {pastPrenotazioni.map((prenotazione) => (
                        <div
                          key={prenotazione.idPrenotazione}
                          className={
                            isPast(prenotazione)
                              ? "ordine-passato"
                              : "ordine-futuro"
                          }
                        >
                          <h4>
                            Prenotazione per il {prenotazione.data} alle{" "}
                            {prenotazione.orario}
                          </h4>
                          <p>Numero Persone: {prenotazione.numeroPersone}</p>
                          <p>
                            Preferenze:{" "}
                            {prenotazione.altrePreferenze ||
                              "Nessuna preferenza"}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>Non hai prenotazioni passate.</p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        console.log("Caricamento informazioni")
      )}
    </div>
  );
}

export default Profilo;
