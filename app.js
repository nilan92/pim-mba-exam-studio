(function () {
  "use strict";

  const STORAGE_KEY = "pim_exam_studio_v4";
  const LAB_MAP = {
    "hrm-07": { id: "12s", label: "🧪 12S Chain" },
    "hrm-08": { id: "amrd", label: "🧪 A×M×R×D Sim" },
    "hrm-12": { id: "cases", label: "🧪 7 Cases" },
    "mrs-06": { id: "concept", label: "🧪 20-Mk Wire" },
    "mrs-08": { id: "noir", label: "🧪 NOIR Sorter" },
    "mrs-09": { id: "dartboard", label: "🧪 Dartboard & α" },
    "mrs-11": { id: "spss", label: "🧪 SPSS Detective" },
  };

  const STANDALONE_LABS = [
    { id: "amrd", course: "hrm", label: "⚡ A×M×R×D Performance" },
    { id: "12s", course: "hrm", label: "🔗 12S Chain Builder" },
    { id: "cases", course: "hrm", label: "🎯 7 Exam Cases Roulette" },
    { id: "concept", course: "mrs", label: "📐 20-Mk Wire Canvas" },
    { id: "noir", course: "mrs", label: "🏷️ NOIR Scale Sorter" },
    { id: "dartboard", course: "mrs", label: "🎯 Dartboard & α Gate" },
    { id: "spss", course: "mrs", label: "📊 SPSS Detective" },
  ];

  const RANKS = [
    { min: 0, title: "Lv.1 Rookie" },
    { min: 150, title: "Lv.2 Analyst" },
    { min: 400, title: "Lv.3 Strategist" },
    { min: 800, title: "Lv.4 Distinction" },
    { min: 1300, title: "Lv.5 91+ A+ Master" },
  ];

  function defaultState() {
    return {
      course: "hrm",
      mode: "map", // "map" | "cram" | "mission" | "lab" | "papers" | "vault" | "drill"
      theme: "light",
      soundOn: true,
      xp: 0,
      streak: 0,
      awardedKeys: {},
      sprintDone: {},
      sprintOpen: true,
      activeMissionId: { hrm: "hrm-01", mrs: "mrs-01" },
      beatIdx: 0,
      showAudio: false,
      conceptIdx: 0,
      exploredNodes: {},
      trapRevealed: {},
      quizAnswers: {},
      standaloneLabId: "amrd",
      amrd: { a: 8, m: 7, r: 8, d: 7 },
      twelveS: { driverIdx: 0, outcomeIdx: 0, bscIdx: 0 },
      activeCaseIdx: 0,
      caseGuesses: {},
      concept: { hasMed: true, modTarget: "wire" },
      dartQuadrant: "hh",
      cronbachAlpha: 0.78,
      noirIdx: 0,
      noirScore: 0,
      noirAnswered: {},
      activeSpssIdx: 0,
      spssGuesses: {},
      paperQIdx: { hrm: 0, mrs: 0 },
      paperMastered: {},
      blurMode: false,
      vaultTab: "models", // "models" | "cases" | "scholars" | "exclusions"
      vaultQuery: "",
      drillSub: "cards", // "cards" | "blitz" | "clock"
      fcFilter: "all",
      fcPos: 0,
      fcFlipped: false,
      fcStatus: {},
      blitzScope: "all",
      blitzBest: 0,
      blitzActive: false,
      blitzTime: 60,
      blitzHearts: 3,
      blitzCombo: 1,
      blitzScore: 0,
      blitzIdx: 0,
      blitzDeck: [],
      blitzLastResult: null,
      blitzOver: false,
      timerSeconds: 900,
      timerRunning: false,
    };
  }

  let state = loadState();
  let simTimerId = null;
  let blitzTimerId = null;
  let audioCtx = null;

  function loadState() {
    try {
      const raw =
        localStorage.getItem(STORAGE_KEY) ||
        localStorage.getItem("pim_exam_studio_v3") ||
        localStorage.getItem("pim_exam_studio_v2");
      if (!raw) return defaultState();
      return { ...defaultState(), ...JSON.parse(raw), timerRunning: false, blitzActive: false };
    } catch (_) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, timerRunning: false, blitzActive: false }));
    } catch (_) {}
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function highlightTerms(text, keyTerms) {
    let html = esc(text);
    if (!Array.isArray(keyTerms) || !keyTerms.length) return html;
    const sorted = [...keyTerms].filter(Boolean).sort((a, b) => b.length - a.length);
    for (const term of sorted) {
      const safeTerm = esc(term).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (!safeTerm) continue;
      // Avoid replacing inside existing span tags by splitting on tags
      const re = new RegExp(`(${safeTerm})`, "gi");
      html = html
        .split(/(<[^>]+>)/g)
        .map((chunk) => (chunk.startsWith("<") ? chunk : chunk.replace(re, '<span class="blur-term" title="Tap to reveal">$1</span>')))
        .join("");
    }
    return html;
  }

  function getSimple(chapId) {
    return (window.SIMPLE_HRM && window.SIMPLE_HRM[chapId]) || (window.SIMPLE_MRS && window.SIMPLE_MRS[chapId]) || null;
  }

  function getVault(c) {
    return (c || state.course) === "mrs" ? window.VAULT_MRS : window.VAULT_HRM;
  }

  function getVisual(chapId) {
    return typeof window.renderChapterVisual === "function" ? window.renderChapterVisual(chapId) : "";
  }

  function playChime(type) {
    if (!state.soundOn || typeof window === "undefined") return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!audioCtx) audioCtx = new AC();
      const now = audioCtx.currentTime;
      const tone = (freq, start, dur, vol = 0.06) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(vol, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + dur);
      };
      if (type === "good") { tone(523.25, now, 0.12); tone(659.25, now + 0.08, 0.16); }
      else if (type === "bad") { tone(220, now, 0.18, 0.05); }
      else if (type === "win") { tone(523.25, now, 0.14); tone(659.25, now + 0.10, 0.14); tone(783.99, now + 0.20, 0.28); }
    } catch (_) {}
  }

  function launchConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    if (!canvas || typeof canvas.getContext !== "function") return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth || 1200;
    canvas.height = window.innerHeight || 800;
    const colors = ["#d97706", "#0284c7", "#059669", "#eab308", "#e11d48"];
    const pieces = Array.from({ length: 70 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      vx: (Math.random() - 0.5) * 5,
      vy: 3 + Math.random() * 5,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    let frames = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.12; ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size * 0.65); });
      frames += 1;
      if (frames < 85 && typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    tick();
  }

  function awardXP(uniqueKey, amount) {
    if (uniqueKey && state.awardedKeys[uniqueKey]) return false;
    if (uniqueKey) state.awardedKeys[uniqueKey] = true;
    state.xp += amount;
    saveState();
    updateHUD();
    return true;
  }

  function getRankInfo() {
    let cur = RANKS[0], next = RANKS[1];
    for (let i = 0; i < RANKS.length; i++) {
      if (state.xp >= RANKS[i].min) { cur = RANKS[i]; next = RANKS[i + 1] || null; }
    }
    return { cur, next };
  }

  function getCourseData(c) {
    return (c || state.course) === "mrs" ? window.MRS_DATA : window.HRM_DATA;
  }

  function getMissionStars(chap) {
    const items = chap.model?.items || [];
    const seen = state.exploredNodes[chap.id] || [];
    const star1 = items.length > 0 && seen.length >= items.length;
    const star2 = !!state.trapRevealed[chap.id];
    const ans = state.quizAnswers[chap.id] || {};
    const qs = chap.quiz || [];
    const star3 = qs.length > 0 && qs.every((q, idx) => ans[idx] === q.correctIdx);
    return (star1 ? 1 : 0) + (star2 ? 1 : 0) + (star3 ? 1 : 0);
  }

  function getMissionBeats(chap) {
    const beats = ["story", "model"];
    if (LAB_MAP[chap.id]) beats.push("lab");
    beats.push("upgrade", "quiz0", "quiz1");
    return beats;
  }

  function updateHUD() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.documentElement.setAttribute("data-course", state.course);
    document.getElementById("btn-theme").textContent = state.theme === "dark" ? "🌙" : "☀️";
    document.getElementById("btn-sound").textContent = state.soundOn ? "🔊" : "🔇";
    document.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.coursePick === state.course));
    const topMode = ["mission", "lab", "cram"].includes(state.mode) ? "map" : state.mode;
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.mode === topMode));
    const rank = getRankInfo();
    document.getElementById("hud-rank").textContent = rank.cur.title.split(" ")[0];
    document.getElementById("hud-xp").textContent = `${state.xp} XP`;
    document.getElementById("hud-streak").textContent = String(state.streak);
  }

  function starsHTML(count) {
    return `<div class="m-stars">${[0, 1, 2].map((i) => `<span class="${i < count ? "lit" : ""}">★</span>`).join("")}</div>`;
  }

  function bindBlurClicks(root) {
    root.querySelectorAll(".blur-term").forEach((sp) => {
      sp.addEventListener("click", () => sp.classList.toggle("unblurred"));
    });
  }

  // ================= 1. QUEST MAP + 48-HOUR SPRINT =================
  function renderMap() {
    const data = getCourseData();
    const chaps = data.chapters || [];
    const starsList = chaps.map(getMissionStars);
    const totalStars = starsList.reduce((a, b) => a + b, 0);
    const maxStars = chaps.length * 3;
    const completed = starsList.filter((s) => s === 3).length;
    const nextMission = chaps.find((c, idx) => starsList[idx] < 3) || chaps[0];
    const rank = getRankInfo();

    const allBlocks = [...(window.VAULT_HRM?.sprintBlocks || []), ...(window.VAULT_MRS?.sprintBlocks || [])];
    const doneBlocks = allBlocks.filter((b) => state.sprintDone[b.id]).length;

    const sprintHtml = `
      <div class="sprint-banner">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div>
            <span class="hero-eyebrow">🚀 48-HOUR EXAM SPRINT PLAN</span>
            <span style="font-size:14px;font-weight:800;margin-left:8px;">${doneBlocks}/${allBlocks.length} Study Blocks Done</span>
          </div>
          <button class="btn btn-secondary" style="padding:6px 12px;font-size:12px;" id="btn-toggle-sprint">${state.sprintOpen ? "Hide Plan ▲" : "Show 2-Day Plan ▼"}</button>
        </div>
        ${
          state.sprintOpen
            ? `<div class="sprint-grid">
                ${allBlocks
                  .map(
                    (b) => `<div class="sprint-item ${state.sprintDone[b.id] ? "done" : ""}">
                      <div>
                        <div class="sprint-head">
                          <span>${esc(b.day)}</span>
                          <input type="checkbox" class="sprint-check" data-sprint-chk="${esc(b.id)}" ${state.sprintDone[b.id] ? "checked" : ""} aria-label="Mark ${esc(b.title)} complete"/>
                        </div>
                        <div style="font-size:14px;font-weight:800;margin-top:4px;">${esc(b.title)}</div>
                        <div style="font-size:12px;color:var(--muted);margin-top:2px;">${esc(b.items)}</div>
                      </div>
                      <button class="chip-btn" style="align-self:flex-start;padding:5px 11px;font-size:12px;" data-sprint-go="${esc(b.jumpType)}:${esc(b.jumpTarget)}">Start Block →</button>
                    </div>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>
    `;

    const acts = [
      { title: "Act 1 · Start Here (Foundations)", slice: chaps.slice(0, 4) },
      { title: "Act 2 · Core Models (Middle)", slice: chaps.slice(4, 8) },
      { title: "Act 3 · Mastery & Exam Boss", slice: chaps.slice(8, 12) },
    ];

    const actsHtml = acts.map((act) => {
      const doneInAct = act.slice.filter((c) => getMissionStars(c) === 3).length;
      return `
      <section class="act-block">
        <div class="act-header">
          <h2 class="act-title">${esc(act.title)}</h2>
          <span class="act-count">${doneInAct}/${act.slice.length} Complete</span>
        </div>
        <div class="mission-grid">
          ${act.slice.map((c) => {
            const st = getMissionStars(c);
            const isNext = c.id === nextMission.id && st < 3;
            const labInfo = LAB_MAP[c.id];
            const sim = getSimple(c.id);
            return `<button class="mission-card ${st === 3 ? "complete" : isNext ? "current" : ""}" data-open-mission="${esc(c.id)}">
              <div class="m-top">
                <span class="m-num">${st === 3 ? "✓ " + esc(c.num) : esc(c.num)}</span>
                ${labInfo ? `<span class="m-lab-tag">${esc(labInfo.label)}</span>` : isNext ? `<span class="m-lab-tag">▶ Next</span>` : ""}
              </div>
              <div>
                <div class="m-title">${esc(c.title)}</div>
                ${sim ? `<div style="font-size:12px;color:var(--muted);margin-top:4px;">${esc(sim.oneLiner)}</div>` : ""}
              </div>
              ${starsHTML(st)}
            </button>`;
          }).join("")}
        </div>
      </section>`;
    }).join("");

    const simChips = STANDALONE_LABS.map((l) => `<button class="chip-btn" data-open-lab="${l.id}" data-lab-course="${l.course}">${esc(l.label)}</button>`).join("");

    document.getElementById("app-main").innerHTML = `
      <div class="hero-card">
        <div style="flex:1;min-width:250px;">
          <span class="hero-eyebrow">${esc(data.courseTitle)} · ${esc(rank.cur.title)}</span>
          <h1 class="hero-title">Visual &amp; Simple Exam Quest</h1>
          <p class="hero-sub">${completed}/${chaps.length} Missions mastered · ${totalStars}/${maxStars} ★ earned${rank.next ? ` · ${rank.next.min - state.xp} XP to ${rank.next.title}` : " · Max Rank!"}</p>
          <div class="xp-bar"><div class="xp-bar-fill" style="width:${Math.round((totalStars / maxStars) * 100)}%;"></div></div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-secondary" id="btn-open-cram">🖼️ 2-Min Picture Cram</button>
          <button class="btn btn-primary" id="btn-hero-continue">▶ Mission ${esc(nextMission.num)}: ${esc(nextMission.title.slice(0, 22))}${nextMission.title.length > 22 ? "…" : ""}</button>
        </div>
      </div>
      ${sprintHtml}
      ${actsHtml}
      <div class="sim-strip">
        <div class="sim-strip-title">⚡ Jump Straight Into an Interactive Game / Simulator</div>
        <div class="sim-chips">${simChips}</div>
      </div>
    `;

    document.getElementById("btn-hero-continue").addEventListener("click", () => startMission(nextMission.id));
    document.getElementById("btn-open-cram").addEventListener("click", () => { state.mode = "cram"; saveState(); renderAll(); });
    document.getElementById("btn-toggle-sprint").addEventListener("click", () => { state.sprintOpen = !state.sprintOpen; saveState(); renderMap(); });
    document.querySelectorAll("[data-sprint-chk]").forEach((cb) =>
      cb.addEventListener("change", () => {
        const id = cb.dataset.sprintChk;
        state.sprintDone[id] = cb.checked;
        if (cb.checked) { awardXP(`sprint_${id}`, 50); playChime("good"); }
        saveState();
        renderMap();
      })
    );
    document.querySelectorAll("[data-sprint-go]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const [jType, jTarget] = btn.dataset.sprintGo.split(":");
        if (jType === "papers") {
          state.course = jTarget;
          state.mode = "papers";
          saveState();
          renderAll();
        } else {
          state.course = jTarget.startsWith("mrs") ? "mrs" : "hrm";
          startMission(jTarget);
        }
      })
    );
    document.querySelectorAll("[data-open-mission]").forEach((b) => b.addEventListener("click", () => startMission(b.dataset.openMission)));
    document.querySelectorAll("[data-open-lab]").forEach((b) => b.addEventListener("click", () => {
      state.course = b.dataset.labCourse;
      state.standaloneLabId = b.dataset.openLab;
      state.mode = "lab";
      saveState();
      renderAll();
    }));
  }

  // ================= 1B. 2-MINUTE PICTURE CRAM =================
  function renderCram() {
    const data = getCourseData();
    const chaps = data.chapters || [];
    const cards = chaps.map((c) => {
      const sim = getSimple(c.id);
      return `
        <div class="cram-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <span class="hero-eyebrow">MISSION ${esc(c.num)} · ${esc(c.badge)}</span>
              <h2 style="font-size:20px;font-weight:900;margin-top:6px;">${esc(c.title)}</h2>
            </div>
            <button class="btn btn-secondary" style="padding:8px 14px;" data-cram-go="${esc(c.id)}">Practice →</button>
          </div>
          ${sim ? `<div class="one-liner-banner">💡 ${esc(sim.oneLiner)}</div>` : ""}
          ${getVisual(c.id)}
          ${sim?.simpleTrap?.pictureHook ? `<div class="callout-green" style="margin-top:8px;">🧠 Remember the picture: ${esc(sim.simpleTrap.pictureHook)}</div>` : ""}
        </div>
      `;
    }).join("");

    document.getElementById("app-main").innerHTML = `
      <div class="focus-shell">
        <div class="player-rail">
          <button class="btn btn-secondary" style="padding:8px 14px;" id="btn-cram-back">← Back to Map</button>
          <span class="hero-eyebrow">🖼️ 2-MIN VISUAL PICTURE CRAM · ${esc(data.courseTitle)}</span>
        </div>
        <div class="cram-grid">${cards}</div>
      </div>
    `;
    document.getElementById("btn-cram-back").addEventListener("click", () => { state.mode = "map"; saveState(); renderAll(); });
    document.querySelectorAll("[data-cram-go]").forEach((b) => b.addEventListener("click", () => startMission(b.dataset.cramGo)));
  }

  // ================= 2. PAST PAPER DOJO (250-WORD A+ MODEL ANSWERS) =================
  function renderPapers() {
    const vault = getVault();
    const pp = vault?.pastPaper;
    if (!pp) return;
    const qs = pp.questions || [];
    const qIdx = Math.min(state.paperQIdx[state.course] || 0, qs.length - 1);
    const curQ = qs[qIdx];
    const qKey = `${state.course}_q${qIdx}`;
    const isMastered = !!state.paperMastered[qKey];

    const partsHtml = (curQ?.parts || [])
      .map(
        (pt) => `
      <div class="pp-part">
        <span class="hero-eyebrow">${esc(pt.partLabel)} · 10 Marks (250–300w A+ Blueprint)</span>
        <div class="pp-prompt">${esc(pt.prompt)}</div>
        <div class="pp-blocks">
          <div class="pp-row"><div class="pp-label">🎯 1. Sharp Aim &amp; Stance</div><div>${highlightTerms(pt.aim, pt.keyTerms)}</div></div>
          <div class="pp-row"><div class="pp-label">📐 2. Named Model / Theory</div><div>${highlightTerms(pt.theory, pt.keyTerms)}</div></div>
          <div class="pp-row"><div class="pp-label">🏢 3. Case / Local Proof</div><div>${highlightTerms(pt.example, pt.keyTerms)}</div></div>
          <div class="pp-row row-challenge"><div class="pp-label" style="color:var(--red-ink);">⚡ 4. Challenge the Theory (91+ Edge!)</div><div>${highlightTerms(pt.challenge, pt.keyTerms)}</div></div>
          <div class="pp-row row-action"><div class="pp-label" style="color:var(--green-ink);">🔧 5. Concrete Action / IRTOO Fix</div><div>${highlightTerms(pt.action, pt.keyTerms)}</div></div>
        </div>
      </div>`
      )
      .join("");

    const main = document.getElementById("app-main");
    main.innerHTML = `
      <div class="focus-shell ${state.blurMode ? "blur-active" : ""}">
        <div class="player-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
            <div>
              <span class="hero-eyebrow">📝 REAL EXAM ANSWER DOJO</span>
              <h1 class="beat-h1" style="margin-top:8px;">${esc(pp.title)}</h1>
              <p class="beat-sub">${esc(pp.subtitle)}</p>
            </div>
            <button class="btn ${state.blurMode ? "btn-primary" : "btn-secondary"}" id="btn-pp-blur">
              ${state.blurMode ? "👀 Show Key Terms" : "🙈 Blur Key Terms to Self-Test"}
            </button>
          </div>

          <details class="deep-drawer" open>
            <summary>📄 Read the Case Facts (15-Second Cheat Brief)</summary>
            <ul style="padding-left:20px;display:grid;gap:6px;">
              ${(pp.caseBrief || []).map((b) => `<li>${esc(b)}</li>`).join("")}
            </ul>
          </details>

          <div class="concept-pills" style="margin-top:18px;">
            ${qs
              .map(
                (q, i) =>
                  `<button class="c-pill ${i === qIdx ? "active" : state.paperMastered[`${state.course}_q${i}`] ? "seen" : ""}" data-pp-q="${i}">${state.paperMastered[`${state.course}_q${i}`] ? "✓ " : ""}Q${i + 1}: ${esc(q.shortTitle || `Question ${i + 1}`)}</button>`
              )
              .join("")}
          </div>

          ${partsHtml}

          <div class="btn-row">
            <button class="btn ${isMastered ? "btn-green" : "btn-primary"}" id="btn-pp-master">
              ${isMastered ? "✅ Question Mastered (+40 XP Earned)" : "✅ Mark Question Mastered (+40 XP)"}
            </button>
            ${qIdx < qs.length - 1 ? `<button class="btn btn-secondary" id="btn-pp-next">Next Question (Q${qIdx + 2}) →</button>` : ""}
          </div>
        </div>
      </div>
    `;

    bindBlurClicks(main);
    document.getElementById("btn-pp-blur").addEventListener("click", () => { state.blurMode = !state.blurMode; saveState(); renderPapers(); });
    document.querySelectorAll("[data-pp-q]").forEach((b) => b.addEventListener("click", () => { state.paperQIdx[state.course] = Number(b.dataset.ppQ); saveState(); renderPapers(); }));
    document.getElementById("btn-pp-master").addEventListener("click", () => {
      state.paperMastered[qKey] = true;
      awardXP(`pp_${qKey}`, 40);
      playChime("win");
      saveState();
      renderPapers();
    });
    const nx = document.getElementById("btn-pp-next");
    if (nx) nx.addEventListener("click", () => { state.paperQIdx[state.course] = qIdx + 1; saveState(); renderPapers(); });
  }

  // ================= 3. MASTER REFERENCE VAULT =================
  function renderVault() {
    const vault = getVault();
    const courseData = getCourseData();
    const q = (state.vaultQuery || "").trim().toLowerCase();

    let gridHtml = "";
    if (state.vaultTab === "models") {
      const list = (vault?.models || []).filter((m) => !q || `${m.name} ${m.formula} ${m.simpleMeaning} ${m.mnemonic} ${m.examDropIn}`.toLowerCase().includes(q));
      gridHtml = list
        .map(
          (m) => `<div class="vault-card">
            <span class="hero-eyebrow">${esc(m.formula)}</span>
            <h3 style="font-size:17px;font-weight:900;">${esc(m.name)}</h3>
            <p style="font-size:14px;">${highlightTerms(m.simpleMeaning, m.keyTerms)}</p>
            <div class="callout-accent" style="padding:10px 12px;font-size:13px;"><strong>🧠 Hook:</strong> ${highlightTerms(m.mnemonic, m.keyTerms)}</div>
            <div class="insp-tile" style="padding:10px 12px;font-size:13px;border-left:3px solid var(--green);"><strong>✍️ Exam Line:</strong> "${highlightTerms(m.examDropIn, m.keyTerms)}"</div>
          </div>`
        )
        .join("");
    } else if (state.vaultTab === "cases") {
      let caseCards = [];
      if (state.course === "hrm") {
        caseCards = (courseData?.cases || []).map((c) => ({
          name: c.name,
          tag: c.chapter,
          story: c.symptomClue,
          use: `Model: ${c.bestModel} · Fix: ${c.irtooSkeleton?.O2 || c.diagnosis}`,
        }));
        caseCards.push({
          name: "Telekom Malaysia Berhad (2020 Past Paper)",
          tag: "Past Exam Case",
          story: "Former state telecom monopoly hit by rivals + Khazanah GLC Transformation; 80% MAPS2 KPIs + 20% 360° behavior; weak past leadership buy-in.",
          use: "Apply 7G (strong GLOW/GUARD, weak GLUE), Ulrich Change Agent, 9-Box potential trap, and Appraisal Biases.",
        });
      } else {
        caseCards = (vault?.cases || []).map((c) => ({ name: c.name, tag: c.chapter, story: c.story, use: c.examUse }));
      }
      const filtered = caseCards.filter((c) => !q || `${c.name} ${c.tag} ${c.story} ${c.use}`.toLowerCase().includes(q));
      gridHtml = filtered
        .map(
          (c) => `<div class="vault-card">
            <span class="hero-eyebrow">${esc(c.tag)}</span>
            <h3 style="font-size:17px;font-weight:900;">${esc(c.name)}</h3>
            <p style="font-size:14px;">${esc(c.story)}</p>
            <div class="callout-green" style="margin-top:auto;padding:10px 12px;font-size:13px;">🎯 ${esc(c.use)}</div>
          </div>`
        )
        .join("");
    } else if (state.vaultTab === "scholars") {
      const list = (vault?.scholars || []).filter((s) => !q || `${s.name} ${s.whatTheySaid} ${s.whenToDrop}`.toLowerCase().includes(q));
      gridHtml = list
        .map(
          (s) => `<div class="vault-card">
            <h3 style="font-size:17px;font-weight:900;color:var(--accent-ink);">${esc(s.name)}</h3>
            <p style="font-size:14px;font-weight:600;">${highlightTerms(s.whatTheySaid, [s.name])}</p>
            <div class="insp-tile" style="margin-top:auto;padding:9px 12px;font-size:13px;"><strong>Drop when:</strong> ${esc(s.whenToDrop)}</div>
          </div>`
        )
        .join("");
    } else {
      const list = (vault?.exclusions || []).filter((e) => !q || `${e.topic} ${e.rule}`.toLowerCase().includes(q));
      gridHtml = list
        .map(
          (e) => `<div class="vault-card excl">
            <span class="insp-tag" style="color:var(--red-ink);">🚫 DO NOT WASTE TIME STUDYING</span>
            <h3 style="font-size:17px;font-weight:900;color:var(--red-ink);">${esc(e.topic)}</h3>
            <p style="font-size:14px;font-weight:600;color:var(--ink);">${esc(e.rule)}</p>
          </div>`
        )
        .join("");
    }

    const main = document.getElementById("app-main");
    main.innerHTML = `
      <div class="${state.blurMode ? "blur-active" : ""}">
        <div class="hero-card" style="margin-bottom:18px;">
          <div>
            <span class="hero-eyebrow">📚 100% SYLLABUS MASTER VAULT · ${esc(courseData.courseTitle)}</span>
            <h1 class="hero-title">Everything You Need in One Searchable Place</h1>
          </div>
          <button class="btn ${state.blurMode ? "btn-primary" : "btn-secondary"}" id="btn-vault-blur">
            ${state.blurMode ? "👀 Unblur Terms" : "🙈 Blur Keywords to Self-Test"}
          </button>
        </div>

        <div class="vault-controls">
          <input id="inp-vault-search" class="vault-search" type="search" value="${esc(state.vaultQuery)}" placeholder="Search any model, scholar, case, or formula..." />
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${[
              ["models", "📐 Models & Formulas"],
              ["cases", "🏢 All Exam Cases"],
              ["scholars", "🎓 Scholars"],
              ["exclusions", "🚫 Do NOT Study"],
            ]
              .map(([k, lbl]) => `<button class="c-pill ${state.vaultTab === k ? "active" : ""}" data-vtab="${k}">${lbl}</button>`)
              .join("")}
          </div>
        </div>

        <div class="vault-grid">${gridHtml || `<div class="vault-card">No matches found for "${esc(state.vaultQuery)}".</div>`}</div>
      </div>
    `;

    bindBlurClicks(main);
    document.getElementById("btn-vault-blur").addEventListener("click", () => { state.blurMode = !state.blurMode; saveState(); renderVault(); });
    const inp = document.getElementById("inp-vault-search");
    inp.addEventListener("input", () => { state.vaultQuery = inp.value; renderVault(); document.getElementById("inp-vault-search")?.focus(); });
    document.querySelectorAll("[data-vtab]").forEach((b) => b.addEventListener("click", () => { state.vaultTab = b.dataset.vtab; saveState(); renderVault(); }));
  }

  function startMission(chapId) {
    state.activeMissionId[state.course] = chapId;
    state.beatIdx = 0;
    state.conceptIdx = 0;
    state.showAudio = false;
    state.mode = "mission";
    saveState();
    renderAll();
  }

  // ================= 4. VISUAL-FIRST MISSION PLAYER =================
  function renderMission() {
    const data = getCourseData();
    const chaps = data.chapters || [];
    const chap = chaps.find((c) => c.id === state.activeMissionId[state.course]) || chaps[0];
    const sim = getSimple(chap.id);
    const beats = getMissionBeats(chap);
    const isCompleteScreen = state.beatIdx >= beats.length;
    const curBeat = beats[Math.min(state.beatIdx, beats.length - 1)];

    const railHtml = `
      <div class="player-rail">
        <button class="btn btn-secondary" style="padding:8px 14px;" id="btn-back-map">← Map</button>
        <div class="beat-segments">
          ${beats.map((bt, idx) => `<button class="beat-seg ${isCompleteScreen || idx < state.beatIdx ? "done" : idx === state.beatIdx ? "active" : ""}" data-jump-beat="${idx}" title="${esc(bt)}"></button>`).join("")}
        </div>
        <button class="btn btn-secondary" style="padding:8px 13px;" id="btn-toggle-audio">${state.showAudio ? "🎧 Hide" : "🎧 Listen"}</button>
      </div>
      ${state.showAudio ? `<div class="audio-drawer"><span style="font-size:13px;font-weight:800;">Voice:</span><audio controls src="${esc(chap.audioSrc)}"></audio></div>` : ""}
    `;

    let bodyHtml = "";
    if (isCompleteScreen) {
      const st = getMissionStars(chap);
      const nextChap = chaps[chaps.findIndex((c) => c.id === chap.id) + 1];
      bodyHtml = `
        <div class="player-card" style="text-align:center;">
          <div style="font-size:44px;margin-bottom:6px;">🎉</div>
          <span class="hero-eyebrow">MISSION ${esc(chap.num)} COMPLETE</span>
          <h1 class="beat-h1" style="margin-top:10px;">${esc(chap.title)}</h1>
          <div style="font-size:34px;letter-spacing:6px;margin:14px 0;">
            ${[0, 1, 2].map((i) => `<span style="color:${i < st ? "var(--gold)" : "var(--border)"};">★</span>`).join("")}
          </div>
          <p class="beat-sub">${st === 3 ? "Full 3/3 Stars! Locked cleanly into memory." : `Got ${st}/3 Stars!`}</p>
          <div class="btn-row" style="justify-content:center;margin-top:22px;">
            <button class="btn btn-secondary" id="btn-fin-map">Back to Map</button>
            ${nextChap ? `<button class="btn btn-primary" id="btn-fin-next">▶ Next Mission (${esc(nextChap.num)}) →</button>` : ""}
          </div>
        </div>
      `;
    } else if (curBeat === "story") {
      const bulletsHtml = (sim?.bullets || []).map((b) =>
        `<div class="micro-card"><div class="micro-icon">${esc(b.icon)}</div><div class="micro-title">${esc(b.title)}</div><div class="micro-text">${esc(b.text)}</div></div>`
      ).join("");
      bodyHtml = `
        <div class="player-card">
          <div class="beat-kicker">STEP 1 · THE BIG PICTURE (${esc(chap.num)}/12)</div>
          <h1 class="beat-h1">${esc(chap.title)}</h1>
          ${sim ? `<div class="one-liner-banner">💡 ${esc(sim.oneLiner)}</div>` : ""}
          ${getVisual(chap.id)}
          ${bulletsHtml ? `<div class="three-bullets">${bulletsHtml}</div>` : ""}
          ${sim ? `<div class="insp-tile" style="margin-top:10px;"><div class="insp-tag">Quick Story in Everyday Words</div><div>${esc(sim.everydayStory)}</div></div>` : ""}
          <div class="callout-green">🎯 ${esc(sim ? sim.examAction : chap.story?.takeaway)}</div>
          <details class="deep-drawer">
            <summary>📚 Want the full textbook story &amp; scholar names?</summary>
            <div style="display:grid;gap:10px;">
              <strong>${esc(chap.story?.headline)}</strong>
              ${(chap.story?.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("")}
            </div>
          </details>
          <div class="btn-row" style="justify-content:flex-end;">
            <button class="btn btn-primary" id="btn-story-next">Got the Picture · Next (+15 XP) →</button>
          </div>
        </div>
      `;
    } else if (curBeat === "model") {
      const items = chap.model?.items || [];
      const cIdx = Math.min(state.conceptIdx, items.length - 1);
      const item = items[cIdx];
      if (item && !(state.exploredNodes[chap.id] || []).includes(item.id)) {
        state.exploredNodes[chap.id] = [...(state.exploredNodes[chap.id] || []), item.id];
        awardXP(`node_${chap.id}_${item.id}`, 5);
      }
      const seen = state.exploredNodes[chap.id] || [];
      const sNode = sim?.simpleNodes?.[item?.id];
      const isLast = cIdx >= items.length - 1;

      bodyHtml = `
        <div class="player-card">
          <div class="beat-kicker">STEP 2 · ONE PIECE AT A TIME (${cIdx + 1}/${items.length})</div>
          <h1 class="beat-h1">${esc(chap.model?.title)}</h1>
          <div class="concept-pills">
            ${items.map((it, i) => `<button class="c-pill ${i === cIdx ? "active" : seen.includes(it.id) ? "seen" : ""}" data-concept-pick="${i}">${seen.includes(it.id) ? "✓ " : ""}${esc(it.code)}</button>`).join("")}
          </div>
          ${
            item
              ? `<div class="concept-focus">
                  <div style="font-size:20px;font-weight:900;">${esc(item.code)} · ${esc(item.label)}</div>
                  <div class="insp-tile"><div class="insp-tag">💡 In Simple Words</div><div style="font-size:16px;font-weight:700;">${esc(sNode ? sNode.simpleLine : item.plainEnglish)}</div></div>
                  ${sNode ? `<div class="insp-tile"><div class="insp-tag">🧠 Think of It Like...</div><div style="font-size:15px;">${esc(sNode.analogy)}</div></div>` : ""}
                  <div class="insp-tile" style="border-left:4px solid var(--green);"><div class="insp-tag" style="color:var(--green-ink);">✍️ Easy Sentence for Your Exam</div><div style="font-weight:700;">"${esc(sNode ? sNode.quickExam : item.examLine)}"</div></div>
                  <details class="deep-drawer" style="margin-top:4px;background:var(--surface);">
                    <summary>📚 Full Case Story &amp; Academic Wording</summary>
                    <p style="margin-bottom:8px;"><strong>Full Meaning:</strong> ${esc(item.plainEnglish)}</p>
                    <p style="margin-bottom:8px;"><strong>Real Case:</strong> ${esc(item.example)}</p>
                    <p><strong>Formal Exam Line:</strong> "${esc(item.examLine)}"</p>
                  </details>
                </div>`
              : ""
          }
          <div class="btn-row">
            <button class="btn btn-secondary" id="btn-c-prev">${cIdx > 0 ? "← Prev Piece" : "← Big Picture"}</button>
            <button class="btn btn-primary" id="btn-c-next">${isLast ? "All Pieces Unlocked · Next →" : `Next Piece (${cIdx + 2}/${items.length}) →`}</button>
          </div>
        </div>
      `;
    } else if (curBeat === "lab") {
      bodyHtml = `
        <div class="player-card">
          <div class="beat-kicker">STEP 3 · PLAY TO LOCK IT IN</div>
          <div id="embedded-lab-root"></div>
          <div class="btn-row">
            <button class="btn btn-secondary" id="btn-lab-prev">← Concepts</button>
            <button class="btn btn-primary" id="btn-lab-next">Done Playing · Continue (+20 XP) →</button>
          </div>
        </div>
      `;
    } else if (curBeat === "upgrade") {
      const up = chap.upgrade || {};
      const sTrap = sim?.simpleTrap;
      const rev = !!state.trapRevealed[chap.id];
      bodyHtml = `
        <div class="player-card">
          <div class="beat-kicker">DON'T FALL FOR THIS EXAM TRAP</div>
          <h1 class="beat-h1">${esc(up.trapTitle)}</h1>
          <div class="callout-red" style="margin-top:14px;">
            <div class="insp-tag" style="color:var(--red-ink);">❌ Don't Write This (Gets a B-)</div>
            <p style="font-size:16px;font-weight:700;">${esc(sTrap ? sTrap.dontWrite : up.averageAnswer)}</p>
          </div>
          ${
            !rev
              ? `<div style="text-align:center;margin:22px 0;">
                  <button class="btn btn-green" style="padding:14px 24px;font-size:15px;" id="btn-reveal-aplus">⚡ Show Me What Gets 91+ A+ (+25 XP)</button>
                </div>`
              : `<div class="callout-green" style="margin-top:14px;">
                  <div class="insp-tag" style="color:var(--green-ink);">✅ Write These Instead (Gets 91+ A+)</div>
                  ${sTrap ? `<ul style="padding-left:20px;display:grid;gap:6px;margin-top:4px;">${sTrap.writeInstead.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>` : `<p>${esc(up.aPlusAnswer)}</p>`}
                </div>
                <div class="callout-accent" style="margin-top:12px;">
                  <div class="insp-tag" style="color:var(--accent-ink);">🧠 Picture to Remember Forever</div>
                  <p style="font-size:16px;font-weight:800;">${esc(sTrap ? sTrap.pictureHook : up.memoryHook)}</p>
                </div>
                <details class="deep-drawer">
                  <summary>📚 Full Academic Answer, Radar Warning &amp; Exclusions</summary>
                  <p style="margin-bottom:8px;"><strong>Detailed B- Answer:</strong> ${esc(up.averageAnswer)}</p>
                  <p style="margin-bottom:8px;"><strong>Detailed A+ Critique:</strong> ${esc(up.aPlusAnswer)}</p>
                  <p><strong>🚨 Lecturer Radar:</strong> ${esc(up.radarAlert)}</p>
                </details>`
          }
          <div class="btn-row">
            <button class="btn btn-secondary" id="btn-up-prev">← Back</button>
            <button class="btn btn-primary" id="btn-up-next">Test Myself (2 Qs) →</button>
          </div>
        </div>
      `;
    } else if (curBeat === "quiz0" || curBeat === "quiz1") {
      const qi = curBeat === "quiz0" ? 0 : 1;
      const q = (chap.quiz || [])[qi];
      const ans = (state.quizAnswers[chap.id] || {})[qi];
      const answered = ans !== undefined;
      bodyHtml = `
        <div class="player-card">
          <div class="beat-kicker">QUICK MEMORY TEST · QUESTION ${qi + 1} OF 2</div>
          <h1 class="beat-h1" style="font-size:21px;">${esc(q?.question)}</h1>
          <div class="opt-list">
            ${(q?.options || []).map((opt, oi) => {
              let cls = "opt-btn";
              if (answered) { if (oi === q.correctIdx) cls += " correct"; else if (oi === ans) cls += " wrong"; }
              return `<button class="${cls}" ${answered ? "disabled" : ""} data-mq-opt="${oi}">${String.fromCharCode(65 + oi)}. ${esc(opt)}</button>`;
            }).join("")}
          </div>
          ${answered ? `<div class="callout-accent" style="margin-top:16px;"><strong>${ans === q.correctIdx ? "✅ Yes! (+30 XP)" : "💡 Good catch:"}</strong> ${esc(q.explanation)}</div>` : ""}
          <div class="btn-row">
            <button class="btn btn-secondary" id="btn-q-prev">← Back</button>
            ${answered ? `<button class="btn btn-primary" id="btn-q-next">${qi === 0 ? "Question 2 →" : "Finish Mission 🎉"}</button>` : `<span style="font-size:13px;color:var(--muted);">Tap an answer above</span>`}
          </div>
        </div>
      `;
    }

    document.getElementById("app-main").innerHTML = `<div class="focus-shell">${railHtml}${bodyHtml}</div>`;

    document.getElementById("btn-back-map").addEventListener("click", () => { state.mode = "map"; saveState(); renderAll(); });
    document.getElementById("btn-toggle-audio").addEventListener("click", () => { state.showAudio = !state.showAudio; saveState(); renderMission(); });
    document.querySelectorAll("[data-jump-beat]").forEach((b) => b.addEventListener("click", () => { state.beatIdx = Number(b.dataset.jumpBeat); saveState(); renderMission(); }));

    if (isCompleteScreen) {
      document.getElementById("btn-fin-map").addEventListener("click", () => { state.mode = "map"; saveState(); renderAll(); });
      const nextBtn = document.getElementById("btn-fin-next");
      if (nextBtn) {
        const nextChap = chaps[chaps.findIndex((c) => c.id === chap.id) + 1];
        nextBtn.addEventListener("click", () => startMission(nextChap.id));
      }
    } else if (curBeat === "story") {
      document.getElementById("btn-story-next").addEventListener("click", () => { awardXP(`story_${chap.id}`, 15); playChime("good"); state.beatIdx += 1; saveState(); renderMission(); });
    } else if (curBeat === "model") {
      const items = chap.model?.items || [];
      document.querySelectorAll("[data-concept-pick]").forEach((b) => b.addEventListener("click", () => { state.conceptIdx = Number(b.dataset.conceptPick); saveState(); renderMission(); }));
      document.getElementById("btn-c-prev").addEventListener("click", () => { if (state.conceptIdx > 0) state.conceptIdx -= 1; else state.beatIdx -= 1; saveState(); renderMission(); });
      document.getElementById("btn-c-next").addEventListener("click", () => { if (state.conceptIdx < items.length - 1) state.conceptIdx += 1; else { playChime("good"); state.beatIdx += 1; } saveState(); renderMission(); });
    } else if (curBeat === "lab") {
      renderLabById(LAB_MAP[chap.id].id, document.getElementById("embedded-lab-root"));
      document.getElementById("btn-lab-prev").addEventListener("click", () => { state.beatIdx -= 1; saveState(); renderMission(); });
      document.getElementById("btn-lab-next").addEventListener("click", () => { awardXP(`lab_${chap.id}`, 20); playChime("good"); state.beatIdx += 1; saveState(); renderMission(); });
    } else if (curBeat === "upgrade") {
      const revBtn = document.getElementById("btn-reveal-aplus");
      if (revBtn) revBtn.addEventListener("click", () => { state.trapRevealed[chap.id] = true; awardXP(`trap_${chap.id}`, 25); playChime("good"); saveState(); renderMission(); });
      document.getElementById("btn-up-prev").addEventListener("click", () => { state.beatIdx -= 1; saveState(); renderMission(); });
      document.getElementById("btn-up-next").addEventListener("click", () => { if (!state.trapRevealed[chap.id]) state.trapRevealed[chap.id] = true; state.beatIdx += 1; saveState(); renderMission(); });
    } else if (curBeat === "quiz0" || curBeat === "quiz1") {
      const qi = curBeat === "quiz0" ? 0 : 1;
      const q = (chap.quiz || [])[qi];
      document.querySelectorAll("[data-mq-opt]").forEach((b) => b.addEventListener("click", () => {
        const oi = Number(b.dataset.mqOpt);
        state.quizAnswers[chap.id] = state.quizAnswers[chap.id] || {};
        state.quizAnswers[chap.id][qi] = oi;
        if (oi === q.correctIdx) { state.streak += 1; awardXP(`quiz_${chap.id}_${qi}`, 30); playChime("good"); }
        else { state.streak = 0; playChime("bad"); }
        saveState(); updateHUD(); renderMission();
      }));
      document.getElementById("btn-q-prev").addEventListener("click", () => { state.beatIdx -= 1; saveState(); renderMission(); });
      const qNext = document.getElementById("btn-q-next");
      if (qNext) qNext.addEventListener("click", () => { state.beatIdx += 1; saveState(); if (state.beatIdx >= beats.length) { playChime("win"); launchConfetti(); } renderMission(); });
    }
  }

  // ================= 5. STANDALONE LABS =================
  function renderStandaloneLab() {
    document.getElementById("app-main").innerHTML = `
      <div class="focus-shell">
        <div class="player-rail">
          <button class="btn btn-secondary" style="padding:8px 14px;" id="btn-lab-home">← Quest Map</button>
          <div style="font-size:13px;font-weight:800;color:var(--muted);">Interactive Exam Simulator</div>
        </div>
        <div class="player-card"><div id="standalone-lab-root"></div></div>
      </div>
    `;
    document.getElementById("btn-lab-home").addEventListener("click", () => { state.mode = "map"; saveState(); renderAll(); });
    renderLabById(state.standaloneLabId, document.getElementById("standalone-lab-root"));
  }

  function renderLabById(labId, container) {
    if (labId === "amrd") renderLabAMRD(container);
    else if (labId === "12s") renderLab12S(container);
    else if (labId === "cases") renderLabCases(container);
    else if (labId === "concept") renderLabConcept(container);
    else if (labId === "noir") renderLabNOIR(container);
    else if (labId === "dartboard") renderLabDartboard(container);
    else renderLabSPSS(container);
  }

  function renderLabAMRD(el) {
    const { a, m, r, d } = state.amrd;
    const score = Math.round((a * m * r * d) / 100);
    const zeros = [["Ability (A)", a], ["Motivation (M)", m], ["Role Clarity (R)", r], ["Direction (D)", d]].filter((x) => x[1] === 0);
    const diag = zeros.length ? `ZERO WIPEOUT! ${zeros[0][0]} = 0 drops total performance to 0%. Paying for training never fixes missing clarity or boss support!` : score < 25 ? "One weak link slows the whole machine down. Fix the lowest bar first." : "All 4 gears spinning together nicely!";
    const circ = 2 * Math.PI * 56, off = circ - (score / 100) * circ;
    el.innerHTML = `
      <h2 class="beat-h1" style="font-size:22px;">Why P = A × M × R × D Breaks on One Zero</h2>
      <p class="beat-sub">Slide any factor to 0 and watch the whole engine drop to zero.</p>
      <div class="lab-split">
        <div>
          ${[["a", "Ability (Can do it)", a], ["m", "Motivation (Wants to)", m], ["r", "Role Clarity (Knows how)", r], ["d", "Boss Support & Tools", d]]
            .map(([k, lbl, v]) => `<div class="slider-box"><div class="slider-lbl"><span>${lbl}</span><span style="font-family:var(--font-mono);color:var(--accent);">${v}/10</span></div><input type="range" min="0" max="10" value="${v}" data-amrd="${k}"/></div>`).join("")}
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
            <button class="chip-btn" data-pre="9,8,0,8">Clarity=0 Trap</button>
            <button class="chip-btn" data-pre="9,7,8,2">Weak Boss (2)</button>
            <button class="chip-btn" data-pre="8,8,8,8">Balanced</button>
          </div>
        </div>
        <div class="gauge-card">
          <svg width="144" height="144" viewBox="0 0 144 144">
            <circle cx="72" cy="72" r="56" fill="none" stroke="var(--border)" stroke-width="12"/>
            <circle cx="72" cy="72" r="56" fill="none" stroke="${score === 0 ? "var(--red)" : "var(--accent)"}" stroke-width="12"
              stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" stroke-linecap="round" transform="rotate(-90 72 72)"/>
            <text x="72" y="78" text-anchor="middle" fill="var(--ink)" font-size="26" font-weight="900" font-family="var(--font-mono)">${score}%</text>
          </svg>
          <div style="font-family:var(--font-mono);font-size:13px;font-weight:800;margin-top:4px;">${a} × ${m} × ${r} × ${d} ÷ 100 = ${score}%</div>
          <div class="insp-tile" style="margin-top:12px;text-align:left;border-left:4px solid ${score === 0 ? "var(--red)" : "var(--green)"};">${esc(diag)}</div>
        </div>
      </div>
    `;
    el.querySelectorAll("[data-amrd]").forEach((i) => i.addEventListener("input", () => { state.amrd[i.dataset.amrd] = Number(i.value); saveState(); renderLabAMRD(el); }));
    el.querySelectorAll("[data-pre]").forEach((b) => b.addEventListener("click", () => { const [pa, pm, pr, pd] = b.dataset.pre.split(",").map(Number); state.amrd = { a: pa, m: pm, r: pr, d: pd }; saveState(); renderLabAMRD(el); }));
  }

  function renderLab12S(el) {
    const t = window.HRM_DATA.twelveS;
    const dr = t.drivers[state.twelveS.driverIdx] || t.drivers[0], out = t.outcomes[state.twelveS.outcomeIdx] || t.outcomes[0], bsc = t.bsc[state.twelveS.bscIdx] || t.bsc[0];
    el.innerHTML = `
      <h2 class="beat-h1" style="font-size:22px;">12S Chain Builder (Go Left → Right!)</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-top:14px;">
        <div class="insp-tile"><div class="insp-tag">1. Driver</div>${t.drivers.map((d, i) => `<button class="opt-btn ${i === state.twelveS.driverIdx ? "correct" : ""}" style="width:100%;padding:8px 10px;font-size:13px;margin-top:6px;" data-d12="${i}">${esc(d.code)}: ${esc(d.title)}</button>`).join("")}</div>
        <div class="insp-tile"><div class="insp-tag">2. Engagement</div>${t.outcomes.map((o, i) => `<button class="opt-btn ${i === state.twelveS.outcomeIdx ? "correct" : ""}" style="width:100%;padding:8px 10px;font-size:13px;margin-top:6px;" data-o12="${i}">${esc(o.code)}: ${esc(o.title)}</button>`).join("")}</div>
        <div class="insp-tile"><div class="insp-tag">3. Scorecard</div>${t.bsc.map((b, i) => `<button class="opt-btn ${i === state.twelveS.bscIdx ? "correct" : ""}" style="width:100%;padding:8px 10px;font-size:13px;margin-top:6px;" data-b12="${i}">${esc(b.title)}</button>`).join("")}</div>
      </div>
      <div class="callout-accent" style="margin-top:14px;"><strong>Your Sentence:</strong> "Improving <strong>${esc(dr.title)}</strong> (${esc(dr.example)}) lifts <strong>${esc(out.code)}</strong>, boosting <strong>${esc(bsc.title)}</strong> results (${esc(bsc.metric)})."</div>
    `;
    el.querySelectorAll("[data-d12]").forEach((b) => b.addEventListener("click", () => { state.twelveS.driverIdx = Number(b.dataset.d12); saveState(); renderLab12S(el); }));
    el.querySelectorAll("[data-o12]").forEach((b) => b.addEventListener("click", () => { state.twelveS.outcomeIdx = Number(b.dataset.o12); saveState(); renderLab12S(el); }));
    el.querySelectorAll("[data-b12]").forEach((b) => b.addEventListener("click", () => { state.twelveS.bscIdx = Number(b.dataset.b12); saveState(); renderLab12S(el); }));
  }

  function renderLabCases(el) {
    const cases = window.HRM_DATA.cases, c = cases[state.activeCaseIdx] || cases[0], guess = state.caseGuesses[c.id];
    const opts = [c.bestModel, ...(c.distractorModels || [])].sort();
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;"><h2 class="beat-h1" style="font-size:22px;">First 7 Guaranteed Exam Cases</h2><button class="btn btn-primary" style="padding:8px 14px;" id="btn-case-rand">Random Case 🎲</button></div>
      <div class="concept-pills">${cases.map((cs, i) => `<button class="c-pill ${i === state.activeCaseIdx ? "active" : state.caseGuesses[cs.id] === cs.bestModel ? "seen" : ""}" data-cs-pick="${i}">${i + 1}. ${esc(cs.name.split(" ")[0])}</button>`).join("")}</div>
      <div class="callout-accent"><strong>${esc(c.name)} (${esc(c.chapter)}):</strong> ${esc(c.symptomClue)}</div>
      <div class="opt-list">${opts.map((o) => `<button class="opt-btn ${guess ? (o === c.bestModel ? "correct" : o === guess ? "wrong" : "") : ""}" data-cs-guess="${esc(o)}">${esc(o)}</button>`).join("")}</div>
      ${guess === c.bestModel ? `<div class="callout-green" style="margin-top:14px;"><strong>✅ Answer Plan:</strong> ${esc(c.diagnosis)}<br/><span style="font-size:13px;"><strong>I:</strong> ${esc(c.irtooSkeleton.I)} · <strong>Fix:</strong> ${esc(c.irtooSkeleton.O2)}</span></div>` : guess ? `<div class="callout-red" style="margin-top:12px;">Not that one — look at the main problem in the case!</div>` : ""}
    `;
    document.getElementById("btn-case-rand").addEventListener("click", () => { state.activeCaseIdx = Math.floor(Math.random() * cases.length); saveState(); renderLabCases(el); });
    el.querySelectorAll("[data-cs-pick]").forEach((b) => b.addEventListener("click", () => { state.activeCaseIdx = Number(b.dataset.csPick); saveState(); renderLabCases(el); }));
    el.querySelectorAll("[data-cs-guess]").forEach((b) => b.addEventListener("click", () => { state.caseGuesses[c.id] = b.dataset.csGuess; playChime(b.dataset.csGuess === c.bestModel ? "good" : "bad"); saveState(); renderLabCases(el); }));
  }

  function renderLabConcept(el) {
    const { hasMed, modTarget } = state.concept, ok = modTarget === "wire";
    el.innerHTML = `
      <h2 class="beat-h1" style="font-size:22px;">Where Does the Moderator Arrow Go? (20 Marks!)</h2>
      <div class="lab-split">
        <div>
          <label style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:14px;margin-bottom:12px;cursor:pointer;"><input type="checkbox" id="chk-med-v4" ${hasMed ? "checked" : ""}/> Show Mediator (H atop box)</label>
          <div class="opt-list">
            <button class="opt-btn ${modTarget === "box" ? "wrong" : ""}" data-mod2="box">❌ Point to the DV Box</button>
            <button class="opt-btn ${modTarget === "wire" ? "correct" : ""}" data-mod2="wire">✅ Point ONTO the Connecting Line</button>
          </div>
          <div class="${ok ? "callout-green" : "callout-red"}" style="margin-top:14px;">${ok ? "✅ 20/20 Marks! Moderator changes link strength, so it MUST hit the wire." : "🚨 0 Marks! Touching the box turns it into an IV. Aim at the line!"}</div>
        </div>
        <div class="gauge-card">
          <svg viewBox="0 0 620 320" width="100%" xmlns="http://www.w3.org/2000/svg">
            <rect x="16" y="130" width="136" height="66" rx="12" fill="var(--surface)" stroke="var(--accent)" stroke-width="2.5"/><text x="84" y="168" text-anchor="middle" fill="var(--ink)" font-size="14" font-weight="800">Ease of Use (IV)</text>
            ${hasMed ? `<line x1="152" y1="163" x2="220" y2="163" stroke="var(--accent)" stroke-width="3"/><polygon points="224,163 212,156 212,170" fill="var(--accent)"/><rect x="226" y="130" width="144" height="66" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.5"/><text x="298" y="120" text-anchor="middle" fill="var(--green)" font-size="13" font-weight="800">H2 (H atop box)</text><text x="298" y="168" text-anchor="middle" fill="var(--ink)" font-size="14" font-weight="800">Attitude (MED)</text><line x1="370" y1="163" x2="454" y2="163" stroke="var(--accent)" stroke-width="3"/>` : `<line x1="152" y1="163" x2="454" y2="163" stroke="var(--accent)" stroke-width="3"/>`}
            <polygon points="458,163 446,156 446,170" fill="var(--accent)"/><rect x="460" y="130" width="142" height="66" rx="12" fill="var(--green-soft)" stroke="var(--green)" stroke-width="2.5"/><text x="531" y="168" text-anchor="middle" fill="var(--ink)" font-size="14" font-weight="800">Usage (DV)</text>
            <rect x="338" y="20" width="152" height="58" rx="12" fill="${ok ? "var(--accent-soft)" : "var(--red-soft)"}" stroke="${ok ? "var(--green)" : "var(--red)"}" stroke-width="2.5"/><text x="414" y="54" text-anchor="middle" fill="var(--ink)" font-size="14" font-weight="800">Age (MODERATOR)</text>
            ${ok ? `<line x1="414" y1="78" x2="414" y2="156" stroke="var(--green)" stroke-width="3" stroke-dasharray="6 4"/><circle cx="414" cy="163" r="6" fill="var(--green)"/>` : `<line x1="435" y1="78" x2="515" y2="128" stroke="var(--red)" stroke-width="3" stroke-dasharray="6 4"/><polygon points="518,130 504,128 511,117" fill="var(--red)"/>`}
          </svg>
        </div>
      </div>
    `;
    document.getElementById("chk-med-v4").addEventListener("change", (e) => { state.concept.hasMed = e.target.checked; saveState(); renderLabConcept(el); });
    el.querySelectorAll("[data-mod2]").forEach((b) => b.addEventListener("click", () => { state.concept.modTarget = b.dataset.mod2; playChime(state.concept.modTarget === "wire" ? "good" : "bad"); saveState(); renderLabConcept(el); }));
  }

  function renderLabNOIR(el) {
    const items = window.MRS_DATA.noirItems || [], it = items[state.noirIdx % items.length], g = state.noirAnswered[it.id];
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;"><h2 class="beat-h1" style="font-size:22px;">NOIR Scale Game</h2><span class="hud-pill">${state.noirScore}/${items.length} Score</span></div>
      <div class="callout-accent" style="margin-top:14px;font-size:18px;font-weight:800;">"${esc(it.prompt)}"</div><p class="beat-sub">Clue: ${esc(it.hint)}</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;">${["Nominal", "Ordinal", "Interval", "Ratio"].map((sc) => `<button class="opt-btn ${g ? (sc === it.scale ? "correct" : sc === g ? "wrong" : "") : ""}" ${g ? "disabled" : ""} data-n2="${sc}">${sc}</button>`).join("")}</div>
      ${g ? `<div class="callout-green" style="margin-top:14px;"><strong>${g === it.scale ? "✅ Right!" : "💡 Note:"}</strong> ${esc(it.explanation)}</div><button class="btn btn-primary" style="margin-top:12px;" id="btn-n2-next">Next Item →</button>` : ""}
    `;
    el.querySelectorAll("[data-n2]").forEach((b) => b.addEventListener("click", () => { const sc = b.dataset.n2; state.noirAnswered[it.id] = sc; if (sc === it.scale) { state.noirScore += 1; awardXP(`noir_${it.id}`, 10); playChime("good"); } else playChime("bad"); saveState(); renderLabNOIR(el); }));
    const nx = document.getElementById("btn-n2-next"); if (nx) nx.addEventListener("click", () => { state.noirIdx = (state.noirIdx + 1) % items.length; saveState(); renderLabNOIR(el); });
  }

  function renderLabDartboard(el) {
    const qMap = {
      hh: { t: "Bullseye! Reliable AND Valid", d: "Same steady score AND true answer (α ≥ 0.70).", dots: [[0,0],[5,-5],[-6,4],[4,6],[-4,-6]] },
      hl: { t: "37°C Broken Thermometer Trap!", d: "Same 37°C every morning even with a fever—consistent, but WRONG!", dots: [[34,-30],[40,-26],[30,-36],[38,-34],[32,-24]] },
      lh: { t: "Wobbly Average", d: "Hits around the center on average, too messy to trust.", dots: [[-16,-12],[20,-8],[-18,16],[12,22],[2,-24]] },
      ll: { t: "Pure Guesswork", d: "All over the board—useless data.", dots: [[-42,-26],[44,-20],[-28,40],[34,42],[4,-48]] },
    };
    const q = qMap[state.dartQuadrant] || qMap.hh, al = state.cronbachAlpha;
    el.innerHTML = `
      <h2 class="beat-h1" style="font-size:22px;">Broken Thermometer Dartboard &amp; α ≥ 0.70</h2>
      <div class="concept-pills">${[["hh", "Good Both"], ["hl", "37°C Thermometer"], ["lh", "Wobbly"], ["ll", "Trash"]].map(([k, lbl]) => `<button class="c-pill ${state.dartQuadrant === k ? "active" : ""}" data-d2="${k}">${lbl}</button>`).join("")}</div>
      <div class="gauge-card"><svg viewBox="0 0 220 170" width="210" height="162"><circle cx="110" cy="85" r="68" fill="none" stroke="var(--border)" stroke-width="3"/><circle cx="110" cy="85" r="44" fill="none" stroke="var(--border)" stroke-width="3"/><circle cx="110" cy="85" r="20" fill="none" stroke="var(--accent)" stroke-width="3"/>${q.dots.map(([dx, dy]) => `<circle cx="${110 + dx}" cy="${85 + dy}" r="6" fill="${state.dartQuadrant === "hh" ? "var(--green)" : "var(--red)"}"/>`).join("")}</svg><div style="font-weight:800;font-size:16px;">${esc(q.t)}</div><p class="beat-sub">${esc(q.d)}</p></div>
      <div class="slider-box" style="margin-top:16px;"><div class="slider-lbl"><span>Cronbach's Alpha (α)</span><span style="font-family:var(--font-mono);color:${al >= 0.7 ? "var(--green)" : "var(--red)"};">α = ${al.toFixed(2)} (${al >= 0.7 ? "PASS ≥ 0.70" : "FAIL < 0.70"})</span></div><input type="range" min="0.40" max="0.95" step="0.01" value="${al}" id="sl-al4"/></div>
    `;
    el.querySelectorAll("[data-d2]").forEach((b) => b.addEventListener("click", () => { state.dartQuadrant = b.dataset.d2; saveState(); renderLabDartboard(el); }));
    document.getElementById("sl-al4").addEventListener("input", (e) => { state.cronbachAlpha = Number(e.target.value); saveState(); renderLabDartboard(el); });
  }

  function renderLabSPSS(el) {
    const cards = window.MRS_DATA.spssCards || [], sc = cards[state.activeSpssIdx] || cards[0], g = state.spssGuesses[sc.id];
    el.innerHTML = `
      <h2 class="beat-h1" style="font-size:22px;">NDA Plant SPSS Detective</h2>
      <div class="concept-pills">${cards.map((c, i) => `<button class="c-pill ${i === state.activeSpssIdx ? "active" : state.spssGuesses[c.id] === c.correctIdx ? "seen" : ""}" data-sp2="${i}">${esc(c.highlightStat)}</button>`).join("")}</div>
      <div class="insp-tile" style="font-family:var(--font-mono);font-size:13px;">${esc(sc.tableSnippet)}</div>
      <div style="font-weight:800;font-size:16px;margin-top:12px;">${esc(sc.question)}</div>
      <div class="opt-list">${sc.choices.map((ch, idx) => `<button class="opt-btn ${g !== undefined ? (idx === sc.correctIdx ? "correct" : idx === g ? "wrong" : "") : ""}" ${g !== undefined ? "disabled" : ""} data-spa2="${idx}">${esc(ch)}</button>`).join("")}</div>
      ${g !== undefined ? `<div class="callout-green" style="margin-top:14px;"><strong>Simple Meaning:</strong> ${esc(sc.takeaway)}<br/><strong>🔧 Fix:</strong> ${esc(sc.acFix)}</div>` : ""}
    `;
    el.querySelectorAll("[data-sp2]").forEach((b) => b.addEventListener("click", () => { state.activeSpssIdx = Number(b.dataset.sp2); saveState(); renderLabSPSS(el); }));
    el.querySelectorAll("[data-spa2]").forEach((b) => b.addEventListener("click", () => { const idx = Number(b.dataset.spa2); state.spssGuesses[sc.id] = idx; if (idx === sc.correctIdx) { awardXP(`spss_${sc.id}`, 15); playChime("good"); } else playChime("bad"); saveState(); renderLabSPSS(el); }));
  }

  // ================= 6. DRILL & EXAM CLOCK =================
  function renderDrill() {
    const header = `
      <div class="drill-tabs">
        ${[["cards", "🃏 Flashcards (48)"], ["blitz", "🔥 60s Boss Blitz"], ["clock", "⏱️ 15m Exam Clock"]]
          .map(([k, lbl]) => `<button class="chip-btn" style="${state.drillSub === k ? "background:var(--accent);color:#fff;border-color:var(--accent);" : ""}" data-dsub="${k}">${lbl}</button>`)
          .join("")}
      </div>
    `;
    let inner = "";
    if (state.drillSub === "cards") {
      const hrm = (window.HRM_DATA.flashcards || []).map((c) => ({ ...c, course: "HRM" }));
      const mrs = (window.MRS_DATA.flashcards || []).map((c) => ({ ...c, course: "MRS" }));
      const all = [...hrm, ...mrs], fuzzy = all.filter((c) => state.fcStatus[c.id] === "fuzzy");
      const deck = state.fcFilter === "hrm" ? hrm : state.fcFilter === "mrs" ? mrs : state.fcFilter === "review" ? fuzzy : all;
      const idx = deck.length ? state.fcPos % deck.length : 0, card = deck[idx];
      inner = `
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:16px;">${[["all", `All (${all.length})`], ["hrm", `HRM (${hrm.length})`], ["mrs", `MRS (${mrs.length})`], ["review", `Fuzzy (${fuzzy.length})`]].map(([k, lbl]) => `<button class="c-pill ${state.fcFilter === k ? "active" : ""}" data-fcf="${k}">${lbl}</button>`).join("")}</div>
        ${!card ? `<div class="player-card" style="text-align:center;"><h3>Zero Fuzzy Cards! 🎉</h3></div>` : `<div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:13px;font-weight:700;"><span class="hero-eyebrow">${esc(card.course)} · ${esc(card.tag)}</span><span>${idx + 1} / ${deck.length}</span></div><div class="flip-wrap" id="fc-flip"><div class="flip-card ${state.fcFlipped ? "flipped" : ""}"><div class="flip-face"><div class="insp-tag">CLICK OR SPACE TO FLIP</div><h2 style="font-size:22px;margin-top:8px;">${esc(card.front)}</h2></div><div class="flip-face flip-back"><div class="insp-tag" style="color:var(--accent-ink);">ANSWER</div><p style="font-size:18px;font-weight:700;margin-top:8px;">${esc(card.back)}</p></div></div></div><div class="btn-row" style="justify-content:center;"><button class="btn btn-secondary" id="fc-prev">←</button><button class="btn" style="background:var(--red-soft);color:var(--red-ink);" id="fc-fuzz">🔁 Fuzzy (1)</button><button class="btn" style="background:var(--green-soft);color:var(--green-ink);" id="fc-know">✅ Got It +15 XP (2)</button><button class="btn btn-secondary" id="fc-next">→</button></div>`}
      `;
    } else if (state.drillSub === "blitz") {
      if (!state.blitzActive && !state.blitzOver) {
        inner = `<div class="player-card" style="text-align:center;"><span class="hero-eyebrow">BEST: ${state.blitzBest} PTS</span><h1 class="beat-h1" style="margin-top:10px;">60-Second Boss Blitz</h1><p class="beat-sub">Fast recall game. Combos multiply points. 3 Hearts!</p><div class="concept-pills" style="justify-content:center;margin:20px 0;">${[["all", "All 48 Qs"], ["hrm", "HRM"], ["mrs", "MRS"]].map(([k, lbl]) => `<button class="c-pill ${state.blitzScope === k ? "active" : ""}" data-bscope="${k}">${lbl}</button>`).join("")}</div><button class="btn btn-primary" style="padding:14px 28px;font-size:16px;" id="btn-blitz-start">▶ Start 60s Blitz</button></div>`;
      } else if (state.blitzOver) {
        inner = `<div class="player-card" style="text-align:center;"><div style="font-size:40px;">${state.blitzHearts > 0 ? "🏁" : "💥"}</div><span class="hero-eyebrow">BEST: ${state.blitzBest}</span><h1 class="beat-h1" style="margin-top:8px;">Score: ${state.blitzScore} pts</h1><div class="btn-row" style="justify-content:center;margin-top:20px;"><button class="btn btn-primary" id="btn-blitz-start">Play Again 🔥</button></div></div>`;
      } else {
        const q = state.blitzDeck[state.blitzIdx % state.blitzDeck.length];
        inner = `<div class="player-card"><div class="blitz-hud"><span>❤️ ${"●".repeat(state.blitzHearts)}${"○".repeat(3 - state.blitzHearts)}</span><span>🔥 ×${state.blitzCombo}</span><span>🏆 ${state.blitzScore}</span><span id="blitz-clock" style="color:${state.blitzTime <= 10 ? "var(--red)" : "var(--accent)"};">⏱ ${state.blitzTime}s</span></div><h2 style="font-size:19px;font-weight:800;">${esc(q.question)}</h2><div class="opt-list">${q.options.map((o, oi) => `<button class="opt-btn" data-blitz-opt="${oi}">${String.fromCharCode(65 + oi)}. ${esc(o)}</button>`).join("")}</div>${state.blitzLastResult ? `<div class="callout-accent" style="margin-top:12px;">${state.blitzLastResult.ok ? "✅ +Points!" : "❌ Missed!"} ${esc(state.blitzLastResult.explanation)}</div>` : ""}</div>`;
      }
    } else {
      const m = Math.floor(state.timerSeconds / 60), s = state.timerSeconds % 60;
      const fmt = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      const col = state.timerSeconds <= 60 ? "var(--red)" : state.timerSeconds <= 300 ? "var(--accent)" : "var(--ink)";
      inner = `<div class="player-card">
        <span class="hero-eyebrow">180-MINUTE BATTLE PLAN</span>
        <h1 class="beat-h1" style="margin-top:8px;">Never Leave Question 5 Blank</h1>
        <div style="margin-top:18px;">
          <div style="font-weight:800;font-size:13px;">HRM 510: 5m Scan + 5 × 35m</div>
          <div class="timeline-bar"><div class="t-seg" style="width:5%;background:#57534e;">5m</div><div class="t-seg" style="width:19%;background:#d97706;">Q1</div><div class="t-seg" style="width:19%;background:#b45309;">Q2</div><div class="t-seg" style="width:19%;background:#d97706;">Q3</div><div class="t-seg" style="width:19%;background:#b45309;">Q4</div><div class="t-seg" style="width:19%;background:#059669;">Q5</div></div>
          <div style="font-weight:800;font-size:13px;">MRS 511: 20-Mk Wire + Q4 HOW + 3 Questions</div>
          <div class="timeline-bar"><div class="t-seg" style="width:5%;background:#57534e;">Scan</div><div class="t-seg" style="width:20%;background:#0284c7;">20-Mk</div><div class="t-seg" style="width:20%;background:#0369a1;">Q4</div><div class="t-seg" style="width:18.3%;background:#0284c7;">Q</div><div class="t-seg" style="width:18.3%;background:#0369a1;">Q</div><div class="t-seg" style="width:18.4%;background:#059669;">Final</div></div>
        </div>
        <div class="gauge-card" style="margin-top:18px;">
          <div class="insp-tag">15-MINUTE PART SPRINT TIMER</div>
          <div class="timer-digits" id="sim-digits" style="color:${col};">${fmt}</div>
          <div class="btn-row" style="justify-content:center;margin-top:6px;">
            <button class="btn btn-primary" id="btn-sim-go">${state.timerRunning ? "Pause ⏸" : "Start 15m Sprint ▶"}</button>
            <button class="btn btn-secondary" id="btn-sim-rst">Reset 15:00</button>
            <button class="btn btn-secondary" id="btn-sim-5m">Jump 5:00</button>
          </div>
        </div>
      </div>`;
    }

    document.getElementById("app-main").innerHTML = `<div class="focus-shell">${header}${inner}</div>`;
    document.querySelectorAll("[data-dsub]").forEach((b) => b.addEventListener("click", () => { clearInterval(blitzTimerId); state.blitzActive = false; state.blitzOver = false; state.drillSub = b.dataset.dsub; saveState(); renderDrill(); }));
    if (state.drillSub === "cards") {
      document.querySelectorAll("[data-fcf]").forEach((b) => b.addEventListener("click", () => { state.fcFilter = b.dataset.fcf; state.fcPos = 0; state.fcFlipped = false; saveState(); renderDrill(); }));
      const flip = document.getElementById("fc-flip");
      if (flip) {
        flip.addEventListener("click", () => { state.fcFlipped = !state.fcFlipped; saveState(); renderDrill(); });
        document.getElementById("fc-prev").addEventListener("click", () => { state.fcPos = Math.max(0, state.fcPos - 1); state.fcFlipped = false; saveState(); renderDrill(); });
        document.getElementById("fc-next").addEventListener("click", () => { state.fcPos += 1; state.fcFlipped = false; saveState(); renderDrill(); });
        const getCurCard = () => {
          const all = [...(window.HRM_DATA.flashcards || []), ...(window.MRS_DATA.flashcards || [])];
          const d = state.fcFilter === "hrm" ? window.HRM_DATA.flashcards : state.fcFilter === "mrs" ? window.MRS_DATA.flashcards : state.fcFilter === "review" ? all.filter((c) => state.fcStatus[c.id] === "fuzzy") : all;
          return d[state.fcPos % d.length];
        };
        document.getElementById("fc-fuzz").addEventListener("click", () => { const c = getCurCard(); if (c) state.fcStatus[c.id] = "fuzzy"; state.fcPos += 1; state.fcFlipped = false; saveState(); renderDrill(); });
        document.getElementById("fc-know").addEventListener("click", () => { const c = getCurCard(); if (c) { state.fcStatus[c.id] = "known"; awardXP(`fc_${c.id}`, 15); playChime("good"); } state.fcPos += 1; state.fcFlipped = false; saveState(); renderDrill(); });
      }
    } else if (state.drillSub === "blitz") {
      document.querySelectorAll("[data-bscope]").forEach((b) => b.addEventListener("click", () => { state.blitzScope = b.dataset.bscope; saveState(); renderDrill(); }));
      const startBtn = document.getElementById("btn-blitz-start");
      if (startBtn) startBtn.addEventListener("click", startBlitz);
      document.querySelectorAll("[data-blitz-opt]").forEach((b) => b.addEventListener("click", () => {
        const oi = Number(b.dataset.blitzOpt), q = state.blitzDeck[state.blitzIdx % state.blitzDeck.length];
        if (oi === q.correctIdx) { state.blitzScore += 100 * state.blitzCombo; state.blitzCombo = Math.min(3, state.blitzCombo + 1); state.streak += 1; state.blitzLastResult = { ok: true, explanation: q.explanation }; playChime("good"); }
        else { state.blitzHearts -= 1; state.blitzCombo = 1; state.streak = 0; state.blitzLastResult = { ok: false, explanation: q.explanation }; playChime("bad"); }
        state.blitzIdx += 1;
        if (state.blitzHearts <= 0) finishBlitz(); else { saveState(); updateHUD(); renderDrill(); }
      }));
    } else {
      document.getElementById("btn-sim-go").addEventListener("click", () => {
        state.timerRunning = !state.timerRunning; clearInterval(simTimerId);
        if (state.timerRunning) {
          simTimerId = setInterval(() => {
            if (state.timerSeconds > 0) { state.timerSeconds -= 1; const d = document.getElementById("sim-digits"); if (d) { const mm = Math.floor(state.timerSeconds / 60), ss = state.timerSeconds % 60; d.textContent = `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`; d.style.color = state.timerSeconds <= 60 ? "var(--red)" : state.timerSeconds <= 300 ? "var(--accent)" : "var(--ink)"; } }
            else { state.timerRunning = false; clearInterval(simTimerId); }
          }, 1000);
        }
        renderDrill();
      });
      document.getElementById("btn-sim-rst").addEventListener("click", () => { clearInterval(simTimerId); state.timerRunning = false; state.timerSeconds = 900; renderDrill(); });
      document.getElementById("btn-sim-5m").addEventListener("click", () => { clearInterval(simTimerId); state.timerRunning = false; state.timerSeconds = 300; renderDrill(); });
    }
  }

  function startBlitz() {
    const hq = (window.HRM_DATA.chapters || []).flatMap((c) => c.quiz || []);
    const mq = (window.MRS_DATA.chapters || []).flatMap((c) => c.quiz || []);
    const pool = state.blitzScope === "hrm" ? hq : state.blitzScope === "mrs" ? mq : [...hq, ...mq];
    state.blitzDeck = [...pool].sort(() => Math.random() - 0.5);
    state.blitzIdx = 0; state.blitzScore = 0; state.blitzCombo = 1; state.blitzHearts = 3; state.blitzTime = 60;
    state.blitzLastResult = null; state.blitzOver = false; state.blitzActive = true;
    clearInterval(blitzTimerId);
    blitzTimerId = setInterval(() => {
      if (!state.blitzActive) return;
      state.blitzTime -= 1;
      const el = document.getElementById("blitz-clock");
      if (el) el.textContent = `⏱ ${state.blitzTime}s`;
      if (state.blitzTime <= 0) finishBlitz();
    }, 1000);
    renderDrill();
  }

  function finishBlitz() {
    clearInterval(blitzTimerId); state.blitzActive = false; state.blitzOver = true;
    if (state.blitzScore > state.blitzBest) state.blitzBest = state.blitzScore;
    awardXP(null, Math.round(state.blitzScore / 10)); playChime("win"); launchConfetti(); saveState(); renderDrill();
  }

  function bindTopEvents() {
    document.querySelectorAll("[data-course-pick]").forEach((b) => b.addEventListener("click", () => {
      state.course = b.dataset.coursePick;
      if (state.mode === "mission") state.mode = "map";
      saveState(); renderAll();
    }));
    document.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
      clearInterval(blitzTimerId); state.blitzActive = false; state.mode = b.dataset.mode; saveState(); renderAll();
    }));
    document.getElementById("btn-sound").addEventListener("click", () => { state.soundOn = !state.soundOn; saveState(); updateHUD(); });
    document.getElementById("btn-theme").addEventListener("click", () => { state.theme = state.theme === "dark" ? "light" : "dark"; saveState(); updateHUD(); });
    document.addEventListener("keydown", (e) => {
      if (state.mode !== "drill" || state.drillSub !== "cards") return;
      if (e.code === "Space") { e.preventDefault(); state.fcFlipped = !state.fcFlipped; renderDrill(); }
      else if (e.key === "1") document.getElementById("fc-fuzz")?.click();
      else if (e.key === "2") document.getElementById("fc-know")?.click();
    });
  }

  function renderAll() {
    updateHUD();
    if (state.mode === "map") renderMap();
    else if (state.mode === "cram") renderCram();
    else if (state.mode === "papers") renderPapers();
    else if (state.mode === "vault") renderVault();
    else if (state.mode === "mission") renderMission();
    else if (state.mode === "lab") renderStandaloneLab();
    else renderDrill();
  }

  bindTopEvents();
  renderAll();
})();
