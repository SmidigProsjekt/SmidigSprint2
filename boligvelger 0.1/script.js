/* ==========================================================
   Shared behaviour for the Boligvelger prototype
   - Apartment data (used by 03, 04 and the 05 overlay)
   - Screen 03: swipe between apartments with ✕ / ❤
   - Screen 04: show the chosen apartment (?id=B-402)
   - Overlays 05 (Slik regner vi) and 08 (Slik fordeles boligene)
   - Sun slider + season toggle (04)
   - Screen 07: ranking, and the order shown on the receipt (09)
   ========================================================== */

/* ---------- Apartment data (from the Figma screens) ---------- */
const apartments = [
  {
    id: "B-402", floor: 4, col: 2, area: 62, bedrooms: 2,
    price: 5450000, save: 610000, market: 6060000,
    broker: 150000, margin: 460000, ahead: 2,
    image: "img/b-402.svg",
    sun: "Kveld", sunText: "Kveldssol på balkong", sunHour: 17,
    view: "Park",
    best: ["save", "area", "floor", "view"],
    tags: ["Størst besparelse", "Størst areal", "Utsikt mot park"]
  },
  {
    id: "A-302", floor: 3, col: 3, area: 58, bedrooms: 2,
    price: 5100000, save: 540000, market: 5640000,
    broker: 140000, margin: 400000, ahead: 0,
    image: "img/a-302.svg",
    sun: "Hele dagen", sunText: "Sol hele dagen", sunHour: 13,
    view: "Gård",
    best: ["sun"],
    tags: ["Mest sol", "Rolig mot gården"]
  },
  {
    id: "C-105", floor: 1, col: 4, area: 54, bedrooms: 2,
    price: 4850000, save: 480000, market: 5330000,
    broker: 130000, margin: 350000, ahead: 1,
    image: "img/c-105.svg",
    sun: "Morgen", sunText: "Morgensol", sunHour: 8,
    view: "Gate",
    best: ["price"],
    tags: ["Lavest pris", "1. etasje: ingen trapper"]
  }
];

/* Helpers */
const kr = (n) => n.toLocaleString("nb-NO").replace(/ /g, " ") + " kr";
const pct = (a) => Math.round((a.save / a.market) * 100);
const findApt = (id) => apartments.find((a) => a.id === id) || apartments[0];
const urlId = new URLSearchParams(location.search).get("id");
let currentApt = findApt(urlId);

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

/* Mini building: 5 floors × 4 units, the apartment highlighted */
function miniBuilding(apt) {
  let cells = "";
  for (let floor = 5; floor >= 1; floor--) {
    for (let col = 1; col <= 4; col++) {
      const on = floor === apt.floor && col === apt.col;
      cells += `<span class="mini-building__unit${on ? " is-on" : ""}"></span>`;
    }
  }
  return cells;
}

/* Detail list used on 03 and 04. Green = best of your favourites */
function detailItems(apt) {
  const items = [
    ["area", "Areal", `${apt.area} m²`],
    ["floor", "Etasje", `${apt.floor}.`],
    ["sun", "Sol", apt.sun],
    ["view", "Utsikt", apt.view]
  ];
  return items.map(([key, label, value]) =>
    `<div class="detail${apt.best.includes(key) ? " is-best" : ""}"><dt>${label}</dt><dd>${value}</dd></div>`
  ).join("");
}

/* ---------- Screen 03 ---------- */
function renderCard(apt) {
  setText("apt-id", `${apt.id} · ${apt.floor}. etasje`);
  setText("apt-price", kr(apt.price));
  setText("apt-meta", `${apt.area} m² · ${apt.bedrooms} soverom · ${apt.sunText}`);
  setText("apt-save", `${kr(apt.save)} · ${pct(apt)} %`);
  setText("apt-market", kr(apt.market));
  setText("apt-counter", `Leilighet ${apartments.indexOf(apt) + 1} av ${apartments.length}`);

  const details = document.getElementById("apt-details");
  if (details) details.innerHTML = detailItems(apt);

  const tags = document.getElementById("apt-tags");
  if (tags) tags.innerHTML = apt.tags.map((t) => `<li>${t}</li>`).join("");

  const photo = document.getElementById("apt-photo");
  if (photo) photo.style.backgroundImage = `url(${apt.image})`;

  const mini = document.getElementById("apt-mini");
  if (mini) mini.innerHTML = miniBuilding(apt);
  setText("apt-mini-label", `${apt.id} · ${apt.floor}. etasje`);

  document.querySelectorAll("[data-detail-link]").forEach((link) => {
    link.href = `leilighet.html?id=${apt.id}`;
  });
}

