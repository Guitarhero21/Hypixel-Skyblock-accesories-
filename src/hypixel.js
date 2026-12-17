// =============================================================
// hypixel.js – alle Anfragen an die Hypixel-API
// Der Key wird im Header "API-Key" mitgeschickt und bleibt so
// auf dem Server (der Browser sieht ihn nie).
// Ein einfacher Cache verhindert, dass wir bei jedem Neuladen
// erneut fragen – wichtig wegen der Rate-Limits.
// =============================================================

const { httpError } = require('./errors');

const API_BASE = 'https://api.hypixel.net/v2';
const CACHE_MS = 5 * 60 * 1000; // 5 Minuten
const cache = new Map(); // uuid → { time, data }

async function getProfiles(uuid) {
  // 1. Steht es noch frisch im Cache?
  const hit = cache.get(uuid);
  if (hit && Date.now() - hit.time < CACHE_MS) {
    return hit.data;
  }

  // 2. Sonst bei Hypixel nachfragen
  const res = await fetch(`${API_BASE}/skyblock/profiles?uuid=${uuid}`, {
    headers: { 'API-Key': process.env.HYPIXEL_API_KEY || '' },
  });

  if (res.status === 403) {
    throw httpError(500, 'API-Key fehlt oder ist ungültig – .env prüfen.');
  }
  if (res.status === 429) {
    throw httpError(429, 'Zu viele Anfragen an Hypixel – bitte kurz warten.');
  }
  if (!res.ok) {
    throw httpError(502, `Hypixel-API antwortet mit Fehler ${res.status}.`);
  }

  const json = await res.json();
  const profiles = json.profiles || []; // null, wenn der Spieler nie SkyBlock gespielt hat

  // 3. Im Cache ablegen
  cache.set(uuid, { time: Date.now(), data: profiles });
  return profiles;
}

module.exports = { getProfiles };
