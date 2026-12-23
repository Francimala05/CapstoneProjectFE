import React, { useEffect, useRef } from "react";
import "../assets/styles/Sudinoi.css";
import FotoStory from "../assets/images/PizzaPazzaStory1.jpg";
import FotoTrofeo from "../assets/images/TrofeoPanuozzoDoc.jpg";
import useReveal from "../hooks/useReveal";
import CaroselloFoto from "./CaroselloFoto";
import FotoFamily from "../assets/images/FotoFamily.jpg";
import PanuozzoSpeciale from "../assets/images/PanuozzoSpeciale.jpg";
import Archivio1 from "../assets/images/Archivio1.jpg";
import Archivio2 from "../assets/images/Archivio2.jpg";
import Archivio3 from "../assets/images/Archivio3.jpg";

const FOTO_ARCHIVI = [
  { src: FotoFamily, alt: "Foto di famiglia Malafronte" },
  { src: PanuozzoSpeciale, alt: "Panuozzo speciale di Pizza Pazza" },
  { src: Archivio1, alt: "Foto dai nostri archivi" },
  { src: Archivio2, alt: "Foto dai nostri archivi" },
  { src: Archivio3, alt: "Foto dai nostri archivi" },
];

const TAPPE = [
  {
    anno: "Anni '50",
    titolo: "Luigi “o' furnar”",
    immagine: FotoStory,
    alt: "Foto Storica",
    testo: (
      <>
        Cultura, tradizione, storia e gusto segnano tutta la nostra bella
        Italia. In ogni angolo si respirano nuovi odori e tradizioni. Tra i
        Monti Lattari c'è una città unica che si differenzia per i suoi nuovi e
        vecchi sapori: Gragnano. Situata nel cuore della costiera sorrentina,
        Gragnano ha radici storiche che risalgono all'epoca romana e, oltre a
        essere la capitale europea della pasta, è famosa anche per il suo Vino
        DOC, rosso frizzante, che viene prodotto nelle colline intorno alla
        città. Lì, proprio al centro di Gragnano, a fianco delle più rinomate
        piccole fabbriche di pasta artigianale, che ancora resistono sul
        territorio, troverete pane, pizza e panuozzo per i vostri denti. La
        famiglia Malafronte è composta da maestri fornai e panificatori, fin
        dagli inizi degli anni '50 a Gragnano. Luigi Malafronte, conosciuto
        come "Luigi o' furnar", è stato uno dei primi a iniziare il lavoro in
        pizzeria.
      </>
    ),
  },
  {
    anno: "1968",
    titolo: "Nasce il panuozzo",
    testo: (
      <>
        Nel 1968 Luigi apre una delle prime pizzerie di Gragnano, in piazza
        Amendola, oggi Via Tommaso Sorrentino. I figli, ancora bambini,
        vengono introdotti dal papà nel mondo della farina: tra impasti e
        sacchi di farina su cui a volte si riposano, cresce in loro la
        passione per questo mestiere. È proprio in quegli anni che Luigi
        inventa il panuozzo: prende un pezzo di pane "cafone", lo apre, lo
        farcisce con sugna e lardo e lo ricuoce in forno. Ne nasce una
        specialità croccante fuori e morbida dentro, destinata a diventare
        il simbolo di Gragnano.
      </>
    ),
  },
  {
    anno: "Oggi",
    titolo: "Leandro e la sua Pizza Pazza",
    immagine: FotoTrofeo,
    alt: "Leandro Malafronte con il Trofeo Panuozzo DOC",
    testo: (
      <>
        Oggi la tradizione continua in Via Roma con{" "}
        <b>Leandro Malafronte</b>, nipote di Luigi, e la sua Pizza Pazza:
        le ricette di famiglia incontrano fantasia, gusto e passione, dal
        panuozzo alla pizza. E la storia continua a regalare soddisfazioni:
        a novembre 2026, al Campionato Mondiale della Pizza DOC, Leandro ha
        conquistato il primo posto al Trofeo Panuozzo DOC: un
        riconoscimento importante per Gragnano e per
        l'Associazione Panuozzo di Gragnano.
        <span className="tappa-link-articoli">
          <a
            href="https://www.ecampania.it/news/food/530955/il-panuozzo-di-gragnano-conquista-il-mondo-leandro-ed-enrico-malafronte-sul-podio-del-trofeo-doc.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            Leggi l'articolo su eCampania
          </a>
        </span>
      </>
    ),
  },
];

