import React from "react";
import { Link } from "react-router-dom";
import "../assets/styles/HomePage.css";
import PanuozzoForno from "../assets/images/PanuozzoForno.jpg";
import { BsTelephone } from "react-icons/bs";
import InterruttoreLocale from "./InterruttoreLocale";
import CaroselloFoto from "./CaroselloFoto";
import BadgeApertura from "./BadgeApertura";
import useReveal from "../hooks/useReveal";

function HomePage() {
  useReveal();
  const proprietario = localStorage.getItem("ruolo") === "PROPRIETARIO";

  return (
    <>
    <section className="hero">
      <div className="hero-foto-wrap" aria-hidden="true">
        <img src={PanuozzoForno} alt="" className="hero-foto" />
      </div>
      <div className="hero-overlay" />
      <div className="hero-contenuto">
        <BadgeApertura />
        <h1 className="hero-titolo">
          Dal panuozzo alla pizza, il gusto è sempre una questione di{" "}
          <span>dettagli.</span>
        </h1>
        <div className="hero-cta">
          {proprietario ? (
            <>
              <Link to="/gestione-menu" className="btn-cta btn-cta-menu">
                Gestione Menù
              </Link>
              <Link to="/prenotazioni" className="btn-cta btn-cta-prenota">
                Prenotazioni
              </Link>
            </>
          ) : (
            <>
              <Link to="/menù" className="btn-cta btn-cta-menu">
                Vedi il menù
              </Link>
              <Link to="/prenota" className="btn-cta btn-cta-prenota">
                Prenota un tavolo
              </Link>
              <a href="tel:+390819759774" className="btn-cta btn-cta-chiama">
                <BsTelephone className="me-2" aria-hidden="true" />
                Chiama ora
              </a>
            </>
          )}
        </div>
        {proprietario && (
          <div className="hero-interruttore">
            <InterruttoreLocale id="interruttore-chiusura-home" />
          </div>
        )}
      </div>
    </section>
    <CaroselloFoto />
    </>
  );
}

export default HomePage;
