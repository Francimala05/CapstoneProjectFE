import React, { useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import it from "date-fns/locale/it";
import jwt_decode from "jwt-decode";
import { Alert } from "react-bootstrap";

registerLocale("it", it);

const FORM_VUOTO = {
  nome: "",
  telefono: "",
  giorno: "",
  orario: "",
  numeroPersone: "",
  preferenze: "",
};

function PrenotaTavolo({ show, handleClose }) {
  const [formData, setFormData] = useState(FORM_VUOTO);
  const [invioInCorso, setInvioInCorso] = useState(false);

  const [alertMessage, setAlertMessage] = useState("");
  const [alertVariant, setAlertVariant] = useState("");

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

  const handlePrenotazione = (e) => {
    e.preventDefault();
    const authToken = localStorage.getItem("authToken");
    const { nome, telefono, giorno, orario, numeroPersone, preferenze } =
      formData;

    if (!nome.trim() || !telefono.trim()) {
      setAlertMessage("Inserisci nome e telefono per prenotare.");
      setAlertVariant("danger");
      return;
    }

    const dataPrenotazione = new Date(giorno);
    if (isNaN(dataPrenotazione)) {
      setAlertMessage("La data selezionata non è valida.");
      setAlertVariant("danger");
      return;
    }

    if (dataPrenotazione.getDay() === 2) {
      setAlertMessage("Il martedì è la giornata di chiusura.");
      setAlertVariant("danger");
      return;
    }

    const [ore, minuti] = orario.split(":").map(Number);
    if (ore < 16 || (ore === 23 && minuti > 59)) {
      setAlertMessage("L'orario selezionato non è disponibile.");
      setAlertVariant("danger");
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
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8085"}/api/prenotazioni`, {
      method: "POST",
      headers,
      body: JSON.stringify(dataPrenotazioneDTO),
    })
      .then((response) => response.text())
      .then((text) => {
        if (text === "Prenotazione non disponibile o dati errati.") {
          setAlertMessage("La capienza massima della sala è stata raggiunta");
          setAlertVariant("danger");
        } else if (text === "Prenotazione confermata!") {
          setAlertMessage("Prenotazione completata con successo!");
          setAlertVariant("success");

          setTimeout(() => {
            setAlertMessage("");
            setFormData(FORM_VUOTO);
            handleClose();
          }, 1000);
        } else if (text === "Disponibilità dei posti esaurita.") {
          setAlertMessage("Numero di posti disponibili esauriti.");
          setAlertVariant("danger");
        } else {
          try {
            const data = JSON.parse(text);
            if (data.success) {
              setAlertMessage("Prenotazione completata con successo!");
              setAlertVariant("success");
              setFormData(FORM_VUOTO);
              handleClose();
            } else {
              setAlertMessage(data.message || "Errore nella prenotazione");
              setAlertVariant("danger");
            }
          } catch (error) {
            console.error("Errore nel parsing JSON:", error);
            setAlertMessage(`Errore durante la prenotazione: ${text}`);
            setAlertVariant("danger");
          }
        }
      })
      .catch((error) => {
        setAlertMessage(`Errore durante la prenotazione: ${error.message}`);
        setAlertVariant("danger");
      })
      .finally(() => setInvioInCorso(false));
  };

  return (
    <>
      <Modal show={show} onHide={handleClose} className="custom-modal">
        <Modal.Header closeButton>
          <Modal.Title className="w-100 text-center">
            Prenota ora un tavolo
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handlePrenotazione}>
            <div className="text-center w-100">
              <Form.Group className="mb-3 text-start" controlId="formNome">
                <Form.Label>Nome</Form.Label>
                <Form.Control
                  type="text"
                  name="nome"
                  value={formData.nome}
                  onChange={handleChange}
                  placeholder="Il tuo nome"
                  autoComplete="name"
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3 text-start" controlId="formTelefono">
                <Form.Label>Telefono</Form.Label>
                <Form.Control
                  type="tel"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  placeholder="Es. 333 1234567"
                  autoComplete="tel"
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="formGiorno">
                <DatePicker
                  selected={formData.giorno}
                  onChange={handleDateChange}
                  dateFormat="dd/MM/yyyy"
                  className="form-control custom-datepicker"
                  calendarClassName="custom-calendar"
                  inline
                  locale={it}
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="formOrario">
                <Form.Label>Orario</Form.Label>
                <Form.Control
                  type="time"
                  name="orario"
                  value={formData.orario}
                  onChange={handleChange}
                  min="00:00"
                  max="23:59"
                  className="form-control text-center mx-auto w-auto"
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="formNumeroPersone">
                <Form.Label>Numero di persone</Form.Label>
                <Form.Control
                  type="number"
                  name="numeroPersone"
                  value={formData.numeroPersone}
                  onChange={handleChange}
                  min="1"
                  className="form-control text-center mx-auto w-25"
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="formPreferenze">
                <Form.Label>Hai altre preferenze?</Form.Label>
                <Form.Control
                  as="textarea"
                  name="preferenze"
                  value={formData.preferenze}
                  onChange={handleChange}
                  rows={1}
                />
              </Form.Group>
            </div>
            {alertMessage && (
              <Alert variant={alertVariant} className="mt-3 text-center">
                {alertMessage}
              </Alert>
            )}

            <Modal.Footer>
              <Button variant="secondary" onClick={handleClose}>
                Chiudi
              </Button>
              <Button variant="warning" type="submit" disabled={invioInCorso}>
                {invioInCorso ? "Prenotazione in corso..." : "Prenota"}
              </Button>
            </Modal.Footer>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
}

export default PrenotaTavolo;