function Sudinoi() {
  useReveal();
  const timelineRef = useRef(null);

  // UNA sola palla che resta sulla BASE (punto di inizio in alto) finché
  // l'utente non scrolla: nessuna discesa automatica all'apertura.
  // Ai punti di intersezione (le tappe) la palla si ingrandisce e si accende
  // diventando tutt'uno col punto, poi torna normale proseguendo.
  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return undefined;
    const ridotto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (ridotto) {
      timeline.style.setProperty("--progresso", "1");
      timeline.querySelectorAll(".tappa").forEach((t) => t.classList.add("raggiunta"));
      return undefined;
    }
    let raf = null;
    let corrente = 0; // parte sempre dal punto di inizio, in alto
    let obiettivo = 0;
    let scrollato = false; // finché non scrolla, la palla resta sulla base
    const calcolaObiettivo = () => {
      if (!scrollato) { obiettivo = 0; return; }
      const rect = timeline.getBoundingClientRect();
      const lettura = window.innerHeight * 0.6;
      obiettivo = Math.min(1, Math.max(0, (lettura - rect.top) / rect.height));
    };
    const applica = () => {
      timeline.style.setProperty("--progresso", String(corrente));
      // La corsa va dal punto di inizio (18px dall'alto) al fondo della linea.
      const inizio = 18;
      const fine = timeline.offsetHeight - 18;
      const puntoY = inizio + corrente * (fine - inizio);
      timeline.style.setProperty("--punto-y", `${puntoY}px`);
      // Fusione coi punti di intersezione: vicino a una tappa la palla
      // cresce e si accende in modo continuo (0 lontano, 1 sul punto).
      let fusione = 0;
      timeline.querySelectorAll(".tappa").forEach((tappa) => {
        const punto = tappa.querySelector(".tappa-punto");
        const centro = tappa.offsetTop + punto.offsetTop + punto.offsetHeight / 2;
        const distanza = Math.abs(puntoY - centro);
        fusione = Math.max(fusione, Math.max(0, 1 - distanza / 90));
        tappa.classList.toggle("raggiunta", centro <= puntoY);
        tappa.classList.toggle("fusa", distanza < 45);
      });
      timeline.style.setProperty("--fusione", String(fusione * fusione * (3 - 2 * fusione)));
    };
    const passo = () => {
      raf = null;
      corrente += (obiettivo - corrente) * 0.12;
      if (Math.abs(obiettivo - corrente) < 0.0005) {
        corrente = obiettivo;
      }
      applica();
      if (corrente !== obiettivo) raf = requestAnimationFrame(passo);
    };
    const avvia = () => {
      scrollato = true;
      calcolaObiettivo();
      if (raf === null) raf = requestAnimationFrame(passo);
    };
    applica(); // palla ferma sulla base, in alto, finché non si scrolla
    window.addEventListener("scroll", avvia, { passive: true });
    const suResize = () => { if (scrollato) avvia(); };
    window.addEventListener("resize", suResize);
    return () => {
      window.removeEventListener("scroll", avvia);
      window.removeEventListener("resize", suResize);
      if (raf !== null) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="sudinoi">
      <h1 className="text-warning mb-5">Su di noi!</h1>
      <div className="timeline" ref={timelineRef}>
        <span className="timeline-progresso" aria-hidden="true" />
        <span className="timeline-punto-mobile" aria-hidden="true" />
        {TAPPE.map((tappa) => (
          <article key={tappa.anno} className="tappa reveal">
            <span className="tappa-punto" aria-hidden="true" />
            <div className="tappa-contenuto">
              <p className="tappa-anno">{tappa.anno}</p>
              <h2 className="tappa-titolo">{tappa.titolo}</h2>
              {tappa.immagine && (
                <img
                  src={tappa.immagine}
                  alt={tappa.alt}
                  className="tappa-immagine"
                  loading="lazy"
                />
              )}
              <p className="tappa-testo">{tappa.testo}</p>
            </div>
          </article>
        ))}
      </div>
      <CaroselloFoto titolo="Dai nostri archivi" foto={FOTO_ARCHIVI} />
    </div>
  );
}

export default Sudinoi;
