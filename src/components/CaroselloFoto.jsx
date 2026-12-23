import React, { useCallback, useEffect, useRef, useState } from "react";
import { BsChevronLeft, BsChevronRight } from "react-icons/bs";
import "../assets/styles/CaroselloFoto.css";
import PanuozzoForno from "../assets/images/PanuozzoForno.jpg";
import PizzaMargherita from "../assets/images/PizzaMargherita.jpg";
import PizzaSpeciale from "../assets/images/PizzaSpeciale.jpg";
import Carosello1 from "../assets/images/Carosello1.jpg";
import Carosello2 from "../assets/images/Carosello2.jpg";
import Carosello3 from "../assets/images/Carosello3.jpg";

const FOTO = [
  {
    src: PanuozzoForno,
    alt: "Panuozzo appena sfornato davanti al forno acceso",
    didascalia: "Il panuozzo, dal forno a legna",
  },
  {
    src: PizzaMargherita,
    alt: "Pizza margherita con pomodoro, mozzarella e basilico",
    didascalia: "La margherita",
  },
  {
    src: PizzaSpeciale,
    alt: "Pizza speciale con melanzane e salsiccia",
    didascalia: "Le nostre speciali",
  },
  {
    src: Carosello1,
    alt: "Pizza appena uscita dal forno a legna",
    didascalia: "Dal nostro forno",
  },
  {
    src: Carosello2,
    alt: "Panuozzo farcito pronto da servire",
    didascalia: "Fatto a mano, ogni sera",
  },
  {
    src: Carosello3,
    alt: "Pizza con ingredienti freschi di stagione",
    didascalia: "Ingredienti freschi",
  },
];

const INTERVALLO_AUTOPLAY = 4000;

function CaroselloFoto() {
  const [indice, setIndice] = useState(0);
  const [inPausa, setInPausa] = useState(false);
  const pistaRef = useRef(null);
  const indiceRef = useRef(0);
  const scorrimentoProgrammatico = useRef(false);

  const vaiA = useCallback((nuovoIndice, comportamento = "smooth") => {
    const pista = pistaRef.current;
    const totale = FOTO.length;
    const destinazione = ((nuovoIndice % totale) + totale) % totale;
    indiceRef.current = destinazione;
    setIndice(destinazione);
    if (pista) {
      scorrimentoProgrammatico.current = true;
      pista.scrollTo({
        left: destinazione * pista.clientWidth,
        behavior: comportamento,
      });
      window.setTimeout(() => {
        scorrimentoProgrammatico.current = false;
      }, 700);
    }
  }, []);

  // Autoplay ogni ~4s, mai con prefers-reduced-motion o mentre è in pausa
  useEffect(() => {
    if (inPausa) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      vaiA(indiceRef.current + 1);
    }, INTERVALLO_AUTOPLAY);
    return () => window.clearInterval(timer);
  }, [inPausa, vaiA]);

  // Sincronizza puntini e indice quando l'utente scorre/swipa a mano
  const onScroll = () => {
    const pista = pistaRef.current;
    if (!pista || scorrimentoProgrammatico.current) return;
    const nuovo = Math.round(pista.scrollLeft / pista.clientWidth);
    if (nuovo !== indiceRef.current) {
      indiceRef.current = nuovo;
      setIndice(nuovo);
    }
  };

  return (
    <section className="carosello-sezione reveal" aria-label="Foto dal nostro forno">
      <h2 className="carosello-titolo">Dal nostro forno</h2>
      <p className="carosello-sottotitolo">
        Pizze e panuozzi appena sfornati, a Gragnano
      </p>

      <div
        className="carosello"
        onMouseEnter={() => setInPausa(true)}
        onMouseLeave={() => setInPausa(false)}
        onFocus={() => setInPausa(true)}
        onBlur={() => setInPausa(false)}
        onTouchStart={() => setInPausa(true)}
        onTouchEnd={() => setInPausa(false)}
      >
        <div
          className="carosello-pista"
          ref={pistaRef}
          onScroll={onScroll}
          aria-live="off"
        >
          {FOTO.map((foto, i) => (
            <figure className="carosello-slide" key={foto.didascalia}>
              <img
                src={foto.src}
                alt={foto.alt}
                className="carosello-foto"
                loading={i === 0 ? "eager" : "lazy"}
                draggable="false"
              />
              <figcaption className="carosello-didascalia">
                {foto.didascalia}
              </figcaption>
            </figure>
          ))}
        </div>

        <button
          type="button"
          className="carosello-freccia carosello-freccia-sinistra"
          onClick={() => vaiA(indiceRef.current - 1)}
          aria-label="Foto precedente"
        >
          <BsChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          className="carosello-freccia carosello-freccia-destra"
          onClick={() => vaiA(indiceRef.current + 1)}
          aria-label="Foto successiva"
        >
          <BsChevronRight aria-hidden="true" />
        </button>
      </div>

      <div className="carosello-puntini" role="tablist" aria-label="Scegli la foto">
        {FOTO.map((foto, i) => (
          <button
            key={foto.didascalia}
            type="button"
            role="tab"
            aria-selected={i === indice}
            aria-label={`Vai alla foto ${i + 1}: ${foto.didascalia}`}
            className={`carosello-puntino${i === indice ? " attivo" : ""}`}
            onClick={() => vaiA(i)}
          />
        ))}
      </div>
    </section>
  );
}

export default CaroselloFoto;
