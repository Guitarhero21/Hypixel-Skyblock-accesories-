// =============================================================
// errors.js – kleine Hilfsfunktion für Fehler mit HTTP-Statuscode
// So kann server.js dem Browser den passenden Code schicken
// (404 = nicht gefunden, 429 = zu viele Anfragen, …).
// =============================================================

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

module.exports = { httpError };
