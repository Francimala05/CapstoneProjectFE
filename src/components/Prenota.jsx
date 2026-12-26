import React, { useEffect, useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import it from "date-fns/locale/it";
import jwt_decode from "jwt-decode";
import { BsCheckCircleFill, BsTelephone } from "react-icons/bs";
import PanuozzoForno from "../assets/images/PanuozzoForno.jpg";
import BadgeApertura from "./BadgeApertura";
import useStatoLocale from "../hooks/useStatoLocale";
import "../assets/styles/HomePage.css";
import "../assets/styles/Prenota.css";

registerLocale("it", it);

const FORM_VUOTO = {
  nome: "",
  telefono: "",
  giorno: "",
  orario: "",
  numeroPersone: "",
  preferenze: "",
};

function Prenota() {
  const [formData, setFormData] = useState(FORM_VUOTO);
  const [invioInCorso, setInvioInCorso] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertVariant, setAlertVariant] = useState("");
  const [conferma, setConferma] = useState(null);
  const [miaPrenotazione, setMiaPrenotazione] = useState(() => { try { return JSON.parse(localStorage.getItem("mia-prenotazione")); } catch { return null; } });
  const [modifica, setModifica] = useState(false);
  const { chiusoManualmente } = useStatoLocale();

  useEffect(() => {
    if (conferma) window.scrollTo({ top: 0, behavior: "instant" });
  }, [conferma]);
  const localeChiuso = chiusoManualmente === true;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleDateChange = (date) => {
    setFormData((prevData) => ({
      ...prevData,
      giorno: date,
    }));
  };

  const getUsernameFromToken = () => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      return null;
    }

    try {
      const decodedToken = jwt_decode(token);
      return decodedToken.username || decodedToken.sub || decodedToken.name;
    } catch (error) {
      console.error("Errore nella decodifica del token:", error);
      return null;
    }
  };

  const formatDateLocal = (date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const mostraErrore = (messaggio) => {
    setAlertMessage(messaggio);
    setAlertVariant("danger");
  };

  // Errore dal backend (o martedì chiuso): messaggio leggibile in alto,
  // form resettato, pagina resta in alto così l'errore si legge subito.
  const mostraErroreEResetta = (messaggio) => {
    mostraErrore(messaggio);
    setFormData(FORM_VUOTO);
    // Torna in alto, sull'errore appena comparso sopra il form.
    requestAnimationFrame(() => {
      const el = document.querySelector(".prenota-alert-errore");
      if (el) el.scrollIntoView({ behavior: "instant", block: "center" });
      else window.scrollTo({ top: 0, behavior: "instant" });
    });
  };

  const handlePrenotazione = (e) => {
    e.preventDefault();
    if (localeChiuso) {
      mostraErrore("Il locale è momentaneamente chiuso, riprova più tardi o chiama 081 975 9774");
      return;
    }
    const authToken = localStorage.getItem("authToken");
    const { nome, telefono, giorno, orario, numeroPersone, preferenze } =
      formData;

    if (!nome.trim() || !telefono.trim()) {
      mostraErrore("Inserisci nome e telefono per prenotare.");
      return;
    }

    const dataPrenotazione = new Date(giorno);
    if (isNaN(dataPrenotazione)) {
      mostraErrore("La data selezionata non è valida.");
      return;
    }

    if (dataPrenotazione.getDay() === 2) {
      mostraErroreEResetta("Il martedì è la giornata di chiusura: scegli un altro giorno.");
      return;
    }

    const [ore, minuti] = orario.split(":").map(Number);
    if (ore < 16 || (ore === 23 && minuti > 59)) {
      mostraErrore("L'orario selezionato non è disponibile.");
      return;
    }

    const dataPrenotazioneDTO = {
      nome: nome.trim(),
      telefono: telefono.trim(),
      data: formatDateLocal(dataPrenotazione),
      orario: orario,
      numeroPersone: parseInt(numeroPersone, 10),
      altrePreferenze: preferenze || "",
    };
    // Se loggato, collega la prenotazione all'account; ospite altrimenti
    const username = authToken ? getUsernameFromToken() : null;
    if (username) {
      dataPrenotazioneDTO.username = username;
    }

    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    setInvioInCorso(true);
    setAlertMessage("");
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8085"}/api/prenotazioni`, {
      method: "POST",
      headers,
      body: JSON.stringify(dataPrenotazioneDTO),
    })
      .then((response) => response.text())
      .then((text) => {
        if (text === "Prenotazione non disponibile o dati errati.") {
          mostraErroreEResetta("La capienza massima della sala è stata raggiunta per quel giorno e orario.");
        } else if (text.includes("Prenotazione confermata")) {
          let token = null; try { token = JSON.parse(text).token; } catch {}
          if (token) { const mia = { token, nome: nome.trim(), telefono: telefono.trim(), data: formatDateLocal(dataPrenotazione), orario, numeroPersone: parseInt(numeroPersone,10), preferenze }; localStorage.setItem("mia-prenotazione", JSON.stringify(mia)); setMiaPrenotazione(mia); }
          setConferma({
            nome: nome.trim(),
            data: dataPrenotazione.toLocaleDateString("it-IT", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            }),
            orario,
            numeroPersone,
          });
          setFormData(FORM_VUOTO);
          window.scrollTo({ top: 0, behavior: "instant" });
        } else if (text === "Disponibilità dei posti esaurita.") {
          mostraErroreEResetta("Numero di posti disponibili esauriti per quel giorno e orario.");
        } else {
          try {
            const data = JSON.parse(text);
            if (data.success) {
              setConferma({
                nome: nome.trim(),
                data: dataPrenotazione.toLocaleDateString("it-IT", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }),
                orario,
                numeroPersone,
              });
              setFormData(FORM_VUOTO);
              window.scrollTo({ top: 0, behavior: "instant" });
            } else {
              mostraErroreEResetta(data.message || "Errore nella prenotazione, riprova.");
            }
          } catch (error) {
            // Risposta testuale del backend: mostrala così com'è, è già leggibile.
            const pulito = text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
            mostraErroreEResetta(
              pulito && pulito.length < 300
                ? pulito
                : "Errore durante la prenotazione, riprova o chiamaci al 081 975 9774."
            );
          }
        }
      })
      .catch(() => {
        mostraErroreEResetta(
          "Non siamo riusciti a inviare la prenotazione: controlla la connessione e riprova, o chiamaci al 081 975 9774."
        );
      })
      .finally(() => setInvioInCorso(false));
  };

  const api = import.meta.env.VITE_API_URL || "http://localhost:8085";
  const eliminaMia = () => {
    if (!miaPrenotazione) return;
    fetch(`${api}/api/prenotazioni/gestione/${miaPrenotazione.token}`, { method: "DELETE" })
      .then(() => { localStorage.removeItem("mia-prenotazione"); setMiaPrenotazione(null); setConferma(null); setModifica(false); mostraErrore("Prenotazione eliminata."); setAlertVariant("success"); })
      .catch(() => mostraErrore("Eliminazione non riuscita, chiamaci al 081 975 9774."));
  };
  const salvaModifica = (e) => {
    e.preventDefault();
    const dto = { nome: miaPrenotazione.nome, telefono: miaPrenotazione.telefono, data: miaPrenotazione.data, orario: miaPrenotazione.orario, numeroPersone: parseInt(miaPrenotazione.numeroPersone,10), altrePreferenze: miaPrenotazione.preferenze || "" };
    fetch(`${api}/api/prenotazioni/gestione/${miaPrenotazione.token}`, { method: "PUT", headers: {"Content-Type":"application/json"}, body: JSON.stringify(dto) })
      .then(async (r) => { if (!r.ok) throw new Error(); localStorage.setItem("mia-prenotazione", JSON.stringify(miaPrenotazione)); setModifica(false); mostraErrore("Prenotazione modificata!"); setAlertVariant("success"); })
      .catch(() => mostraErrore("Modifica non disponibile: capienza raggiunta o dati errati."));
  };

  return (
    <div className="pagina-prenota">
      <section className="prenota-hero">
        <div className="prenota-foto-wrap" aria-hidden="true">
          <img src={PanuozzoForno} alt="" className="prenota-foto" />
        </div>
        <div className="hero-overlay" />
        <div className="prenota-hero-contenuto">
          <BadgeApertura />
          <h1 className="prenota-titolo">Prenota un tavolo</h1>
        </div>
      </section>

      <section className="prenota-corpo">
        {conferma ? (
          <div className="prenota-conferma" role="status">
            <BsCheckCircleFill className="prenota-conferma-icona" />
            <h2>Prenotazione confermata!</h2>
            <p>
              Grazie {conferma.nome}, ti aspettiamo{" "}
              <strong>{conferma.data}</strong> alle{" "}
              <strong>{conferma.orario}</strong> per{" "}
              <strong>{conferma.numeroPersone} persone</strong>.
            </p>
            <p className="prenota-conferma-nota">
              Se devi modificare o annullare, chiamaci al{" "}
              <a href="tel:+390819759774">081 975 9774</a>.
            </p>
            <Button
              variant="warning"
              className="prenota-pulsante"
              onClick={() => setConferma(null)}
            >
              Nuova prenotazione
            </Button>
          </div>
        ) : (
          <>
          {miaPrenotazione && !modifica && (
            <div className="prenota-conferma" style={{marginBottom:"1.5rem"}}>
              <h2>La tua prenotazione</h2>
              <p><strong>{miaPrenotazione.data}</strong> alle <strong>{miaPrenotazione.orario}</strong> per <strong>{miaPrenotazione.numeroPersone} persone</strong></p>
              <div style={{display:"flex",gap:".75rem",justifyContent:"center",flexWrap:"wrap"}}>
                <Button variant="warning" className="prenota-pulsante" onClick={() => setModifica(true)}>Modifica</Button>
                <Button variant="outline-danger" className="prenota-pulsante" onClick={eliminaMia}>Elimina</Button>
              </div>
            </div>
          )}
          {miaPrenotazione && modifica && (
            <Form onSubmit={salvaModifica} className="prenota-form" style={{marginBottom:"1.5rem"}}>
              <h2>Modifica prenotazione</h2>
              <Form.Group><Form.Label>Giorno</Form.Label><Form.Control type="date" value={miaPrenotazione.data} onChange={(e)=>setMiaPrenotazione({...miaPrenotazione,data:e.target.value})} required /></Form.Group>
              <div className="prenota-campi">
                <Form.Group><Form.Label>Orario</Form.Label><Form.Select value={miaPrenotazione.orario} onChange={(e)=>setMiaPrenotazione({...miaPrenotazione,orario:e.target.value})} required>{Array.from({length:32},(_,i)=>{const m=16*60+i*15;const v=`${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;return <option key={v} value={v}>{v}</option>;})}</Form.Select></Form.Group>
                <Form.Group><Form.Label>Numero di persone</Form.Label><Form.Control type="number" inputMode="numeric" pattern="[0-9]*" min="1" max="45" value={miaPrenotazione.numeroPersone} onChange={(e)=>setMiaPrenotazione({...miaPrenotazione,numeroPersone:e.target.value})} required /></Form.Group>
              </div>
              <div style={{display:"flex",gap:".75rem",flexWrap:"wrap"}}>
                <Button variant="warning" type="submit" className="prenota-pulsante">Salva modifica</Button>
                <Button variant="outline-secondary" className="prenota-pulsante" onClick={()=>setModifica(false)}>Annulla</Button>
              </div>
            </Form>
          )}
          {alertMessage && (
            <Alert variant={alertVariant} className="prenota-alert-errore text-center" role="alert">
              {alertMessage}
            </Alert>
          )}
          <Form onSubmit={handlePrenotazione} className="prenota-form">
            <div className="prenota-campi">
              <Form.Group controlId="formNome">
                <Form.Label>Nome</Form.Label>
                <Form.Control
                  type="text"
                  name="nome"
                  value={formData.nome}
                  onChange={handleChange}
                  placeholder=""
                  autoComplete="name"
                  required
                />
              </Form.Group>

              <Form.Group controlId="formTelefono">
                <Form.Label>Telefono</Form.Label>
                <Form.Control
                  type="tel"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  placeholder=""
                  autoComplete="tel"
                  required
                />
              </Form.Group>
            </div>

            <Form.Group className="prenota-giorno" controlId="formGiorno">
              <Form.Label>Giorno</Form.Label>
              <DatePicker
                selected={formData.giorno}
                onChange={handleDateChange}
                dateFormat="dd/MM/yyyy"
                className="form-control custom-datepicker"
                calendarClassName="custom-calendar"
                inline
                locale={it}
                minDate={new Date()}
              />
              <Form.Text className="prenota-nota-chiusura">
                Martedì giornata di chiusura.
              </Form.Text>
            </Form.Group>

            <div className="prenota-campi">
              <Form.Group controlId="formOrario">
                <Form.Label>Orario</Form.Label>
                <Form.Select
                  name="orario"
                  value={formData.orario}
                  onChange={handleChange}
                  required
                >
                  <option value="">Scegli l'orario</option>
                  {Array.from({ length: 32 }, (_, i) => {
                    const minutiTotali = 16 * 60 + i * 15;
                    const ora = String(Math.floor(minutiTotali / 60)).padStart(2, "0");
                    const minuti = String(minutiTotali % 60).padStart(2, "0");
                    const valore = `${ora}:${minuti}`;
                    return (
                      <option key={valore} value={valore}>
                        {valore}
                      </option>
                    );
                  })}
                </Form.Select>
              </Form.Group>

              <Form.Group controlId="formNumeroPersone">
                <Form.Label>Numero di persone</Form.Label>
                <Form.Select
                  name="numeroPersone"
                  value={formData.numeroPersone}
                  onChange={handleChange}
                  required
                >
                  <option value="">Scegli</option>
                  {Array.from({ length: 45 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "persona" : "persone"}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </div>

            <Form.Group controlId="formPreferenze">
              <Form.Label>Hai altre preferenze?</Form.Label>
              <Form.Control
                as="textarea"
                name="preferenze"
                value={formData.preferenze}
                onChange={handleChange}
                rows={2}
                placeholder=""
              />
            </Form.Group>

            {localeChiuso && (
              <Alert variant="danger" className="mt-3 text-center">
                Il locale è momentaneamente chiuso, riprova più tardi o chiama{" "}
                <a href="tel:+390819759774">081 975 9774</a>
              </Alert>
            )}

            <Button
              variant="warning"
              type="submit"
              className="prenota-pulsante"
              disabled={invioInCorso || localeChiuso}
            >
              {invioInCorso ? "Prenotazione in corso..." : "Prenota"}
            </Button>

            <p className="prenota-chiama">
              Preferisci parlare con noi?{" "}
              <a href="tel:+390819759774">
                <BsTelephone className="me-1" />
                Chiama 081 975 9774
              </a>
            </p>
          </Form>
          </>
        )}
      </section>
    </div>
  );
}

export default Prenota;
