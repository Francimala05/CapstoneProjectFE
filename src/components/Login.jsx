import React, { useState } from "react";
import { Form, Button, Container, Alert } from "react-bootstrap";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "../assets/styles/Login.css";
import { salvaSessione } from "../utils/auth";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const messaggioSessione = location.state?.messaggio;

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    const loginRequest = { username, password };

    // RICHIESTA LOGIN
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8085"}/utente/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(loginRequest),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Errore HTTP: ${response.status} ${response.statusText}`
          );
        }
        return response.text();
      })
      .then((data) => {
        try {
          const parsedData = JSON.parse(data);
          console.log("Dati ricevuti dal server:", parsedData);
          if (parsedData && parsedData.token) {
            // Pulisce eventuali dati di una sessione precedente e
            // ricava il ruolo dal token: utente normale -> home cliente.
            salvaSessione({
              token: parsedData.token,
              username: parsedData.username,
              idUtente: parsedData.idUtente,
            });
            setSuccessMessage("Login effettuato con successo!");
            setTimeout(() => {
              navigate("/");
            }, 1000);
          } else {
            setErrorMessage("Credenziali non valide!");
          }
        } catch (error) {
          console.error("Errore nel parsing della risposta:", error);
          setErrorMessage("Errore durante il parsing dei dati.");
        }
      })

      .catch(() => {
        setErrorMessage(`Credenziali non valide!`);
      });
  };

  return (
    <Container className="register-container">
      <h1 className="my-4 text-warning">Accedi</h1>

      {messaggioSessione && <Alert variant="warning">{messaggioSessione}</Alert>}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}
      {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}

      <Form onSubmit={handleLogin}>
        <Form.Group controlId="formUsername">
          <Form.Control
            type="text"
            placeholder="Inserisci il tuo username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mt-4 input-field"
          />
        </Form.Group>

        <Form.Group controlId="formPassword">
          <Form.Control
            type="password"
            placeholder="Inserisci la tua password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-4 input-field"
          />
        </Form.Group>

        <Button variant="success" type="submit" className="submit-button mt-4">
          Continua
        </Button>
      </Form>
      <p className="mt-5 text-warning">
        <Link as={Link} to="/register" className="link-text">
          Sei nuovo? Registrati qui!
        </Link>
      </p>
    </Container>
  );
}

export default Login;
