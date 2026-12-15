(() => {
  "use strict";

  const RANK_LABEL = { best: "Best housing", middle: "In between", worst: "Worst housing" };
  const SHAPES = [
    '<svg viewBox="0 0 32 32"><path d="M16 3 30 28H2z"/></svg>',
    '<svg viewBox="0 0 32 32"><path d="M16 1 31 16 16 31 1 16z"/></svg>',
    '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14"/></svg>',
    '<svg viewBox="0 0 32 32"><rect x="3" y="3" width="26" height="26" rx="2"/></svg>',
  ];
  const SHAPE_NAMES = ["Triangle", "Diamond", "Circle", "Square"];
  // Where each country's name sits next to its marker, so neighbouring labels don't collide
  // or run off the edge. Phones get their own layout.
  const LABEL_SIDE = { mexico: "left", japan: "left" };
  const LABEL_SIDE_SMALL = { mexico: "above", japan: "left", bangladesh: "left" };

  const $ = (sel, root = document) => root.querySelector(sel);
  // Phones have no hover. On iPhone a tap fires mouseenter but never mouseleave, which leaves highlights stuck.
  const canHover = window.matchMedia("(hover: hover)").matches;
  const hover = (key, on) => canHover && setHover(key, on);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const state = { correct: 0, asked: 0, quizIndex: 0, done: {} };

  /* ---------- Screens ---------- */
  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.toggleAttribute("data-active", s.id === id));
    window.scrollTo(0, 0);
    if (id === "screen-map") drawMap();
  }

  /* ---------- Question component ---------- */
  // Renders a multiple-choice question into host. onNext runs when the reader moves on.
  function askQuestion(host, item, { tag, nextLabel, onAnswered, onNext }) {
    host.innerHTML = `
      <div class="q-card">
        ${tag ? `<span class="q-tag">${esc(tag)}</span>` : ""}
        <h2>${esc(item.q)}</h2>
      </div>
      <div class="answers">
        ${item.answers
          .map(
            (a, i) => `
          <button class="answer" data-i="${i}" aria-label="${SHAPE_NAMES[i]}: ${esc(a)}">
            <span class="shape" aria-hidden="true">${SHAPES[i]}</span>
            <span class="label">${esc(a)}</span>
          </button>`
          )
          .join("")}
      </div>
      <div class="feedback-slot" aria-live="polite"></div>`;

    const buttons = [...host.querySelectorAll(".answer")];
    let finished = false;

    function reveal(choice) {
      if (finished) return;
      finished = true;
      const right = choice === item.correct;

      buttons.forEach((b, i) => {
        b.disabled = true;
        if (i === item.correct) {
          b.classList.add("is-right");
          b.insertAdjacentHTML("beforeend", '<span class="mark" aria-hidden="true">✓</span>');
        } else if (i === choice) {
          b.classList.add("is-wrong");
          b.insertAdjacentHTML("beforeend", '<span class="mark" aria-hidden="true">✕</span>');
        } else {
          b.classList.add("dim");
        }
      });

      state.asked += 1;
      if (right) state.correct += 1;

      const slot = $(".feedback-slot", host);
      slot.innerHTML = `
        <div class="feedback ${right ? "good" : "bad"}">
          <div class="feedback-head"><strong>${right ? "Correct!" : "Not quite"}</strong>${
            right ? "" : `<span>Answer: ${esc(item.answers[item.correct])}</span>`
          }</div>
          <p>${esc(item.blurb)}</p>
          <button class="btn">${esc(nextLabel)} →</button>
        </div>`;
      const next = $(".btn", slot);
      next.addEventListener("click", onNext);
      next.focus({ preventScroll: true });
      requestAnimationFrame(() => next.scrollIntoView({ behavior: "smooth", block: "nearest" }));
      onAnswered && onAnswered(right);
    }

    buttons.forEach((b, i) => b.addEventListener("click", () => reveal(i)));
  }

  /* ---------- Round 1: general quiz ---------- */
  function runQuiz() {
    const qs = window.GENERAL_QUESTIONS;
    const i = state.quizIndex;
    window.scrollTo(0, 0);
    $("#quiz-progress").textContent = `Question ${i + 1} of ${qs.length}`;
    askQuestion($("#quiz-host"), qs[i], {
      tag: `Question ${i + 1}`,
      nextLabel: i + 1 < qs.length ? "Next question" : "To the map",
      onNext() {
        state.quizIndex += 1;
        if (state.quizIndex < qs.length) runQuiz();
        else show("screen-map");
      },
    });
  }

  /* ---------- Map ---------- */
  let world = null;
  let mapPromise = null;

  function loadWorld() {
    if (!mapPromise) {
      mapPromise = fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json")
        .then((r) => r.json())
        .then((topo) => {
          world = topojson.feature(topo, topo.objects.countries);
          world.features = world.features.filter((f) => f.id !== "010"); // drop Antarctica
          return world;
        })
        .catch(() => {
          $("#map-loading").textContent = "Couldn't load the map. Check your connection and reload the page.";
        });
    }
    return mapPromise;
  }

  function onKey(e, c) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openCountry(c);
    }
  }

  // Zoom presets. Each box is [west, south, east, north] in degrees.
  const REGIONS = {
    world: null, // whole map; on phones the "world" view zooms to the part with the seven countries
    "world-small": [-128, -4, 148, 66],
    "north-america": [-135, 4, -55, 68],
    africa: [-22, 0, 28, 38],
    asia: [70, 8, 148, 46],
  };
  let region = "world";
  let zoom = null;
  let lastSize = "";

  async function drawMap() {
    renderProgress();
    await loadWorld();
    if (!world) return;
    $("#map-loading").hidden = true;

    const wrap = $("#map-wrap");
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    const svgEl = $("#map");
    const svg = d3.select(svgEl).attr("viewBox", `0 0 ${w} ${h}`);
    svg.selectAll("*").remove();

    // Frame the populated world (crop the far south) so the countries are bigger.
    const frame = { type: "MultiPoint", coordinates: [] };
    for (let lon = -150; lon <= 160; lon += 10) frame.coordinates.push([lon, -40], [lon, 74]);
    const projection = d3.geoNaturalEarth1().fitExtent([[8, 8], [w - 8, h - 8]], frame);
    const path = d3.geoPath(projection);

    // Everything in gLand scales with the zoom; markers and names stay the same size on screen.
    const gLand = svg.append("g");
    gLand.append("path").attr("class", "graticule").attr("d", path(d3.geoGraticule10()));

    const byId = Object.fromEntries(window.COUNTRIES.map((c) => [c.id, c]));
    const other = world.features.filter((f) => !byId[f.id]);
    const hot = world.features.filter((f) => byId[f.id]);

    gLand.append("g").selectAll("path").data(other).join("path").attr("class", "land").attr("d", path);

    // The seven countries: the shape itself is the button.
    gLand
      .append("g")
      .selectAll("path")
      .data(hot)
      .join("path")
      .attr("class", (f) => `land hot ${byId[f.id].rank}${state.done[byId[f.id].key] ? " done" : ""}`)
      .attr("d", path)
      .attr("tabindex", 0)
      .attr("role", "button")
      .attr("aria-label", (f) => `${byId[f.id].name}: ${RANK_LABEL[byId[f.id].rank]}`)
      .on("click", (e, f) => {
        e.stopPropagation();
        openCountry(byId[f.id]);
      })
      .on("keydown", (e, f) => onKey(e, byId[f.id]))
      .on("mouseenter", (_, f) => hover(byId[f.id].key, true))
      .on("mouseleave", (_, f) => hover(byId[f.id].key, false));

    // A marker and name on each country, so small ones like Costa Rica are easy to find and tap.
    const small = w < 620;
    const r = 8;
    const pos = {};
    window.COUNTRIES.forEach((c) => (pos[c.key] = projection([c.lon, c.lat])));
    const marks = svg
      .append("g")
      .selectAll("g")
      .data(window.COUNTRIES)
      .join("g")
      .attr("class", (c) => `mark ${c.rank}${state.done[c.key] ? " done" : ""}`)
      .attr("data-key", (c) => c.key)
      .attr("aria-hidden", "true")
      .on("click", (e, c) => {
        e.stopPropagation();
        openCountry(c);
      })
      .on("mouseenter", (_, c) => hover(c.key, true))
      .on("mouseleave", (_, c) => hover(c.key, false));

    marks.append("circle").attr("class", "hit").attr("r", r + 12);
    marks.append("circle").attr("class", "ring").attr("r", r + 3);
    marks.append("circle").attr("class", "head").attr("r", r);
    marks
      .append("path")
      .attr("class", "tick")
      .attr("d", `M${-r * 0.45},0 L${-r * 0.1},${r * 0.38} L${r * 0.5},${-r * 0.35}`);
    const side = (c) => (small ? LABEL_SIDE_SMALL : LABEL_SIDE)[c.key] || "right";
    marks
      .append("text")
      .attr("class", "map-label")
      .attr("x", (c) => ({ left: -(r + 5), right: r + 5, above: 0 })[side(c)])
      .attr("y", (c) => (side(c) === "above" ? -(r + 6) : 4.5))
      .attr("text-anchor", (c) => ({ left: "end", right: "start", above: "middle" })[side(c)])
      .style("font-size", "13px")
      .text((c) => c.name);

    function apply(t) {
      gLand.attr("transform", t);
      marks.attr("transform", (c) => `translate(${t.apply(pos[c.key])})`);
    }

    // Tapping near a country counts as tapping it, which helps with small ones on phones.
    svg.on("click", (e) => {
      const t = d3.zoomTransform(svgEl);
      const [mx, my] = d3.pointer(e, svgEl);
      let best = null;
      let bestD = small ? 44 : 30;
      window.COUNTRIES.forEach((c) => {
        const [x, y] = t.apply(pos[c.key]);
        const d = Math.hypot(x - mx, y - my);
        if (d < bestD) (best = c), (bestD = d);
      });
      if (best) openCountry(best);
    });

    // Zooming only happens through the region buttons, so swiping still scrolls the page.
    zoom = d3.zoom().scaleExtent([1, 12]).filter(() => false).on("zoom", (e) => apply(e.transform));
    zoom.regionTransform = (name) => {
      const box = REGIONS[name === "world" && small ? "world-small" : name];
      if (!box) return d3.zoomIdentity;
      // Measure points all along the box's edges, because the map's meridians curve.
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const lon = box[0] + ((box[2] - box[0]) * i) / 10;
        const lat = box[1] + ((box[3] - box[1]) * i) / 10;
        pts.push([lon, box[1]], [lon, box[3]], [box[0], lat], [box[2], lat]);
      }
      const xy = pts.map((p) => projection(p));
      const [x0, x1] = d3.extent(xy, (p) => p[0]);
      const [y0, y1] = d3.extent(xy, (p) => p[1]);
      const k = Math.min(12, 0.92 / Math.max((x1 - x0) / w, (y1 - y0) / h));
      return d3.zoomIdentity.translate(w / 2 - (k * (x0 + x1)) / 2, h / 2 - (k * (y0 + y1)) / 2).scale(k);
    };
    svg.call(zoom);

    // Keep the chosen region after a redraw (e.g. closing a popup); recalculate it if the size changed.
    const size = `${w}x${h}`;
    const t = size === lastSize ? d3.zoomTransform(svgEl) : zoom.regionTransform(region);
    lastSize = size;
    svg.call(zoom.transform, t);
  }

  function goToRegion(name) {
    region = name;
    document.querySelectorAll(".region-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.region === name)));
    if (!zoom) return;
    d3.select("#map").transition().duration(700).call(zoom.transform, zoom.regionTransform(name));
  }

  function setHover(key, on) {
    const id = window.COUNTRIES.find((c) => c.key === key).id;
    d3.selectAll("#map .hot").filter((f) => f.id === id).classed("hover", on);
    d3.select(`#map .mark[data-key="${key}"]`).classed("hover", on);
  }

  function renderProgress() {
    const n = Object.keys(state.done).length;
    const total = window.COUNTRIES.length;
    $("#map-progress").textContent = `${n} / ${total} explored`;
    const finish = $("#finish-btn");
    finish.disabled = n === 0;
    finish.textContent = n === total ? "See my results →" : n ? `See my results (${n}/${total} explored)` : "Click a country to start";
  }

  /* ---------- Popups ---------- */
  // Older phone browsers (iOS before 15.4, old Android) don't support <dialog>. Give them a simple stand-in.
  function ensureDialog(d) {
    if (typeof d.showModal === "function") return;
    d.classList.add("dialog-fallback");
    d.showModal = () => {
      d.setAttribute("open", "");
      document.body.classList.add("modal-open");
    };
    d.close = () => {
      if (!d.hasAttribute("open")) return;
      d.removeAttribute("open");
      document.body.classList.remove("modal-open");
      d.dispatchEvent(new Event("close"));
    };
    Object.defineProperty(d, "open", { get: () => d.hasAttribute("open") });
    document.addEventListener("keydown", (e) => e.key === "Escape" && d.close());
  }
  document.querySelectorAll("dialog").forEach(ensureDialog);

  /* ---------- Country sheet ---------- */
  const dialog = $("#country-dialog");
  const sheet = $("#sheet");

  function sheetHead(c) {
    return `
      <div class="sheet-head">
        <span class="sheet-flag" aria-hidden="true">${c.flag}</span>
        <div>
          <h2 id="country-title">${esc(c.name)}</h2>
          <span class="badge ${c.rank}">${RANK_LABEL[c.rank]} · ${esc(c.region)}</span>
        </div>
        <button class="close-x" aria-label="Close" data-close>×</button>
      </div>`;
  }

  function openCountry(c) {
    const answered = state.done[c.key];
    sheet.innerHTML = `
      ${sheetHead(c)}
      <p class="summary">${esc(c.summary)}</p>
      <div class="photos">${c.photos
        .map((p) => `<img src="assets/img/${p}.jpg" alt="Housing in ${esc(c.name)}" loading="lazy">`)
        .join("")}</div>
      <ul class="points">${c.points.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d)}</li>`).join("")}</ul>
      <div class="sheet-cta"><button class="btn" id="why-btn">${answered ? "Read why again" : "But why is it like this? →"}</button></div>`;
    $("#why-btn").addEventListener("click", () => (answered ? showWhy(c) : askWhy(c)));
    if (!dialog.open) dialog.showModal();
    sheet.focus({ preventScroll: true }); // don't start with a focus ring on the close button
    dialog.scrollTop = 0;
  }

  function askWhy(c) {
    sheet.innerHTML = sheetHead(c) + '<div class="question-host" id="sheet-host"></div>';
    askQuestion($("#sheet-host"), c.why, {
      tag: `Why is it like this in ${c.name}?`,
      nextLabel: "Back to the map",
      onAnswered(right) {
        state.done[c.key] = { right };
      },
      onNext: () => dialog.close(),
    });
    dialog.scrollTop = 0;
  }

  function showWhy(c) {
    const right = state.done[c.key].right;
    sheet.innerHTML = `
      ${sheetHead(c)}
      <div class="q-card"><span class="q-tag">${right ? "You got this one" : "The answer"}</span><h2>${esc(c.why.answers[c.why.correct])}</h2></div>
      <div class="feedback ${right ? "good" : "bad"}"><p>${esc(c.why.blurb)}</p><button class="btn" data-close>Back to the map →</button></div>`;
  }

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
  });
  dialog.addEventListener("close", drawMap);

  /* ---------- Results ---------- */
  function showResults() {
    $("#final-correct").textContent = state.correct;
    $("#final-total").textContent = state.asked;
    const ratio = state.asked ? state.correct / state.asked : 0;
    $("#results-line").textContent =
      ratio >= 0.85 ? "Housing expert! 🏆" : ratio >= 0.6 ? "Great work! 🎉" : ratio >= 0.35 ? "Good effort! 👍" : "Now you know more than before! 💡";
    show("screen-results");
  }

  /* ---------- QR code ---------- */
  // The QR code is a fixed image of the live address (assets/qr-code.svg), so it works
  // the same everywhere and doesn't depend on where this page was opened from.
  const qrDialog = $("#qr-dialog");
  $("#qr-btn").addEventListener("click", () => qrDialog.showModal());
  $("#qr-close").addEventListener("click", () => qrDialog.close());
  qrDialog.addEventListener("click", (e) => e.target === qrDialog && qrDialog.close());

  /* ---------- Wiring ---------- */
  $("#start-btn").addEventListener("click", () => {
    Object.assign(state, { correct: 0, asked: 0, quizIndex: 0, done: {} });
    show("screen-quiz");
    runQuiz();
  });
  $("#finish-btn").addEventListener("click", showResults);
  document.querySelectorAll(".region-btn").forEach((b) => b.addEventListener("click", () => goToRegion(b.dataset.region)));
  $("#again-btn").addEventListener("click", () => show("screen-intro"));

  $("#donate-link").href = window.DONATE[1];

  // iPhone Safari fires "resize" whenever its address bar slides in or out while scrolling.
  // Rebuilding the map then would swallow taps, so only redraw when the width really changes.
  let resizeTimer = 0;
  let lastWidth = window.innerWidth;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      if ($("#screen-map").hasAttribute("data-active")) drawMap();
    }, 150);
  });

  loadWorld(); // warm the map while the quiz runs
})();
