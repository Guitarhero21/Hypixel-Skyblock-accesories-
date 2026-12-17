// =============================================================
// mojang.js – Spielername → UUID
// Die Mojang-API braucht keinen Key.
// Antwort z.B.: { "id": "28667672039044989b0019b14a2c34d6", "name": "Refraction" }
// =============================================================

const { httpError } = require('./errors');

async function getUuid(name) {
  // Minecraft-Namen: 3–16 Zeichen, nur Buchstaben, Zahlen und _
  if (!/^\w{3,16}$/.test(name)) {
    throw httpError(400, 'Ungültiger Minecraft-Name.');
  }

  const res = await fetch(
    `https://api.mojang.com/users/profiles/minecraft/${encodeURIComponent(name)}`
  );

  if (res.status === 204 || res.status === 404) {
    throw httpError(404, `Spieler "${name}" nicht gefunden.`);
  }
  if (!res.ok) {
    throw httpError(502, `Mojang-API antwortet mit Fehler ${res.status}.`);
  }

  const data = await res.json();
  // uuid ohne Bindestriche – genau so verwendet sie auch Hypixel
  return { uuid: data.id, name: data.name };
}

module.exports = { getUuid };