if (document.getElementById("apt-price")) {
  renderCard(currentApt);
  document.querySelectorAll("[data-next]").forEach((button) => {
    button.addEventListener("click", () => {
      currentApt = apartments[(apartments.indexOf(currentApt) + 1) % apartments.length];
      renderCard(currentApt);
    });
  });
}

/* ---------- Screen 04 ---------- */
const detailPage = document.getElementById("detail-page");
if (detailPage) {
  const apt = currentApt;
  document.title = `Lilleby Hage · ${apt.id}`;
  setText("d-title", `${apt.id} · ${apt.floor}. etasje`);
  setText("d-market", kr(apt.market));
  setText("d-price", kr(apt.price));
  setText("d-save", `${kr(apt.save)} · ${pct(apt)} %`);
  setText("d-broker", kr(apt.broker));
  setText("d-margin", kr(apt.margin));
  setText("d-sun-label", `Sol: ${apt.sun.toLowerCase()}`);
  document.getElementById("d-details").innerHTML =
    `<div class="detail"><dt>Soverom</dt><dd>${apt.bedrooms}</dd></div>` + detailItems(apt);
  document.getElementById("d-tags").innerHTML = apt.tags.map((t) => `<li>${t}</li>`).join("");
  document.getElementById("d-back").href = `velg.html?id=${apt.id}`;
  const dPhoto = document.getElementById("d-photo");
  if (dPhoto) { dPhoto.src = apt.image; dPhoto.alt = `Illustrasjon av stuen i ${apt.id}`; }

  // Links to the other favourites
  document.getElementById("d-others").innerHTML = apartments
    .filter((a) => a !== apt)
    .map((a) => `<a class="other-apt" href="leilighet.html?id=${a.id}">
        <strong>${a.id}</strong><span>${kr(a.price)} · ${a.sunText.toLowerCase()}</span></a>`)
    .join("");

  // Floor plan: mark the favourites, select this one
  document.querySelectorAll(".unit").forEach((unit) => {
    const fav = apartments.find((a) => a.floor === +unit.dataset.floor && a.col === +unit.dataset.col);
    if (fav) {
      unit.dataset.id = fav.id;
      unit.classList.add("is-fav");
      unit.textContent = fav.id;
      unit.setAttribute("aria-label", `${fav.id}, ${fav.floor}. etasje`);
    }
    const selected = unit.dataset.id === apt.id;
    unit.classList.toggle("is-selected", selected);
    unit.setAttribute("aria-pressed", String(selected));

    unit.addEventListener("click", () => {
      if (unit.dataset.id && unit.dataset.id !== apt.id) {
        location.href = `leilighet.html?id=${unit.dataset.id}`;
      }
    });
  });

  // Start the sun slider at this apartment's best sun hour
  const slider = document.getElementById("sun-slider");
  if (slider) slider.value = apt.sunHour;
}

/* ---------- «← Tilbake» → previous screen ---------- */
document.querySelectorAll("[data-back]").forEach((link) => {
  link.addEventListener("click", (e) => {
    if (history.length > 1) {
      e.preventDefault();
      history.back();
    }
  });
});

