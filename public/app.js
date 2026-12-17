// =============================================================
// app.js – läuft im Browser
// Schickt den Namen an UNSEREN Server (/api/check/…) – nie direkt
// an Hypixel, damit der API-Key geheim bleibt – und zeigt das
// Ergebnis an.
// =============================================================

const form = document.getElementById('search-form');
const nameInput = document.getElementById('name-input');
const profileSelect = document.getElementById('profile-select');
const statusEl = document.getElementById('status');
const resultsEl = document.getElementById('results');
const summaryEl = document.getElementById('summary');
const missingList = document.getElementById('missing-list');
const upgradeList = document.getElementById('upgrade-list');

// Wird ein anderer Name eingegeben, gilt die alte Profilauswahl nicht mehr
nameInput.addEventListener('input', () => {
  profileSelect.hidden = true;
  profileSelect.innerHTML = '';
});

// Profilwechsel → sofort neu prüfen
profileSelect.addEventListener('change', () => check());

form.addEventListener('submit', (event) => {
  event.preventDefault(); // verhindert das Neuladen der Seite
  check();
});

async function check() {
  const name = nameInput.value.trim();
  if (!name) return;

  setStatus('Lade Daten …');
  resultsEl.hidden = true;

  // Ist schon ein Profil ausgewählt, schicken wir es mit
  let url = `/api/check/${encodeURIComponent(name)}`;
  if (!profileSelect.hidden && profileSelect.value) {
    url += `?profile=${encodeURIComponent(profileSelect.value)}`;
  }

  try {
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    fillProfileSelect(data.profiles, data.profile);

    if (!data.inventoryApi) {
      setStatus(`${data.player} hat die Inventory-API im Spiel deaktiviert.`, true);
      return;
    }

    setStatus('');
    showResult(data);
  } catch (err) {
    setStatus(err.message || 'Etwas ist schiefgelaufen.', true);
  }
}

// Dropdown mit den Profilnamen füllen (z.B. Mango, Apple …)
function fillProfileSelect(profiles, selected) {
  profileSelect.innerHTML = '';
  for (const name of profiles) {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    option.selected = name === selected;
    profileSelect.appendChild(option);
  }
  profileSelect.hidden = profiles.length < 2;
}

function showResult(data) {
  const r = data.result;
  summaryEl.textContent = `${data.player} (${data.profile}): ${r.complete} von ${r.total} Familien gemaxt`;

  missingList.innerHTML = '';
  for (const entry of r.missing) {
    addItem(missingList, `${entry.family}: zuerst `, entry.next);
  }
  if (r.missing.length === 0) addItem(missingList, 'Nichts – stark!');

  upgradeList.innerHTML = '';
  for (const entry of r.upgradable) {
    addItem(upgradeList, `${entry.family}: ${entry.have} → `, entry.next);
  }
  if (r.upgradable.length === 0) addItem(upgradeList, 'Nichts');

  resultsEl.hidden = false;
}

// Listeneintrag erzeugen. textContent statt innerHTML, damit
// fremde Daten nie als HTML ausgeführt werden.
function addItem(list, text, itemId) {
  const li = document.createElement('li');
  li.textContent = text;
  if (itemId) {
    const span = document.createElement('span');
    span.className = 'item-id';
    span.textContent = itemId;
    li.appendChild(span);
  }
  list.appendChild(li);
}

function setStatus(text, isError = false) {
  statusEl.textContent = text;
  statusEl.className = isError ? 'error' : '';
}
