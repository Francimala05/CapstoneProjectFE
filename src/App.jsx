import React, { useEffect } from "react";
import "./App.css";
import NavBar from "./components/NavBar";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import HomePage from "./components/HomePage";
import Login from "./components/Login";
import Register from "./components/Registrazione";
import Menu from "./components/Menu";
import Footer from "./components/Footer";
import Sudinoi from "./components/Sudinoi";
import Profilo from "./components/Profilo";
import ScrollToTop from "./components/ScrollToTop";
import BackToTop from "./components/BackToTop";
import Prenotazioni from "./components/Prenotazioni";
import GestioneMenu from "./components/GestioneMenu";
import ProtectedRoute from "./components/ProtectedRoute";
import BarraFluttuante from "./components/BarraFluttuante";
import Prenota from "./components/Prenota";

function App() {
  const location = useLocation();

  // Sveglia subito il backend (piano free: si addormenta da fermo),
  // così quando si apre il menù risponde già.
  useEffect(() => {
    const base = import.meta.env.VITE_API_URL || "http://localhost:8085";
    fetch(`${base}/api/stato-locale`).catch(() => {});
  }, []);

  const showNavBar =
    location.pathname !== "/login" &&
    location.pathname !== "/register" &&
    location.pathname !== "/proprietario";

  const showFooter = showNavBar;

  return (
    <>
      {showNavBar && <NavBar />}

      <ScrollToTop />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/proprietario" element={<Navigate to="/login" replace />} />
        <Route path="/prenota" element={<Prenota />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<HomePage />} />
        {/*UTENTE*/}
        <Route path="/menù" element={<Menu />} />
        <Route path="/sudinoi" element={<Sudinoi />} />
        <Route
          path="/profilo"
          element={
            <ProtectedRoute requiredRole="PROPRIETARIO">
              <Profilo />
            </ProtectedRoute>
          }
        />
        {/*PROPRIETARIO*/}
        <Route
          path="/prenotazioni"
          element={
            <ProtectedRoute requiredRole="PROPRIETARIO">
              <Prenotazioni />
            </ProtectedRoute>
          }
        />
        <Route
          path="/gestione-menu"
          element={
            <ProtectedRoute requiredRole="PROPRIETARIO">
              <GestioneMenu />
            </ProtectedRoute>
          }
        />
      </Routes>
      <BackToTop />
      {showNavBar && <BarraFluttuante />}
      {showFooter && <Footer />}
    </>
  );
}

export default App;
