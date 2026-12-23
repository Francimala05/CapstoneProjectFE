import React, { useEffect, useState } from "react";
import "../assets/styles/Menu.css";
import { Row, Col, Spinner } from "react-bootstrap";
import { CaretDownFill, CaretRightFill } from "react-bootstrap-icons";
import PizzaMargherita from "../assets/images/PizzaMargherita.jpg";
import PizzaSpeciale from "../assets/images/PizzaSpeciale.jpg";
import useReveal from "../hooks/useReveal";

const prezzo = (v) => `€${Number(v).toFixed(2)}`;

function raggruppa(items) {
  return Object.values(
    items.reduce((acc, item) => {
      if (!acc[item.name]) {
        acc[item.name] = { name: item.name, toppings: item.toppings || [], formati: {} };
      }
      acc[item.name].formati[item.formato] = item.price;
      return acc;
    }, {})
  );
}

function RigaProdotto({ nome, ingredienti, prezzi }) {
  return (
    <Row className="prodotto-row align-items-center">
      <Col xs={4} className="prodotto-nome">
        <strong>{nome}</strong>
      </Col>
      <Col xs={4} className="prodotto-ingredienti">
        {ingredienti && ingredienti.length > 0 ? ingredienti.join(", ") : ""}
      </Col>
      <Col xs={4} className="prodotto-prezzi">
        {prezzi.map(([formato, valore]) => (
          <span key={formato} className="prodotto-prezzo">
            {valore != null ? prezzo(valore) : ""}
          </span>
        ))}
      </Col>
    </Row>
  );
}

function IntestazionePrezzi({ formati }) {
  return (
    <Row className="prodotto-row prodotto-intestazione align-items-center">
      <Col xs={4}></Col>
      <Col xs={4}></Col>
      <Col xs={4} className="prodotto-prezzi">
        {formati.map((formato) => (
          <span key={formato} className="prodotto-prezzo">{formato}</span>
        ))}
      </Col>
    </Row>
  );
}

function Sezione({ titolo, aperta, onToggle, children }) {
  return (
    <section className="menu-sezione reveal">
      <button
        type="button"
        className="menu-sezione-titolo"
        onClick={onToggle}
        aria-expanded={aperta}
      >
        <span className="menu-sezione-linea" aria-hidden="true" />
        <span className="menu-sezione-nome">
          {titolo} {aperta ? <CaretDownFill /> : <CaretRightFill />}
        </span>
        <span className="menu-sezione-linea" aria-hidden="true" />
      </button>
      {aperta && <div className="menu-card">{children}</div>}
    </section>
  );
}

function Menu() {
  const [pizzas, setPizzas] = useState([]);
  const [panuozzi, setPanuozzi] = useState([]);
  const [fritti, setFritti] = useState([]);
  const [bibite, setBibite] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibili, setVisibili] = useState({ pizze: true, panuozzi: true, fritti: true, bibite: true });

  useEffect(() => {
    const base = import.meta.env.VITE_API_URL || "http://localhost:8085";
    Promise.all([
      fetch(`${base}/api/pizzas`).then((r) => r.json()).catch(() => []),
      fetch(`${base}/api/panuozzi`).then((r) => r.json()).catch(() => []),
      fetch(`${base}/api/fritti`).then((r) => r.json()).catch(() => []),
      fetch(`${base}/api/drinks`).then((r) => r.json()).catch(() => []),
    ]).then(([pz, pn, fr, bb]) => {
      setPizzas(Array.isArray(pz) ? pz : []);
      setPanuozzi(Array.isArray(pn) ? pn : []);
      setFritti(Array.isArray(fr) ? fr : []);
      setBibite(Array.isArray(bb) ? bb : []);
      setLoading(false);
    });
  }, []);

  useReveal([loading]);

  const toggle = (sezione) => setVisibili((prev) => ({ ...prev, [sezione]: !prev[sezione] }));

  if (loading) {
    return <Spinner animation="border" variant="warning" className="mt-3" />;
  }

  return (
    <div className="pagina-menu">
      <header className="menu-banner">
        <div className="menu-banner-testo">
          <p className="menu-banner-sopratitolo">Pizza Pazza di Malafronte Leandro</p>
          <h1 className="menu-banner-titolo">Il nostro Menù</h1>
          <p className="menu-banner-nota">
            Pizza e panuozzo dal forno a legna, come una volta a Gragnano.
          </p>
        </div>
        <div className="menu-banner-foto-wrap">
          <img
            src={PizzaMargherita}
            alt="Pizza Margherita appena sfornata"
            className="menu-banner-foto"
          />
        </div>
      </header>

      <Sezione titolo="Pizze" aperta={visibili.pizze} onToggle={() => toggle("pizze")}>
        <IntestazionePrezzi formati={["Singola", "650g"]} />
        {raggruppa(pizzas).map((pizza) => (
          <RigaProdotto
            key={pizza.name}
            nome={pizza.name}
            ingredienti={pizza.toppings}
            prezzi={["Singola", "650g"].map((f) => [f, pizza.formati[f]])}
          />
        ))}
      </Sezione>

      <div className="menu-foto-intermezzo reveal">
        <img
          src={PizzaSpeciale}
          alt="Pizza speciale della casa"
          loading="lazy"
        />
        <p>Dal forno a legna, ogni sera.</p>
      </div>

      <Sezione titolo="Panuozzi" aperta={visibili.panuozzi} onToggle={() => toggle("panuozzi")}>
        <IntestazionePrezzi formati={["Intero", "Mezzo"]} />
        {raggruppa(panuozzi).map((panuozzo) => (
          <RigaProdotto
            key={panuozzo.name}
            nome={panuozzo.name}
            ingredienti={panuozzo.toppings}
            prezzi={["Intero", "Mezzo"].map((f) => [f, panuozzo.formati[f]])}
          />
        ))}
      </Sezione>

      <Sezione titolo="Rosticceria" aperta={visibili.fritti} onToggle={() => toggle("fritti")}>
        {fritti.map((fritto) => (
          <Row key={fritto.id} className="prodotto-row align-items-center">
            <Col xs={4} className="prodotto-nome">
              <strong>{fritto.name}</strong>
            </Col>
            <Col xs={4} className="prodotto-ingredienti"></Col>
            <Col xs={4} className="prodotto-prezzi">
              <span className="prodotto-prezzo prodotto-prezzo-singolo">
                {prezzo(fritto.price)}
              </span>
            </Col>
          </Row>
        ))}
      </Sezione>

      <Sezione titolo="Bibite" aperta={visibili.bibite} onToggle={() => toggle("bibite")}>
        {bibite.map((bibita) => (
          <Row key={bibita.id} className="prodotto-row align-items-center">
            <Col xs={4} className="prodotto-nome">
              <strong>{bibita.name}</strong>
            </Col>
            <Col xs={4} className="prodotto-ingredienti">
              {bibita.formato}
            </Col>
            <Col xs={4} className="prodotto-prezzi">
              <span className="prodotto-prezzo prodotto-prezzo-singolo">
                {prezzo(bibita.price)}
              </span>
            </Col>
          </Row>
        ))}
      </Sezione>

      <div className="menu-coperto">Coperto €1.00</div>
    </div>
  );
}

export default Menu;
