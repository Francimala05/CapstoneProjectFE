import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../assets/styles/HomePage.css";
import PanuozzoSpeciale from "../assets/images/PanuozzoSpeciale.jpg";
import { statoApertura } from "../utils/orari";
import useReveal from "../hooks/useReveal";

function BadgeApertura() {
  const [stato, setStato] = useState(() => statoApertura());

  useEffect(() => {
    const id = setInterval(() => setStato(statoApertura()), 60 * 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <p
      className={`badge-apertura ${stato.aperto ? "aperto" : "chiuso"}`}
      role="status"
    >
      <span className="badge-pallino" aria-hidden="true" />
      {stato.testo}
    </p>
  );
}

function HomePage() {
  useReveal();

  return (
    <>
      <section
        className="hero"
        style={{ backgroundImage: `url(${PanuozzoSpeciale})` }}
      >
        <div className="hero-overlay" />
        <div className="hero-contenuto">
          <BadgeApertura />
          <h1 className="hero-titolo">
            Dal panuozzo alla pizza, il gusto è sempre una questione di{" "}
            <span>dettagli.</span>
          </h1>
          <div className="hero-cta">
            <Link to="/menù" className="btn-cta btn-cta-menu">
              Vedi il menù
            </Link>
            <Link to="/prenota" className="btn-cta btn-cta-prenota">
              Prenota un tavolo
            </Link>
          </div>
        </div>
      </section>

    </>
  );
}

export default HomePage;