/* ---------- Overlay 05 · Slik regner vi (uses the current apartment) ---------- */
function regnContent(apt) {
  const perM2 = Math.round(apt.market / apt.area / 10) * 10;
  return `
    <h2 id="overlay-title">Slik regner vi</h2>
    <p class="sheet__lead">Slik kommer vi frem til at du sparer ${kr(apt.save)} på ${apt.id}.</p>
    <ol class="steps">
      <li><span class="steps__num">1</span><div>
        <h3>Markedspris for ${apt.id}</h3>
        <p>Snittprisen for nye leiligheter i området, med lignende etasje og standard, er ${kr(perM2)} per m².</p>
        <p class="calc">${kr(perM2)} × ${apt.area} m² ≈ ${kr(apt.market)}</p></div></li>
      <li><span class="steps__num">2</span><div>
        <h3>Din pris</h3>
        <p>Du kjøper til byggepris: ingen megler og ingen utbyggermargin.</p>
        <p class="calc">${kr(apt.price)}</p></div></li>
      <li><span class="steps__num">3</span><div>
        <h3>Du sparer</h3>
        <p class="calc calc--green">${kr(apt.market)} − ${kr(apt.price)} = ${kr(apt.save)} (${pct(apt)} %)</p>
        <div class="breakdown">
          <p class="breakdown__title">Besparelsen består av</p>
          <div class="breakdown__row"><span>Ingen megler</span><strong>${kr(apt.broker)}</strong></div>
          <div class="breakdown__row"><span>Ingen utbyggermargin</span><strong>${kr(apt.margin)}</strong></div>
        </div></div></li>
    </ol>
    <div class="note note--warm">
      <strong>Kilde</strong>
      <p>Snittpris per m² for nye leiligheter solgt i Lilleby siste 12 måneder. Oppdatert 1.12.2026. Markedsprisen er et anslag, ikke en takst.</p>
      <p><small>Fiktive tall i prototypen.</small></p>
    </div>
    <button class="btn btn-primary btn-block" type="button" data-close>Skjønner</button>`;
}

function fordelingContent() {
  return `
    <h2 id="overlay-title">Slik fordeles boligene</h2>
    <p class="sheet__lead">Likt for alle: den som meldte interesse først, får velge først.</p>
    <ol class="steps">
      <li><span class="steps__num">1</span><div>
        <h3>Du er nr. 12 i køen</h3>
        <p>Regnet fra datoen du meldte interesse, 3. sept. 2026.</p></div></li>
      <li><span class="steps__num">2</span><div>
        <h3>Køplassen gjelder hele prosjektet</h3>
        <p>Det spiller ingen rolle om du sender i dag eller rett før fristen.</p></div></li>
      <li><span class="steps__num">3</span><div>
        <h3>Hvis noen foran deg velger samme leilighet</h3>
        <p>Da går vi videre til din neste favoritt.</p>
        <div class="queue">
          <div><span><strong>Nr. 5</strong><small>Favoritt 1: B-402</small></span><strong>Får B-402</strong></div>
          <div><span><strong>Du, nr. 12</strong><small>Favoritt 1: B-402</small></span><span class="taken">Opptatt</span></div>
          <div><span><strong>Du, nr. 12</strong><small>Favoritt 2: A-302</small></span><span class="gets">Du får A-302 ✓</span></div>
        </div>
        <p class="green-text">Derfor lønner det seg å rangere 2–3 favoritter.</p></div></li>
    </ol>
    <div class="note note--warm">
      <strong>Ingen kan kjøpe seg foran i køen</strong>
      <p>Du får se hvilken leilighet du får før du signerer noe.</p>
    </div>
    <button class="btn btn-primary btn-block" type="button" data-close>Skjønner</button>`;
}

