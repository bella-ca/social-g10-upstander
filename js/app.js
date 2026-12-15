(() => {
  "use strict";

  const QUIZ_SECONDS = 20;
  const COUNTRY_SECONDS = 30;
  const RANK_LABEL = { best: "Best housing", middle: "In between", worst: "Worst housing" };
  const RANK_COLOR = { best: "#22c55e", middle: "#f5a524", worst: "#ef4444" };
  const SHAPES = [
    '<svg viewBox="0 0 32 32"><path d="M16 3 30 28H2z"/></svg>',
    '<svg viewBox="0 0 32 32"><path d="M16 1 31 16 16 31 1 16z"/></svg>',
    '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14"/></svg>',
    '<svg viewBox="0 0 32 32"><rect x="3" y="3" width="26" height="26" rx="2"/></svg>',
  ];
  const SHAPE_NAMES = ["Triangle", "Diamond", "Circle", "Square"];

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const state = { score: 0, correct: 0, asked: 0, quizIndex: 0, done: {} };

  /* ---------- Screens ---------- */
  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.toggleAttribute("data-active", s.id === id));
    window.scrollTo(0, 0);
    if (id === "screen-map") drawMap();
  }

  function addScore(points) {
    state.score += points;
    document.querySelectorAll("#quiz-score, .score-mirror").forEach((el) => {
      el.textContent = state.score.toLocaleString();
      const pill = el.closest(".pill-score") || el;
      pill.classList.remove("bump");
      void pill.offsetWidth;
      pill.classList.add("bump");
    });
  }

  /* ---------- Question component ---------- */
  // Renders a timed multiple-choice question into host. Returns a cancel() function.
  function askQuestion(host, item, { seconds, tag, nextLabel, onAnswered, onNext }) {
    host.innerHTML = `
      <div class="q-card">
        ${tag ? `<span class="q-tag">${esc(tag)}</span>` : ""}
        <h2>${esc(item.q)}</h2>
      </div>
      <div class="timer-row">
        <div class="timer" role="presentation"><i></i></div>
        <span class="timer-num" aria-live="off">${seconds}</span>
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

    const bar = $(".timer > i", host);
    const timerBox = $(".timer", host);
    const num = $(".timer-num", host);
    const buttons = [...host.querySelectorAll(".answer")];
    const start = performance.now();
    const total = seconds * 1000;
    let raf = 0;
    let finished = false;

    function tick(now) {
      const left = Math.max(0, total - (now - start));
      bar.style.transform = `scaleX(${left / total})`;
      num.textContent = Math.ceil(left / 1000);
      timerBox.classList.toggle("low", left < 5000);
      if (left <= 0) return reveal(null, 0);
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    function reveal(choice, leftMs) {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      const right = choice === item.correct;
      const points = right ? Math.round(500 + 500 * (leftMs / total)) : 0;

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
      if (points) addScore(points);

      const title = right ? "Correct!" : choice === null ? "Time's up!" : "Not quite";
      const slot = $(".feedback-slot", host);
      slot.innerHTML = `
        <div class="feedback ${right ? "good" : "bad"}">
          <div class="feedback-head"><strong>${title}</strong><span>${right ? "+" + points + " pts" : "Answer: " + esc(item.answers[item.correct])}</span></div>
          <p>${esc(item.blurb)}</p>
          <button class="btn">${esc(nextLabel)} →</button>
        </div>`;
      const next = $(".btn", slot);
      next.addEventListener("click", onNext);
      next.focus({ preventScroll: true });
      slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
      onAnswered && onAnswered(right);
    }

    buttons.forEach((b, i) =>
      b.addEventListener("click", () => reveal(i, Math.max(0, total - (performance.now() - start))))
    );

    return () => {
      finished = true;
      cancelAnimationFrame(raf);
    };
  }

  /* ---------- Round 1: general quiz ---------- */
  function runQuiz() {
    const qs = window.GENERAL_QUESTIONS;
    const i = state.quizIndex;
    $("#quiz-progress").textContent = `${i + 1} / ${qs.length}`;
    askQuestion($("#quiz-host"), qs[i], {
      seconds: QUIZ_SECONDS,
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
          $("#map-loading").textContent = "Couldn't load the map. Use the country buttons below.";
        });
    }
    return mapPromise;
  }

  async function drawMap() {
    renderChips();
    await loadWorld();
    if (!world) return;
    $("#map-loading").hidden = true;

    const wrap = $("#map-wrap");
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    const svg = d3.select("#map").attr("viewBox", `0 0 ${w} ${h}`);
    svg.selectAll("*").remove();

    // Frame the populated world (crop the far south) so pins get more room.
    const frame = { type: "MultiPoint", coordinates: [] };
    for (let lon = -150; lon <= 160; lon += 10) frame.coordinates.push([lon, -40], [lon, 74]);
    const projection = d3.geoNaturalEarth1().fitExtent([[8, 8], [w - 8, h - 8]], frame);
    const path = d3.geoPath(projection);

    svg.append("path").attr("class", "graticule").attr("d", path(d3.geoGraticule10()));

    const byId = Object.fromEntries(window.COUNTRIES.map((c) => [c.id, c]));
    svg
      .append("g")
      .selectAll("path")
      .data(world.features)
      .join("path")
      .attr("class", (f) => "land" + (byId[f.id] ? " hl-" + byId[f.id].rank : ""))
      .attr("d", path)
      .style("cursor", (f) => (byId[f.id] ? "pointer" : null))
      .on("click", (_, f) => byId[f.id] && openCountry(byId[f.id]));

    const r = Math.max(7, Math.min(11, w / 85));
    const showLabels = w >= 620;
    const pins = svg
      .append("g")
      .selectAll("g")
      .data(window.COUNTRIES)
      .join("g")
      .attr("class", (c) => "pin" + (state.done[c.key] ? " done" : ""))
      .attr("transform", (c) => `translate(${projection([c.lon, c.lat])})`)
      .attr("tabindex", 0)
      .attr("role", "button")
      .attr("aria-label", (c) => `${c.name}: ${RANK_LABEL[c.rank]}${state.done[c.key] ? ", explored" : ""}`)
      .on("click", (_, c) => openCountry(c))
      .on("keydown", (e, c) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openCountry(c);
        }
      });

    pins.append("circle").attr("class", "ring").attr("r", r + 4);
    pins.append("circle").attr("class", "head").attr("r", r).attr("fill", (c) => RANK_COLOR[c.rank]);
    pins
      .append("path")
      .attr("class", "tick")
      .attr("d", `M${-r * 0.45},0 L${-r * 0.1},${r * 0.38} L${r * 0.5},${-r * 0.35}`);
    if (showLabels) {
      pins
        .append("text")
        .attr("class", "pin-label")
        .attr("x", r + 6)
        .attr("y", 4)
        .text((c) => c.name);
    }
  }

  function renderChips() {
    const n = Object.keys(state.done).length;
    const total = window.COUNTRIES.length;
    $("#map-progress").textContent = `${n} / ${total} explored`;
    $("#chips").innerHTML = window.COUNTRIES.map(
      (c) =>
        `<button class="chip${state.done[c.key] ? " done" : ""}" data-key="${c.key}"><i class="dot dot-${c.rank}"></i>${c.flag} ${esc(c.name)}</button>`
    ).join("");
    const finish = $("#finish-btn");
    finish.disabled = n === 0;
    finish.textContent = n === total ? "See my results →" : n ? `See my results (${n}/${total} explored)` : "Explore a country first";
  }

  /* ---------- Country sheet ---------- */
  const dialog = $("#country-dialog");
  const sheet = $("#sheet");
  let cancelActive = null;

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
    sheet.scrollTop = 0;
    dialog.scrollTop = 0;
  }

  function askWhy(c) {
    sheet.innerHTML = sheetHead(c) + '<div class="question-host" id="sheet-host"></div>';
    cancelActive = askQuestion($("#sheet-host"), c.why, {
      seconds: COUNTRY_SECONDS,
      tag: `Why is it like this in ${c.name}?`,
      nextLabel: "Back to the map",
      onAnswered(right) {
        state.done[c.key] = { right };
        cancelActive = null;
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
  dialog.addEventListener("close", () => {
    if (cancelActive) cancelActive();
    cancelActive = null;
    drawMap();
  });

  /* ---------- Results ---------- */
  function showResults() {
    $("#final-score").textContent = state.score.toLocaleString();
    const ratio = state.asked ? state.correct / state.asked : 0;
    const msg =
      ratio >= 0.85 ? "Housing expert! 🏆" : ratio >= 0.6 ? "Great work! 🎉" : ratio >= 0.35 ? "Good effort! 👍" : "Now you know more than before! 💡";
    $("#results-line").textContent = `${state.correct} of ${state.asked} correct · ${msg}`;
    show("screen-results");
  }

  /* ---------- QR code ---------- */
  const qrDialog = $("#qr-dialog");
  function showQR() {
    const url = location.origin + location.pathname;
    $("#qr-url").textContent = url;
    const render = () => {
      const qr = window.qrcode(0, "M");
      qr.addData(url);
      qr.make();
      $("#qr").innerHTML = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    };
    if (window.qrcode) render();
    else {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js";
      s.onload = render;
      s.onerror = () => ($("#qr").textContent = "Couldn't load the QR code.");
      document.head.appendChild(s);
    }
    qrDialog.showModal();
  }
  $("#qr-close").addEventListener("click", () => qrDialog.close());
  qrDialog.addEventListener("click", (e) => e.target === qrDialog && qrDialog.close());

  /* ---------- Wiring ---------- */
  function reset() {
    Object.assign(state, { score: 0, correct: 0, asked: 0, quizIndex: 0, done: {} });
    document.querySelectorAll("#quiz-score, .score-mirror").forEach((el) => (el.textContent = "0"));
  }

  $("#start-btn").addEventListener("click", () => {
    reset();
    show("screen-quiz");
    runQuiz();
  });
  $("#qr-btn").addEventListener("click", showQR);
  $("#chips").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (b) openCountry(window.COUNTRIES.find((c) => c.key === b.dataset.key));
  });
  $("#finish-btn").addEventListener("click", showResults);
  $("#again-btn").addEventListener("click", () => show("screen-intro"));

  $("#donate-link").href = window.DONATE[1];
  $("#sources").innerHTML = window.SOURCES.map(
    ([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`
  ).join("");

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if ($("#screen-map").hasAttribute("data-active")) drawMap();
    }, 150);
  });

  loadWorld(); // warm the map while the quiz runs
})();
