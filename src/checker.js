// =============================================================
// checker.js – die eigentliche "Max-Logik"
// Vergleicht, was der Spieler hat, mit der Zielliste in
// data/accessories.json.
//
// Jede "Familie" hat Stufen, z.B. Talisman → Ring → Artifact.
// Nur die höchste Stufe zählt. Für jede Familie gibt es drei Fälle:
//   - fehlt ganz          → missing
//   - niedrige Stufe da   → upgradable
//   - höchste Stufe da    → complete
// =============================================================

const families = require('../data/accessories.json');

function checkAccessories(ownedIds) {
  const owned = new Set(ownedIds);
  const missing = [];
  const upgradable = [];
  let complete = 0;

  for (const family of families) {
    const tiers = family.tiers;
    const maxTier = tiers[tiers.length - 1];

    // Höchste Stufe suchen, die der Spieler besitzt (-1 = keine)
    let best = -1;
    tiers.forEach((id, index) => {
      if (owned.has(id)) best = index;
    });

    if (best === -1) {
      missing.push({ family: family.name, next: tiers[0], max: maxTier });
    } else if (best < tiers.length - 1) {
      upgradable.push({
        family: family.name,
        have: tiers[best],
        next: tiers[best + 1],
        max: maxTier,
      });
    } else {
      complete++;
    }
  }

  return { total: families.length, complete, missing, upgradable };
}

module.exports = { checkAccessories };
