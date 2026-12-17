# SkyBlock Accesories

Kleine Webseite: Minecraft-Namen eingeben → sehen, welche Accessories im SkyBlock-Profil noch fehlen oder aufgewertet werden können.

## Starten

1. Node.js 18 oder neuer installieren
2. Im Projektordner: `npm install`
3. `.env.example` zu `.env` kopieren und deinen Hypixel-API-Key eintragen
4. `npm run dev` (startet neu, sobald du eine Datei speicherst)
5. Im Browser öffnen: http://localhost:3000

## Aufbau

| Datei | Aufgabe |
|---|---|
| `server.js` | Startet den Server, stellt `/api/check/:name` bereit und verbindet alle Teile |
| `src/mojang.js` | Spielername → UUID |
| `src/hypixel.js` | Profile von Hypixel holen (mit Key und 5-Minuten-Cache) |
| `src/nbt.js` | Inventardaten entpacken (base64 → gzip → NBT → Item-Liste) |
| `src/checker.js` | Vergleich: was der Spieler hat vs. was in der Zielliste steht |
| `src/errors.js` | Hilfsfunktion für Fehler mit HTTP-Statuscode |
| `data/accessories.json` | Zielliste – **nur ein Beispiel mit 5 Familien, bitte erweitern** |
| `public/` | Die Webseite selbst (HTML, CSS, Browser-JavaScript) |

## Zielliste erweitern

In `data/accessories.json` steht jede Accessory-Familie mit ihren Stufen von niedrig nach hoch.
Die Item-IDs findest du in der Hypixel-API unter `https://api.hypixel.net/v2/resources/skyblock/items`
(Feld `id`, Kategorie `ACCESSORY`).
