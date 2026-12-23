import jwt_decode from "jwt-decode";

export const MESSAGGIO_NON_AUTORIZZATO =
  "Sessione scaduta o accesso non autorizzato. Esci e rientra come proprietario per vedere le prenotazioni.";

export function getToken() {
  return localStorage.getItem("authToken");
}

/** Header Authorization per le chiamate proprietario (da unire agli altri header). */
export function authHeaders(extra = {}) {
  const token = getToken();
  return token ? { ...extra, Authorization: `Bearer ${token}` } : { ...extra };
}

/**
 * Ruolo ricavato dal JWT (non da localStorage "ruolo", che può restare
 * stantio da una sessione precedente o essere modificato a mano).
 * Ritorna "PROPRIETARIO", "USER" o null se manca/scaduto/non valido.
 */
export function getRuolo() {
  const token = getToken();
  if (!token) return null;
  try {
    const decoded = jwt_decode(token);
    if (decoded.exp && decoded.exp * 1000 <= Date.now()) return null;
    const roles = decoded.roles ?? decoded.role ?? decoded.authorities;
    const lista = Array.isArray(roles) ? roles : [roles];
    const normalizzati = lista
      .filter(Boolean)
      .map((r) => String(r).replace(/^ROLE_/, "").toUpperCase());
    if (normalizzati.includes("PROPRIETARIO")) return "PROPRIETARIO";
    return normalizzati[0] || null;
  } catch {
    return null;
  }
}

/** True se il token manca, è illeggibile o la sua scadenza (exp) è passata. */
export function tokenScaduto() {
  const token = getToken();
  if (!token) return true;
  try {
    const decoded = jwt_decode(token);
    return !decoded.exp || decoded.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

/** Pulisce tutti i dati di sessione dal browser. */
export function pulisciSessione() {
  ["authToken", "username", "idUtente", "ruolo", "userData"].forEach((k) =>
    localStorage.removeItem(k)
  );
}

export function isProprietario() {
  return getRuolo() === "PROPRIETARIO";
}

export function isErroreAutorizzazione(status) {
  return status === 401 || status === 403;
}

/** Lancia un errore chiaro se la risposta proprietario è 401/403. */
export async function controllaRispostaProprietario(res) {
  if (isErroreAutorizzazione(res.status)) {
    throw new Error(MESSAGGIO_NON_AUTORIZZATO);
  }
  if (!res.ok) {
    throw new Error((await res.text().catch(() => "")) || `Errore HTTP ${res.status}`);
  }
  return res;
}

/** Salva la sessione pulendo prima eventuali dati di una sessione precedente. */
export function salvaSessione({ token, username, idUtente }) {
  ["authToken", "username", "idUtente", "ruolo", "userData"].forEach((k) =>
    localStorage.removeItem(k)
  );
  if (token) localStorage.setItem("authToken", token);
  if (username) localStorage.setItem("username", username);
  if (idUtente) localStorage.setItem("idUtente", idUtente);
  const ruolo = getRuolo();
  if (ruolo) localStorage.setItem("ruolo", ruolo);
  return ruolo;
}
