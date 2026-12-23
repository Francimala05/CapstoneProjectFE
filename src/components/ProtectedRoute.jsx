import React from "react";
import { Navigate } from "react-router-dom";
import { getRuolo, getToken } from "../utils/auth";

const ProtectedRoute = ({ children, requiredRole }) => {
  if (!getToken()) {
    return <Navigate to="/login" replace />;
  }
  const ruolo = getRuolo();
  if (!ruolo) {
    return <Navigate to="/login" replace />;
  }
  if (requiredRole && ruolo !== requiredRole) {
    // Utente normale: niente gestionale, torna alla home cliente.
    return <Navigate to="/" replace state={{ messaggio: "Area riservata al proprietario." }} />;
  }
  return children;
};

export default ProtectedRoute;