const overlay = document.createElement("div");
overlay.className = "overlay";
overlay.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="overlay-title"></div>`;
document.body.appendChild(overlay);
const sheet = overlay.querySelector(".sheet");
let lastTrigger = null;

function openOverlay(trigger) {
  sheet.innerHTML = trigger.dataset.open === "fordeling" ? fordelingContent() : regnContent(currentApt);
  overlay.classList.add("is-open");
  document.body.style.overflow = "hidden";
  lastTrigger = trigger;
  sheet.querySelector("[data-close]").focus();
}

function closeOverlay() {
  overlay.classList.remove("is-open");
  document.body.style.overflow = "";
  if (lastTrigger) lastTrigger.focus();
}

document.addEventListener("click", (e) => {
  const opener = e.target.closest("[data-open]");
  if (opener) { e.preventDefault(); openOverlay(opener); }
  if (e.target.closest("[data-close]") || e.target === overlay) closeOverlay();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && overlay.classList.contains("is-open")) closeOverlay();
});

/* ---------- 04 · Sun slider + season ---------- */
const sunSlider = document.getElementById("sun-slider");
if (sunSlider) {
  const sunTime = document.getElementById("sun-time");
  const update = () => { sunTime.textContent = `Kl. ${String(sunSlider.value).padStart(2, "0")}:00`; };
  sunSlider.addEventListener("input", update);
  update();

  document.querySelectorAll(".toggle button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".toggle button").forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
      // Shorter sun window in winter
      sunSlider.min = btn.dataset.season === "vinter" ? 9 : 6;
      sunSlider.max = btn.dataset.season === "vinter" ? 16 : 22;
      if (+sunSlider.value > +sunSlider.max) sunSlider.value = sunSlider.max;
      if (+sunSlider.value < +sunSlider.min) sunSlider.value = sunSlider.min;
      update();
    });
  });
}

/* ---------- 07 · Ranking ---------- */
function saveOrder(order) {
  try { sessionStorage.setItem("rangering", JSON.stringify(order)); } catch (e) { /* storage unavailable */ }
}
function loadOrder() {
  try { return JSON.parse(sessionStorage.getItem("rangering")); } catch (e) { return null; }
}

const rankList = document.getElementById("rank-list");
if (rankList) {
  const order = loadOrder() || apartments.map((a) => a.id);

  // Build one row per apartment
  rankList.innerHTML = order.map((id) => {
    const a = findApt(id);
    const ahead = a.ahead === 0
      ? `<span class="ahead ahead--none">Ingen foran deg har denne øverst</span>`
      : `<span class="ahead">${a.ahead} foran deg har denne øverst</span>`;
    return `
      <li class="rank-item" data-id="${a.id}">
        <span class="rank-item__num"></span>
        <div>
          <h3>${a.id}</h3>
          <p>${(a.price / 1e6).toFixed(2).replace(".", ",")} mill · sparer ${a.save.toLocaleString("nb-NO").replace(/\u00a0/g, " ")}</p>
          ${ahead}
        </div>
        <div class="rank-item__moves">
          <button type="button" data-move="up" aria-label="Flytt ${a.id} opp">↑</button>
          <button type="button" data-move="down" aria-label="Flytt ${a.id} ned">↓</button>
        </div>
      </li>`;
  }).join("");

  const refresh = () => {
    const items = [...rankList.children];
    items.forEach((item, i) => {
      item.querySelector(".rank-item__num").textContent = i + 1;
      item.querySelector("[data-move='up']").disabled = i === 0;
      item.querySelector("[data-move='down']").disabled = i === items.length - 1;
    });
    saveOrder(items.map((item) => item.dataset.id));
  };

  rankList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-move]");
    if (!btn) return;
    const item = btn.closest(".rank-item");
    if (btn.dataset.move === "up" && item.previousElementSibling) {
      rankList.insertBefore(item, item.previousElementSibling);
    } else if (btn.dataset.move === "down" && item.nextElementSibling) {
      rankList.insertBefore(item.nextElementSibling, item);
    }
    refresh();
    btn.focus();
  });

  refresh();
}

/* ---------- 09 · Show the ranking that was sent ---------- */
const choiceEl = document.getElementById("ditt-valg");
if (choiceEl) {
  const order = loadOrder();
  if (order) choiceEl.textContent = order.map((id, i) => `${i + 1}. ${id}`).join(" · ");
}

/* ---------- Dine treff (sketch): images on the cards ---------- */
document.querySelectorAll("[data-photo]").forEach((el) => {
  el.style.backgroundImage = `url(${findApt(el.dataset.photo).image})`;
});
