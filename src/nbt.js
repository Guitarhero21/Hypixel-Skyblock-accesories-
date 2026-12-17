// =============================================================
// nbt.js – Inventardaten entpacken
// Hypixel liefert Inventare als: base64 → gzip → NBT
// prismarine-nbt erkennt gzip selbst und entpackt es.
// Ergebnis: eine einfache Liste wie
//   [{ id: "SPEED_RING", name: "Speed Ring", count: 1 }, …]
// =============================================================

const nbt = require('prismarine-nbt');

async function decodeItems(base64) {
  if (!base64) return []; // z.B. leere oder fehlende Tasche

  const buffer = Buffer.from(base64, 'base64');
  const { parsed } = await nbt.parse(buffer);
  const data = nbt.simplify(parsed); // macht aus dem NBT-Baum normale JS-Objekte

  // Die Items stehen in "i". Leere Slots sind leere Objekte → herausfiltern.
  return (data.i || [])
    .filter((item) => item && item.tag && item.tag.ExtraAttributes)
    .map((item) => ({
      id: item.tag.ExtraAttributes.id, // die SkyBlock-ID, z.B. "SPEED_RING"
      name: stripColors(item.tag.display?.Name) || item.tag.ExtraAttributes.id,
      count: item.Count ?? 1,
    }));
}

// Minecraft-Farbcodes wie "§6" aus Namen entfernen
function stripColors(text) {
  return text ? text.replace(/§./g, '') : '';
}

module.exports = { decodeItems };
