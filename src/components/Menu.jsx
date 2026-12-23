import React, { useEffect, useState } from "react";
import "../assets/styles/Menu.css";
import { Row, Col, Spinner } from "react-bootstrap";
import { CaretDownFill, CaretRightFill } from "react-bootstrap-icons";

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

  const toggle = (sezione) => setVisibili((prev) => ({ ...prev, [sezione]: !prev[sezione] }));

  if (loading) {
    return <Spinner animation="border" variant="warning" className="mt-3" />;
  }

  const ordinePizza = { Singola: 0, "650g": 1 };
  const ordinePanuozzo = { Intero: 0, Mezzo: 1 };
  const ordina = (formati, ordine) =>
    Object.entries(formati).sort(([a], [b]) => (ordine[a] ?? 99) - (ordine[b] ?? 99));

  return (
    <div>
      <h4 className="text-warning menu-title">Il nostro Menù!</h4>

      <h5 onClick={() => toggle("pizze")} className="menu-toggle text-warning">
        Pizze {visibili.pizze ? <CaretDownFill /> : <CaretRightFill />}
      </h5>
      {visibili.pizze && (
        <div className="fritti-menu">
          <IntestazionePrezzi formati={["Singola", "650g"]} />
          {raggruppa(pizzas).map((pizza) => (
            <RigaProdotto
              key={pizza.name}
              nome={pizza.name}
              ingredienti={pizza.toppings}
              prezzi={["Singola", "650g"].map((f) => [f, pizza.formati[f]])}
            />
          ))}
        </div>
      )}

      <h5 onClick={() => toggle("panuozzi")} className="menu-toggle text-warning">
        Panuozzi {visibili.panuozzi ? <CaretDownFill /> : <CaretRightFill />}
      </h5>
      {visibili.panuozzi && (
        <div className="fritti-menu">
          <IntestazionePrezzi formati={["Intero", "Mezzo"]} />
          {raggruppa(panuozzi).map((panuozzo) => (
            <RigaProdotto
              key={panuozzo.name}
              nome={panuozzo.name}
              ingredienti={panuozzo.toppings}
              prezzi={["Intero", "Mezzo"].map((f) => [f, panuozzo.formati[f]])}
            />
          ))}
        </div>
      )}

      <h5 onClick={() => toggle("fritti")} className="menu-toggle text-warning">
        Rosticceria {visibili.fritti ? <CaretDownFill /> : <CaretRightFill />}
      </h5>
      {visibili.fritti && (
        <div className="fritti-menu">
          {fritti.map((fritto) => (
            <Row key={fritto.id} className="fritto-row">
              <Col className="text-start">{fritto.name}</Col>
              <Col className="fritto-price text-end">{prezzo(fritto.price)}</Col>
            </Row>
          ))}
        </div>
      )}

      <h5 onClick={() => toggle("bibite")} className="menu-toggle text-warning">
        Bibite {visibili.bibite ? <CaretDownFill /> : <CaretRightFill />}
      </h5>
      {visibili.bibite && (
        <div className="bibite-menu">
          {bibite.map((bibita) => (
            <Row key={bibita.id} className="bibita-row">
              <Col className="text-start">{bibita.name}</Col>
              <Col>{bibita.formato}</Col>
              <Col className="bibita-price text-end">{prezzo(bibita.price)}</Col>
            </Row>
          ))}
        </div>
      )}

      <div className="coperto-text">Coperto €1.00</div>
    </div>
  );
}

export default Menu;
