// =============================================================
// server.js – Einstiegspunkt
// Startet den Webserver, liefert die Seite aus /public aus und
// stellt die Schnittstelle /api/check/:name bereit.
// =============================================================

require('dotenv').config(); // liest .env und legt die Werte in process.env ab

const path = require('path');
const express = require('express');

const { getUuid } = require('./src/mojang');
const { getProfiles } = require('./src/hypixel');
const { decodeItems } = require('./src/nbt');
const { checkAccessories } = require('./src/checker');
const { httpError } = require('./src/errors');

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.HYPIXEL_API_KEY) {
  console.warn('⚠️  Kein HYPIXEL_API_KEY in .env gefunden – Profilabfragen werden fehlschlagen.');
}

// Alles im Ordner "public" (index.html, style.css, app.js) wird direkt ausgeliefert.
app.use(express.static(path.join(__dirname, 'public')));

// -------------------------------------------------------------
// GET /api/check/:name?profile=Mango
// 1. Name → UUID   2. Profile laden   3. Inventare entpacken
// 4. Mit Zielliste vergleichen   5. Ergebnis als JSON zurück
// -------------------------------------------------------------
app.get('/api/check/:name', async (req, res) => {
  try {
    // 1. Spielername → UUID
    const player = await getUuid(req.params.name);

    // 2. Alle SkyBlock-Profile des Spielers holen
    const profiles = await getProfiles(player.uuid);
    if (profiles.length === 0) {
      throw httpError(404, `${player.name} hat keine SkyBlock-Profile.`);
    }

    // Gewünschtes Profil wählen: per ?profile=…, sonst das aktive, sonst das erste
    const wanted = req.query.profile;
    const profile =
      profiles.find((p) => p.cute_name === wanted) ||
      profiles.find((p) => p.selected) ||
      profiles[0];

    // Die Daten des Spielers liegen unter members[<uuid ohne Bindestriche>]
    const member = profile.members[player.uuid];
    const inventory = member && member.inventory;

    // Fehlt "inventory", hat der Spieler die Inventory-API im Spiel ausgeschaltet.
    if (!inventory) {
      return res.json({
        player: player.name,
        profiles: profiles.map((p) => p.cute_name),
        profile: profile.cute_name,
        inventoryApi: false,
        result: null,
      });
    }

    // 3. Accessory Bag + Inventar entpacken (beide können Accessories enthalten)
    const bagItems = await decodeItems(inventory.bag_contents?.talisman_bag?.data);
    const invItems = await decodeItems(inventory.inv_contents?.data);
    const ownedIds = [...bagItems, ...invItems].map((item) => item.id);

    // 4. Mit der Zielliste vergleichen
    const result = checkAccessories(ownedIds);

    // 5. Antwort an den Browser
    res.json({
      player: player.name,
      profiles: profiles.map((p) => p.cute_name),
      profile: profile.cute_name,
      inventoryApi: true,
      result,
    });
  } catch (err) {
    const status = err.status || 500;
    if (status === 500) console.error(err); // unerwartete Fehler im Terminal anzeigen
    res.status(status).json({ error: err.message || 'Unbekannter Fehler' });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server läuft auf http://localhost:${PORT}`);
});
