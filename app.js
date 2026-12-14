(function () {
  "use strict";

  const STORAGE_KEY = "pim_exam_studio_v2";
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
      mode: "map", // "map" | "mission" | "lab" | "drill" | "sim"
      theme: "light",
      soundOn: true,
      xp: 0,
      streak: 0,
      awardedKeys: {}, // { uniqueKey: true } prevents double XP farming
      activeMissionId: { hrm: "hrm-01", mrs: "mrs-01" },
      beatIdx: 0,
      showAudio: false,
      conceptIdx: 0,
      exploredNodes: {}, // { chapId: [nodeId] }
      trapRevealed: {}, // { chapId: true }
      quizAnswers: {}, // { chapId: { qIdx: oi } }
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
      drillSub: "cards", // "cards" | "blitz"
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
      blitzLastResult: null, // null | { ok, explanation }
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
      const raw = localStorage.getItem(STORAGE_KEY);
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

  // Subtle Web Audio synthesis (zero external assets)
  function playChime(type) {
    if (!state.soundOn || typeof window === "undefined") return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!audioCtx) audioCtx = new AC();
      const now = audioCtx.currentTime;
      const playTone = (freq, start, dur, vol = 0.06) => {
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
      if (type === "good") {
        playTone(523.25, now, 0.12);
        playTone(659.25, now + 0.08, 0.16);
      } else if (type === "bad") {
        playTone(220, now, 0.18, 0.05);
      } else if (type === "win") {
        playTone(523.25, now, 0.14);
        playTone(659.25, now + 0.10, 0.14);
        playTone(783.99, now + 0.20, 0.28);
      }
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
      life: 0,
    }));
    let frames = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.65);
      });
      frames += 1;
      if (frames < 85 && typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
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
    let cur = RANKS[0];
    let next = RANKS[1];
    for (let i = 0; i < RANKS.length; i++) {
      if (state.xp >= RANKS[i].min) {
        cur = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    const pct = next ? Math.min(100, Math.round(((state.xp - cur.min) / (next.min - cur.min)) * 100)) : 100;
    return { cur, next, pct };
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

    document.querySelectorAll(".seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.coursePick === state.course);
    });
    const topMode = state.mode === "mission" || state.mode === "lab" ? "map" : state.mode;
    document.querySelectorAll(".nav-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.mode === topMode);
    });

    const rank = getRankInfo();
    document.getElementById("hud-rank").textContent = rank.cur.title.split(" ")[0];
    document.getElementById("hud-xp").textContent = `${state.xp} XP`;
    document.getElementById("hud-streak").textContent = String(state.streak);
  }

  function starsHTML(count) {
    return `<div class="m-stars" aria-label="${count} of 3 stars">${[0, 1, 2]
      .map((i) => `<span class="${i < count ? "lit" : ""}">★</span>`)
      .join("")}</div>`;
  }

  // ================= 1. QUEST MAP HOME =================
  function renderMap() {
    const data = getCourseData();
    const chaps = data.chapters || [];
    const starsList = chaps.map(getMissionStars);
    const totalStars = starsList.reduce((a, b) => a + b, 0);
    const maxStars = chaps.length * 3;
    const completedMissions = starsList.filter((s) => s === 3).length;

    // Pick next incomplete mission as Primary CTA
    const nextMission = chaps.find((c, idx) => starsList[idx] < 3) || chaps[0];
    const rank = getRankInfo();

    const acts = [
      { title: "Act 1 · Foundations & Framing", slice: chaps.slice(0, 4) },
      { title: "Act 2 · Core Models & Blueprints", slice: chaps.slice(4, 8) },
      { title: "Act 3 · Mastery & Final Exam Boss", slice: chaps.slice(8, 12) },
    ];

    const actsHtml = acts
      .map((act) => {
        const doneInAct = act.slice.filter((c) => getMissionStars(c) === 3).length;
        return `
        <section class="act-block">
          <div class="act-header">
            <h2 class="act-title">${esc(act.title)}</h2>
            <span class="act-count">${doneInAct}/${act.slice.length} Complete</span>
          </div>
          <div class="mission-grid">
            ${act.slice
              .map((c) => {
                const st = getMissionStars(c);
                const isNext = c.id === nextMission.id && st < 3;
                const labInfo = LAB_MAP[c.id];
                return `<button class="mission-card ${st === 3 ? "complete" : isNext ? "current" : ""}" data-open-mission="${esc(c.id)}">
                  <div class="m-top">
                    <span class="m-num">${st === 3 ? "✓ " + esc(c.num) : esc(c.num)}</span>
                    ${labInfo ? `<span class="m-lab-tag">${esc(labInfo.label)}</span>` : isNext ? `<span class="m-lab-tag">▶ Next</span>` : ""}
                  </div>
                  <div class="m-title">${esc(c.title)}</div>
                  ${starsHTML(st)}
                </button>`;
              })
              .join("")}
          </div>
        </section>`;
      })
      .join("");

    const simChips = STANDALONE_LABS.map(
      (l) => `<button class="chip-btn" data-open-lab="${l.id}" data-lab-course="${l.course}">${esc(l.label)}</button>`
    ).join("");

    document.getElementById("app-main").innerHTML = `
      <div class="hero-card">
        <div style="flex:1;min-width:260px;">
          <span class="hero-eyebrow">${esc(data.courseTitle)} · ${esc(rank.cur.title)}</span>
          <h1 class="hero-title">Master ${chaps.length} Bites, Earn ${maxStars} Stars</h1>
          <p class="hero-sub">${completedMissions}/${chaps.length} Missions mastered · ${totalStars}/${maxStars} ★ earned${rank.next ? ` · ${rank.next.min - state.xp} XP to ${rank.next.title}` : " · Max Rank!"}</p>
          <div class="xp-bar"><div class="xp-bar-fill" style="width:${Math.round((totalStars / maxStars) * 100)}%;"></div></div>
        </div>
        <button class="btn btn-primary" style="padding:14px 22px;font-size:15px;" id="btn-hero-continue">
          ▶ ${starsList.every((s) => s === 3) ? "Replay" : "Continue"} Mission ${esc(nextMission.num)}: ${esc(nextMission.title.slice(0, 26))}${nextMission.title.length > 26 ? "…" : ""}
        </button>
      </div>

      ${actsHtml}

      <div class="sim-strip">
        <div class="sim-strip-title">⚡ Quick-Launch Any Interactive Exam Simulator</div>
        <div class="sim-chips">${simChips}</div>
      </div>
    `;

    document.getElementById("btn-hero-continue").addEventListener("click", () => startMission(nextMission.id));
    document.querySelectorAll("[data-open-mission]").forEach((b) =>
      b.addEventListener("click", () => startMission(b.dataset.openMission))
    );
    document.querySelectorAll("[data-open-lab]").forEach((b) =>
      b.addEventListener("click", () => {
        state.course = b.dataset.labCourse;
        state.standaloneLabId = b.dataset.openLab;
        state.mode = "lab";
        saveState();
        renderAll();
      })
    );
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

  // ================= 2. FOCUSED MISSION PLAYER =================
  function renderMission() {
    const data = getCourseData();
    const chaps = data.chapters || [];
    const chap = chaps.find((c) => c.id === state.activeMissionId[state.course]) || chaps[0];
    const beats = getMissionBeats(chap);
    const isCompleteScreen = state.beatIdx >= beats.length;
    const curBeat = beats[Math.min(state.beatIdx, beats.length - 1)];

    const railHtml = `
      <div class="player-rail">
        <button class="btn btn-secondary" style="padding:8px 14px;" id="btn-back-map">← Map</button>
        <div class="beat-segments" aria-label="Mission Steps">
          ${beats
            .map(
              (bt, idx) =>
                `<button class="beat-seg ${isCompleteScreen || idx < state.beatIdx ? "done" : idx === state.beatIdx ? "active" : ""}" data-jump-beat="${idx}" title="${esc(bt)}"></button>`
            )
            .join("")}
        </div>
        <button class="btn btn-secondary" style="padding:8px 13px;" id="btn-toggle-audio">${state.showAudio ? "🎧 Hide" : "🎧 Listen"}</button>
      </div>
      ${
        state.showAudio
          ? `<div class="audio-drawer">
              <span style="font-size:13px;font-weight:800;">Chapter Voice:</span>
              <audio controls src="${esc(chap.audioSrc)}"></audio>
            </div>`
          : ""
      }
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
          <p class="beat-sub">${st === 3 ? "Full 3/3 Stars Locked! Story, A+ Trap & Recall conquered." : `Earned ${st}/3 Stars! Revisit any yellow/empty step for 3/3 ★.`}</p>
          <div class="btn-row" style="justify-content:center;margin-top:24px;">
            <button class="btn btn-secondary" id="btn-fin-map">Back to Quest Map</button>
            ${nextChap ? `<button class="btn btn-primary" id="btn-fin-next">▶ Next Mission (${esc(nextChap.num)}) →</button>` : ""}
          </div>
        </div>
      `;
    } else if (curBeat === "story") {
      bodyHtml = `
        <div class="player-card">
          <div class="beat-kicker">${esc(chap.badge)} · STEP 1 · PLAIN-ENGLISH STORY</div>
          <h1 class="beat-h1">${esc(chap.story?.headline || chap.title)}</h1>
          <div class="story-body">
            ${(chap.story?.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("")}
          </div>
          <div class="callout-green">🎯 ${esc(chap.story?.takeaway)}</div>
          <div class="btn-row" style="justify-content:flex-end;">
            <button class="btn btn-primary" id="btn-story-next">Got the Story · Next (+15 XP) →</button>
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
      const isLastConcept = cIdx >= items.length - 1;
      bodyHtml = `
        <div class="player-card">
          <div class="beat-kicker">STEP 2 · CONCEPT BY CONCEPT (${cIdx + 1}/${items.length})</div>
          <h1 class="beat-h1">${esc(chap.model?.title)}</h1>
          <div class="concept-pills">
            ${items
              .map(
                (it, i) =>
                  `<button class="c-pill ${i === cIdx ? "active" : seen.includes(it.id) ? "seen" : ""}" data-concept-pick="${i}">${seen.includes(it.id) ? "✓ " : ""}${esc(it.code)}</button>`
              )
              .join("")}
          </div>
          ${
            item
              ? `<div class="concept-focus">
                  <div style="font-size:20px;font-weight:900;">${esc(item.code)} · ${esc(item.label)}</div>
                  <div class="insp-tile"><div class="insp-tag">In Plain English</div><div>${esc(item.plainEnglish)}</div></div>
                  <div class="insp-tile"><div class="insp-tag">Real Company Story</div><div>${esc(item.example)}</div></div>
                  <div class="insp-tile" style="border-left:4px solid var(--green);"><div class="insp-tag" style="color:var(--green-ink);">Drop This Exact Sentence in Exam</div><div style="font-weight:700;">"${esc(item.examLine)}"</div></div>
                </div>`
              : ""
          }
          <div class="btn-row">
            <button class="btn btn-secondary" id="btn-c-prev">${cIdx > 0 ? "← Prev Concept" : "← Story"}</button>
            <button class="btn btn-primary" id="btn-c-next">${isLastConcept ? "All Concepts Unlocked · Continue →" : `Next Concept (${cIdx + 2}/${items.length}) →`}</button>
          </div>
        </div>
      `;
    } else if (curBeat === "lab") {
      const labMeta = LAB_MAP[chap.id];
      bodyHtml = `
        <div class="player-card">
          <div class="beat-kicker">STEP 3 · HANDS-ON INTERACTIVE LAB</div>
          <div id="embedded-lab-root"></div>
          <div class="btn-row">
            <button class="btn btn-secondary" id="btn-lab-prev">← Concepts</button>
            <button class="btn btn-primary" id="btn-lab-next">Lock In Lab &amp; Continue (+20 XP) →</button>
          </div>
        </div>
      `;
    } else if (curBeat === "upgrade") {
      const up = chap.upgrade || {};
      const rev = !!state.trapRevealed[chap.id];
      bodyHtml = `
        <div class="player-card">
          <div class="beat-kicker">EXAMINER TRAP · B- VS 91+ A+</div>
          <h1 class="beat-h1">${esc(up.trapTitle)}</h1>
          <div class="callout-red" style="margin-top:16px;">
            <div class="insp-tag" style="color:var(--red-ink);">❌ Average B- Student Writes This (Don't Do It)</div>
            <p style="font-weight:600;">${esc(up.averageAnswer)}</p>
          </div>
          ${
            !rev
              ? `<div style="text-align:center;margin:22px 0;">
                  <button class="btn btn-green" style="padding:14px 24px;font-size:15px;" id="btn-reveal-aplus">⚡ Upgrade to 91+ A+ Answer (+25 XP)</button>
                </div>`
              : `<div class="callout-green" style="margin-top:14px;">
                  <div class="insp-tag" style="color:var(--green-ink);">✅ What Earns 91+ A+ Distinction</div>
                  <p>${esc(up.aPlusAnswer)}</p>
                </div>
                <div class="callout-accent" style="margin-top:12px;">
                  <div class="insp-tag" style="color:var(--accent-ink);">🚨 Examiner Radar &amp; Sticky Memory Hook</div>
                  <p><strong>Radar:</strong> ${esc(up.radarAlert)}</p>
                  <p style="margin-top:6px;"><strong>🧠 Hook:</strong> ${esc(up.memoryHook)}</p>
                </div>`
          }
          <div class="btn-row">
            <button class="btn btn-secondary" id="btn-up-prev">← Back</button>
            <button class="btn btn-primary" id="btn-up-next" ${!rev ? 'style="opacity:0.8;"' : ""}>Start Recall Check →</button>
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
          <div class="beat-kicker">RECALL CHECK · QUESTION ${qi + 1} OF 2</div>
          <h1 class="beat-h1" style="font-size:21px;">${esc(q?.question)}</h1>
          <div class="opt-list">
            ${(q?.options || [])
              .map((opt, oi) => {
                let cls = "opt-btn";
                if (answered) {
                  if (oi === q.correctIdx) cls += " correct";
                  else if (oi === ans) cls += " wrong";
                }
                return `<button class="${cls}" ${answered ? "disabled" : ""} data-mq-opt="${oi}">${String.fromCharCode(65 + oi)}. ${esc(opt)}</button>`;
              })
              .join("")}
          </div>
          ${
            answered
              ? `<div class="callout-accent" style="margin-top:16px;">
                  <strong>${ans === q.correctIdx ? "✅ Spot On! (+30 XP)" : "💡 Note:"}</strong> ${esc(q.explanation)}
                </div>`
              : ""
          }
          <div class="btn-row">
            <button class="btn btn-secondary" id="btn-q-prev">← Back</button>
            ${
              answered
                ? `<button class="btn btn-primary" id="btn-q-next">${qi === 0 ? "Next Question (2/2) →" : "Finish Mission 🎉"}</button>`
                : `<span style="font-size:13px;color:var(--muted);">Pick an option above to unlock next</span>`
            }
          </div>
        </div>
      `;
    }

    document.getElementById("app-main").innerHTML = `<div class="focus-shell">${railHtml}${bodyHtml}</div>`;

    // Bind player rail
    document.getElementById("btn-back-map").addEventListener("click", () => { state.mode = "map"; saveState(); renderAll(); });
    document.getElementById("btn-toggle-audio").addEventListener("click", () => { state.showAudio = !state.showAudio; saveState(); renderMission(); });
    document.querySelectorAll("[data-jump-beat]").forEach((b) =>
      b.addEventListener("click", () => { state.beatIdx = Number(b.dataset.jumpBeat); saveState(); renderMission(); })
    );

    if (isCompleteScreen) {
      document.getElementById("btn-fin-map").addEventListener("click", () => { state.mode = "map"; saveState(); renderAll(); });
      const nextBtn = document.getElementById("btn-fin-next");
      if (nextBtn) {
        const nextChap = chaps[chaps.findIndex((c) => c.id === chap.id) + 1];
        nextBtn.addEventListener("click", () => startMission(nextChap.id));
      }
    } else if (curBeat === "story") {
      document.getElementById("btn-story-next").addEventListener("click", () => {
        awardXP(`story_${chap.id}`, 15);
        playChime("good");
        state.beatIdx += 1;
        saveState();
        renderMission();
      });
    } else if (curBeat === "model") {
      const items = chap.model?.items || [];
      document.querySelectorAll("[data-concept-pick]").forEach((b) =>
        b.addEventListener("click", () => { state.conceptIdx = Number(b.dataset.conceptPick); saveState(); renderMission(); })
      );
      document.getElementById("btn-c-prev").addEventListener("click", () => {
        if (state.conceptIdx > 0) state.conceptIdx -= 1;
        else state.beatIdx -= 1;
        saveState();
        renderMission();
      });
      document.getElementById("btn-c-next").addEventListener("click", () => {
        if (state.conceptIdx < items.length - 1) state.conceptIdx += 1;
        else { playChime("good"); state.beatIdx += 1; }
        saveState();
        renderMission();
      });
    } else if (curBeat === "lab") {
      renderLabById(LAB_MAP[chap.id].id, document.getElementById("embedded-lab-root"));
      document.getElementById("btn-lab-prev").addEventListener("click", () => { state.beatIdx -= 1; saveState(); renderMission(); });
      document.getElementById("btn-lab-next").addEventListener("click", () => {
        awardXP(`lab_${chap.id}`, 20);
        playChime("good");
        state.beatIdx += 1;
        saveState();
        renderMission();
      });
    } else if (curBeat === "upgrade") {
      const revBtn = document.getElementById("btn-reveal-aplus");
      if (revBtn) {
        revBtn.addEventListener("click", () => {
          state.trapRevealed[chap.id] = true;
          awardXP(`trap_${chap.id}`, 25);
          playChime("good");
          saveState();
          renderMission();
        });
      }
      document.getElementById("btn-up-prev").addEventListener("click", () => { state.beatIdx -= 1; saveState(); renderMission(); });
      document.getElementById("btn-up-next").addEventListener("click", () => {
        if (!state.trapRevealed[chap.id]) state.trapRevealed[chap.id] = true;
        state.beatIdx += 1;
        saveState();
        renderMission();
      });
    } else if (curBeat === "quiz0" || curBeat === "quiz1") {
      const qi = curBeat === "quiz0" ? 0 : 1;
      const q = (chap.quiz || [])[qi];
      document.querySelectorAll("[data-mq-opt]").forEach((b) =>
        b.addEventListener("click", () => {
          const oi = Number(b.dataset.mqOpt);
          state.quizAnswers[chap.id] = state.quizAnswers[chap.id] || {};
          state.quizAnswers[chap.id][qi] = oi;
          if (oi === q.correctIdx) {
            state.streak += 1;
            awardXP(`quiz_${chap.id}_${qi}`, 30);
            playChime("good");
          } else {
            state.streak = 0;
            playChime("bad");
          }
          saveState();
          updateHUD();
          renderMission();
        })
      );
      document.getElementById("btn-q-prev").addEventListener("click", () => { state.beatIdx -= 1; saveState(); renderMission(); });
      const qNext = document.getElementById("btn-q-next");
      if (qNext) {
        qNext.addEventListener("click", () => {
          state.beatIdx += 1;
          saveState();
          if (state.beatIdx >= beats.length) {
            playChime("win");
            launchConfetti();
          }
          renderMission();
        });
      }
    }
  }

  // ================= 3. STANDALONE LAB CONTAINER =================
  function renderStandaloneLab() {
    document.getElementById("app-main").innerHTML = `
      <div class="focus-shell">
        <div class="player-rail">
          <button class="btn btn-secondary" style="padding:8px 14px;" id="btn-lab-home">← Quest Map</button>
          <div style="font-size:13px;font-weight:800;color:var(--muted);">Interactive Exam Simulator</div>
        </div>
        <div class="player-card">
          <div id="standalone-lab-root"></div>
        </div>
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
    const diag = zeros.length
      ? `ZERO WIPEOUT! Because ${zeros[0][0]} = 0, performance drops to 0% regardless of talent. Training A never fixes missing Clarity (R) or Support (D)!`
      : score < 25
      ? "Weak-link drag: raise the lowest factor first before buying generic training workshops."
      : "High-performance GLOW engine running cleanly across all 4 factors.";
    const circ = 2 * Math.PI * 56;
    const off = circ - (score / 100) * circ;
    el.innerHTML = `
      <h2 class="beat-h1" style="font-size:22px;">Why P = A × M × R × D Is Multiplicative</h2>
      <p class="beat-sub">Drag any slider to 0 to prove why one zero wipes out all training investment.</p>
      <div class="lab-split">
        <div>
          ${[["a", "Ability (A)", a], ["m", "Motivation (M)", m], ["r", "Role Clarity (R)", r], ["d", "Direction & Support (D)", d]]
            .map(([k, lbl, v]) => `<div class="slider-box"><div class="slider-lbl"><span>${lbl}</span><span style="font-family:var(--font-mono);color:var(--accent);">${v}/10</span></div><input type="range" min="0" max="10" value="${v}" data-amrd="${k}"/></div>`)
            .join("")}
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
            <button class="chip-btn" data-pre="9,8,0,8">Clarity=0 Trap</button>
            <button class="chip-btn" data-pre="9,7,8,2">Weak Boss (D=2)</button>
            <button class="chip-btn" data-pre="8,8,8,8">Balanced Team</button>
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
    el.querySelectorAll("[data-pre]").forEach((b) => b.addEventListener("click", () => {
      const [pa, pm, pr, pd] = b.dataset.pre.split(",").map(Number);
      state.amrd = { a: pa, m: pm, r: pr, d: pd };
      saveState();
      renderLabAMRD(el);
    }));
  }

  function renderLab12S(el) {
    const t = window.HRM_DATA.twelveS;
    const dr = t.drivers[state.twelveS.driverIdx] || t.drivers[0];
    const out = t.outcomes[state.twelveS.outcomeIdx] || t.outcomes[0];
    const bsc = t.bsc[state.twelveS.bscIdx] || t.bsc[0];
    el.innerHTML = `
      <h2 class="beat-h1" style="font-size:22px;">12S Chain Builder (Left → Right Rule)</h2>
      <p class="beat-sub">Pick 1 Driver → 1 Outcome → 1 Scorecard win to build an exact Dharmasiri paragraph.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-top:14px;">
        <div class="insp-tile"><div class="insp-tag">1. Driver (Pick 1)</div>${t.drivers.map((d, i) => `<button class="opt-btn ${i === state.twelveS.driverIdx ? "correct" : ""}" style="width:100%;padding:8px 10px;font-size:13px;margin-top:6px;" data-d12="${i}">${esc(d.code)}: ${esc(d.title)}</button>`).join("")}</div>
        <div class="insp-tile"><div class="insp-tag">2. Engagement</div>${t.outcomes.map((o, i) => `<button class="opt-btn ${i === state.twelveS.outcomeIdx ? "correct" : ""}" style="width:100%;padding:8px 10px;font-size:13px;margin-top:6px;" data-o12="${i}">${esc(o.code)}: ${esc(o.title)}</button>`).join("")}</div>
        <div class="insp-tile"><div class="insp-tag">3. Scorecard</div>${t.bsc.map((b, i) => `<button class="opt-btn ${i === state.twelveS.bscIdx ? "correct" : ""}" style="width:100%;padding:8px 10px;font-size:13px;margin-top:6px;" data-b12="${i}">${esc(b.title)}</button>`).join("")}</div>
      </div>
      <div class="callout-accent" style="margin-top:14px;">
        <strong>Exam Paragraph:</strong> "Strengthening <strong>${esc(dr.title)}</strong> (${esc(dr.example)}) lifts employee <strong>${esc(out.code)}</strong>, driving <strong>${esc(bsc.title)}</strong> scorecard gains (${esc(bsc.metric)})."
      </div>
    `;
    el.querySelectorAll("[data-d12]").forEach((b) => b.addEventListener("click", () => { state.twelveS.driverIdx = Number(b.dataset.d12); saveState(); renderLab12S(el); }));
    el.querySelectorAll("[data-o12]").forEach((b) => b.addEventListener("click", () => { state.twelveS.outcomeIdx = Number(b.dataset.o12); saveState(); renderLab12S(el); }));
    el.querySelectorAll("[data-b12]").forEach((b) => b.addEventListener("click", () => { state.twelveS.bscIdx = Number(b.dataset.b12); saveState(); renderLab12S(el); }));
  }

  function renderLabCases(el) {
    const cases = window.HRM_DATA.cases;
    const c = cases[state.activeCaseIdx] || cases[0];
    const guess = state.caseGuesses[c.id];
    const opts = [c.bestModel, ...(c.distractorModels || [])].sort();
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <h2 class="beat-h1" style="font-size:22px;">First 7 Cases Roulette (100% Exam Pool)</h2>
        <button class="btn btn-primary" style="padding:8px 14px;" id="btn-case-rand">Draw Random 🎲</button>
      </div>
      <div class="concept-pills">
        ${cases.map((cs, i) => `<button class="c-pill ${i === state.activeCaseIdx ? "active" : state.caseGuesses[cs.id] === cs.bestModel ? "seen" : ""}" data-cs-pick="${i}">${i + 1}. ${esc(cs.name.split(" ")[0])}</button>`).join("")}
      </div>
      <div class="callout-accent"><strong>${esc(c.name)} (${esc(c.chapter)}):</strong> ${esc(c.symptomClue)}</div>
      <div class="opt-list">
        ${opts.map((o) => `<button class="opt-btn ${guess ? (o === c.bestModel ? "correct" : o === guess ? "wrong" : "") : ""}" data-cs-guess="${esc(o)}">${esc(o)}</button>`).join("")}
      </div>
      ${
        guess === c.bestModel
          ? `<div class="callout-green" style="margin-top:14px;">
              <div><strong>✅ IRTOO Skeleton:</strong> ${esc(c.diagnosis)}</div>
              <div style="font-size:13px;margin-top:8px;"><strong>I:</strong> ${esc(c.irtooSkeleton.I)} · <strong>T:</strong> ${esc(c.irtooSkeleton.T)} · <strong>Fix:</strong> ${esc(c.irtooSkeleton.O2)}</div>
            </div>`
          : guess
          ? `<div class="callout-red" style="margin-top:12px;">Not that model — re-read the root symptom clue above!</div>`
          : ""
      }
    `;
    document.getElementById("btn-case-rand").addEventListener("click", () => { state.activeCaseIdx = Math.floor(Math.random() * cases.length); saveState(); renderLabCases(el); });
    el.querySelectorAll("[data-cs-pick]").forEach((b) => b.addEventListener("click", () => { state.activeCaseIdx = Number(b.dataset.csPick); saveState(); renderLabCases(el); }));
    el.querySelectorAll("[data-cs-guess]").forEach((b) => b.addEventListener("click", () => {
      state.caseGuesses[c.id] = b.dataset.csGuess;
      playChime(b.dataset.csGuess === c.bestModel ? "good" : "bad");
      saveState();
      renderLabCases(el);
    }));
  }

  function renderLabConcept(el) {
    const { hasMed, modTarget } = state.concept;
    const ok = modTarget === "wire";
    el.innerHTML = `
      <h2 class="beat-h1" style="font-size:22px;">Dr. Sakunthala's 20-Mark Wire Test</h2>
      <p class="beat-sub">Click where the Moderator arrow lands. Touching a box loses marks instantly!</p>
      <div class="lab-split">
        <div>
          <label style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:14px;margin-bottom:12px;cursor:pointer;">
            <input type="checkbox" id="chk-med-v2" ${hasMed ? "checked" : ""}/> Show Mediator (Time t2 · H atop box)
          </label>
          <div class="opt-list">
            <button class="opt-btn ${modTarget === "box" ? "wrong" : ""}" data-mod2="box">❌ Point Moderator to DV Box</button>
            <button class="opt-btn ${modTarget === "wire" ? "correct" : ""}" data-mod2="wire">✅ Point Moderator ONTO Connecting Line</button>
          </div>
          <div class="${ok ? "callout-green" : "callout-red"}" style="margin-top:14px;">
            ${ok ? "✅ 20/20 Marks Locked! Moderator modifies the link between variables, so it hits the wire perpendicularly." : "🚨 0 Marks! Pointing at a box makes it an IV—drag the arrow onto the wire!"}
          </div>
        </div>
        <div class="gauge-card">
          <svg viewBox="0 0 620 320" width="100%" xmlns="http://www.w3.org/2000/svg">
            <rect x="16" y="130" width="136" height="66" rx="12" fill="var(--surface)" stroke="var(--accent)" stroke-width="2.5"/>
            <text x="84" y="168" text-anchor="middle" fill="var(--ink)" font-size="14" font-weight="800">Ease of Use (IV)</text>
            ${
              hasMed
                ? `<line x1="152" y1="163" x2="220" y2="163" stroke="var(--accent)" stroke-width="3"/>
                   <polygon points="224,163 212,156 212,170" fill="var(--accent)"/>
                   <rect x="226" y="130" width="144" height="66" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.5"/>
                   <text x="298" y="120" text-anchor="middle" fill="var(--green)" font-size="13" font-weight="800">H2 (H atop box)</text>
                   <text x="298" y="168" text-anchor="middle" fill="var(--ink)" font-size="14" font-weight="800">Attitude (MED)</text>
                   <line x1="370" y1="163" x2="454" y2="163" stroke="var(--accent)" stroke-width="3"/>`
                : `<line x1="152" y1="163" x2="454" y2="163" stroke="var(--accent)" stroke-width="3"/>`
            }
            <polygon points="458,163 446,156 446,170" fill="var(--accent)"/>
            <rect x="460" y="130" width="142" height="66" rx="12" fill="var(--green-soft)" stroke="var(--green)" stroke-width="2.5"/>
            <text x="531" y="168" text-anchor="middle" fill="var(--ink)" font-size="14" font-weight="800">Usage (DV)</text>

            <rect x="338" y="20" width="152" height="58" rx="12" fill="${ok ? "var(--accent-soft)" : "var(--red-soft)"}" stroke="${ok ? "var(--green)" : "var(--red)"}" stroke-width="2.5"/>
            <text x="414" y="54" text-anchor="middle" fill="var(--ink)" font-size="14" font-weight="800">Age (MODERATOR)</text>
            ${
              ok
                ? `<line x1="414" y1="78" x2="414" y2="156" stroke="var(--green)" stroke-width="3" stroke-dasharray="6 4"/>
                   <circle cx="414" cy="163" r="6" fill="var(--green)"/>`
                : `<line x1="435" y1="78" x2="515" y2="128" stroke="var(--red)" stroke-width="3" stroke-dasharray="6 4"/>
                   <polygon points="518,130 504,128 511,117" fill="var(--red)"/>`
            }
          </svg>
        </div>
      </div>
    `;
    document.getElementById("chk-med-v2").addEventListener("change", (e) => { state.concept.hasMed = e.target.checked; saveState(); renderLabConcept(el); });
    el.querySelectorAll("[data-mod2]").forEach((b) => b.addEventListener("click", () => {
      state.concept.modTarget = b.dataset.mod2;
      playChime(state.concept.modTarget === "wire" ? "good" : "bad");
      saveState();
      renderLabConcept(el);
    }));
  }

  function renderLabNOIR(el) {
    const items = window.MRS_DATA.noirItems || [];
    const it = items[state.noirIdx % items.length];
    const g = state.noirAnswered[it.id];
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h2 class="beat-h1" style="font-size:22px;">NOIR Scale Sorter Mini-Game</h2>
        <span class="hud-pill">${state.noirScore}/${items.length} Score</span>
      </div>
      <div class="callout-accent" style="margin-top:14px;font-size:18px;font-weight:800;">"${esc(it.prompt)}"</div>
      <p class="beat-sub">Hint: ${esc(it.hint)}</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;">
        ${["Nominal", "Ordinal", "Interval", "Ratio"]
          .map((sc) => `<button class="opt-btn ${g ? (sc === it.scale ? "correct" : sc === g ? "wrong" : "") : ""}" ${g ? "disabled" : ""} data-n2="${sc}">${sc}</button>`)
          .join("")}
      </div>
      ${
        g
          ? `<div class="callout-green" style="margin-top:14px;"><strong>${g === it.scale ? "✅ Correct!" : "💡 Note:"}</strong> ${esc(it.explanation)}</div>
             <button class="btn btn-primary" style="margin-top:12px;" id="btn-n2-next">Next Item →</button>`
          : ""
      }
    `;
    el.querySelectorAll("[data-n2]").forEach((b) => b.addEventListener("click", () => {
      const sc = b.dataset.n2;
      state.noirAnswered[it.id] = sc;
      if (sc === it.scale) { state.noirScore += 1; awardXP(`noir_${it.id}`, 10); playChime("good"); }
      else playChime("bad");
      saveState();
      renderLabNOIR(el);
    }));
    const nx = document.getElementById("btn-n2-next");
    if (nx) nx.addEventListener("click", () => { state.noirIdx = (state.noirIdx + 1) % items.length; saveState(); renderLabNOIR(el); });
  }

  function renderLabDartboard(el) {
    const qMap = {
      hh: { t: "High Rel · High Val (Bullseye!)", d: "Consistent AND accurate (α ≥ 0.70).", dots: [[0,0],[5,-5],[-6,4],[4,6],[-4,-6]] },
      hl: { t: "High Rel · Low Val (Broken 37°C Thermometer!)", d: "Consistent 37.0°C reading every time, even during a fever—measuring wrong target!", dots: [[34,-30],[40,-26],[30,-36],[38,-34],[32,-24]] },
      lh: { t: "Low Rel · Near Center", d: "Averages near target, but wide random wobble kills trust.", dots: [[-16,-12],[20,-8],[-18,16],[12,22],[2,-24]] },
      ll: { t: "Low Rel · Low Val (Chaos)", d: "Neither consistent nor valid—pure measurement noise.", dots: [[-42,-26],[44,-20],[-28,40],[34,42],[4,-48]] },
    };
    const q = qMap[state.dartQuadrant] || qMap.hh;
    const al = state.cronbachAlpha;
    el.innerHTML = `
      <h2 class="beat-h1" style="font-size:22px;">Rigor Dartboard &amp; Cronbach's α ≥ 0.70 Gate</h2>
      <div class="concept-pills">
        ${[["hh", "High / High"], ["hl", "High Rel · Low Val"], ["lh", "Low Rel · Center"], ["ll", "Low / Low"]]
          .map(([k, lbl]) => `<button class="c-pill ${state.dartQuadrant === k ? "active" : ""}" data-d2="${k}">${lbl}</button>`)
          .join("")}
      </div>
      <div class="gauge-card">
        <svg viewBox="0 0 220 170" width="210" height="162">
          <circle cx="110" cy="85" r="68" fill="none" stroke="var(--border)" stroke-width="3"/>
          <circle cx="110" cy="85" r="44" fill="none" stroke="var(--border)" stroke-width="3"/>
          <circle cx="110" cy="85" r="20" fill="none" stroke="var(--accent)" stroke-width="3"/>
          ${q.dots.map(([dx, dy]) => `<circle cx="${110 + dx}" cy="${85 + dy}" r="6" fill="${state.dartQuadrant === "hh" ? "var(--green)" : "var(--red)"}"/>`).join("")}
        </svg>
        <div style="font-weight:800;font-size:16px;">${esc(q.t)}</div>
        <p class="beat-sub">${esc(q.d)}</p>
      </div>
      <div class="slider-box" style="margin-top:16px;">
        <div class="slider-lbl"><span>Cronbach's Alpha (α) Threshold</span><span style="font-family:var(--font-mono);color:${al >= 0.7 ? "var(--green)" : "var(--red)"};">α = ${al.toFixed(2)} (${al >= 0.7 ? "PASS ≥ 0.70" : "FAIL < 0.70"})</span></div>
        <input type="range" min="0.40" max="0.95" step="0.01" value="${al}" id="sl-al2"/>
      </div>
    `;
    el.querySelectorAll("[data-d2]").forEach((b) => b.addEventListener("click", () => { state.dartQuadrant = b.dataset.d2; saveState(); renderLabDartboard(el); }));
    document.getElementById("sl-al2").addEventListener("input", (e) => { state.cronbachAlpha = Number(e.target.value); saveState(); renderLabDartboard(el); });
  }

  function renderLabSPSS(el) {
    const cards = window.MRS_DATA.spssCards || [];
    const sc = cards[state.activeSpssIdx] || cards[0];
    const g = state.spssGuesses[sc.id];
    el.innerHTML = `
      <h2 class="beat-h1" style="font-size:22px;">NDA Plant SPSS Executive Detective</h2>
      <div class="concept-pills">
        ${cards.map((c, i) => `<button class="c-pill ${i === state.activeSpssIdx ? "active" : state.spssGuesses[c.id] === c.correctIdx ? "seen" : ""}" data-sp2="${i}">${esc(c.highlightStat)}</button>`).join("")}
      </div>
      <div class="insp-tile" style="font-family:var(--font-mono);font-size:13px;">${esc(sc.tableSnippet)}</div>
      <div style="font-weight:800;font-size:16px;margin-top:12px;">${esc(sc.question)}</div>
      <div class="opt-list">
        ${sc.choices.map((ch, idx) => `<button class="opt-btn ${g !== undefined ? (idx === sc.correctIdx ? "correct" : idx === g ? "wrong" : "") : ""}" ${g !== undefined ? "disabled" : ""} data-spa2="${idx}">${esc(ch)}</button>`).join("")}
      </div>
      ${g !== undefined ? `<div class="callout-green" style="margin-top:14px;"><strong>Takeaway:</strong> ${esc(sc.takeaway)}<br/><strong>🔧 Fix:</strong> ${esc(sc.acFix)}</div>` : ""}
    `;
    el.querySelectorAll("[data-sp2]").forEach((b) => b.addEventListener("click", () => { state.activeSpssIdx = Number(b.dataset.sp2); saveState(); renderLabSPSS(el); }));
    el.querySelectorAll("[data-spa2]").forEach((b) => b.addEventListener("click", () => {
      const idx = Number(b.dataset.spa2);
      state.spssGuesses[sc.id] = idx;
      if (idx === sc.correctIdx) { awardXP(`spss_${sc.id}`, 15); playChime("good"); }
      else playChime("bad");
      saveState();
      renderLabSPSS(el);
    }));
  }

  // ================= 4. RAPID DRILL (FLASHCARDS + 60s BOSS BLITZ) =================
  function renderDrill() {
    const header = `
      <div class="drill-tabs">
        <button class="chip-btn ${state.drillSub === "cards" ? "active" : ""}" style="${state.drillSub === "cards" ? "background:var(--accent);color:#fff;border-color:var(--accent);" : ""}" data-dsub="cards">🃏 Flashcards (48)</button>
        <button class="chip-btn ${state.drillSub === "blitz" ? "active" : ""}" style="${state.drillSub === "blitz" ? "background:var(--accent);color:#fff;border-color:var(--accent);" : ""}" data-dsub="blitz">🔥 60s Boss Blitz</button>
      </div>
    `;
    let inner = "";
    if (state.drillSub === "cards") {
      const hrm = (window.HRM_DATA.flashcards || []).map((c) => ({ ...c, course: "HRM" }));
      const mrs = (window.MRS_DATA.flashcards || []).map((c) => ({ ...c, course: "MRS" }));
      const all = [...hrm, ...mrs];
      const fuzzy = all.filter((c) => state.fcStatus[c.id] === "fuzzy");
      const deck = state.fcFilter === "hrm" ? hrm : state.fcFilter === "mrs" ? mrs : state.fcFilter === "review" ? fuzzy : all;
      const idx = deck.length ? state.fcPos % deck.length : 0;
      const card = deck[idx];

      inner = `
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
          ${[["all", `All (${all.length})`], ["hrm", `HRM (${hrm.length})`], ["mrs", `MRS (${mrs.length})`], ["review", `Fuzzy (${fuzzy.length})`]]
            .map(([k, lbl]) => `<button class="c-pill ${state.fcFilter === k ? "active" : ""}" data-fcf="${k}">${lbl}</button>`)
            .join("")}
        </div>
        ${
          !card
            ? `<div class="player-card" style="text-align:center;"><h3>Zero Fuzzy Cards! 🎉</h3><p class="beat-sub">Every review card is locked in.</p></div>`
            : `<div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:13px;font-weight:700;">
                <span class="hero-eyebrow">${esc(card.course)} · ${esc(card.tag)}</span>
                <span>${idx + 1} / ${deck.length}</span>
              </div>
              <div class="flip-wrap" id="fc-flip">
                <div class="flip-card ${state.fcFlipped ? "flipped" : ""}">
                  <div class="flip-face"><div class="insp-tag">CLICK OR SPACE TO FLIP</div><h2 style="font-size:22px;margin-top:8px;">${esc(card.front)}</h2></div>
                  <div class="flip-face flip-back"><div class="insp-tag" style="color:var(--accent-ink);">ANSWER</div><p style="font-size:18px;font-weight:700;margin-top:8px;">${esc(card.back)}</p></div>
                </div>
              </div>
              <div class="btn-row" style="justify-content:center;">
                <button class="btn btn-secondary" id="fc-prev">←</button>
                <button class="btn" style="background:var(--red-soft);color:var(--red-ink);" id="fc-fuzz">🔁 Fuzzy (1)</button>
                <button class="btn" style="background:var(--green-soft);color:var(--green-ink);" id="fc-know">✅ Locked +15 XP (2)</button>
                <button class="btn btn-secondary" id="fc-next">→</button>
              </div>`
        }
      `;
    } else {
      // 60-Second Boss Blitz Arcade
      if (!state.blitzActive && !state.blitzOver) {
        inner = `
          <div class="player-card" style="text-align:center;">
            <span class="hero-eyebrow">ARCADE CHALLENGE · PERSONAL BEST: ${state.blitzBest} PTS</span>
            <h1 class="beat-h1" style="margin-top:10px;">60-Second Exam Boss Blitz</h1>
            <p class="beat-sub">Answer rapid-fire scenarios under clock pressure. Combos multiply points (×1 → ×2 → ×3). You get 3 Hearts!</p>
            <div class="concept-pills" style="justify-content:center;margin:20px 0;">
              ${[["all", "All 48 Qs"], ["hrm", "HRM Only"], ["mrs", "MRS Only"]]
                .map(([k, lbl]) => `<button class="c-pill ${state.blitzScope === k ? "active" : ""}" data-bscope="${k}">${lbl}</button>`)
                .join("")}
            </div>
            <button class="btn btn-primary" style="padding:14px 28px;font-size:16px;" id="btn-blitz-start">▶ Launch 60s Blitz</button>
          </div>
        `;
      } else if (state.blitzOver) {
        inner = `
          <div class="player-card" style="text-align:center;">
            <div style="font-size:40px;">${state.blitzHearts > 0 ? "🏁" : "💥"}</div>
            <span class="hero-eyebrow">BLITZ COMPLETE · BEST: ${state.blitzBest}</span>
            <h1 class="beat-h1" style="margin-top:8px;">Score: ${state.blitzScore} pts</h1>
            <p class="beat-sub">You earned +${Math.round(state.blitzScore / 10)} bonus XP for quick recall under pressure!</p>
            <div class="btn-row" style="justify-content:center;margin-top:20px;">
              <button class="btn btn-primary" id="btn-blitz-start">Play Again 🔥</button>
            </div>
          </div>
        `;
      } else {
        const q = state.blitzDeck[state.blitzIdx % state.blitzDeck.length];
        inner = `
          <div class="player-card">
            <div class="blitz-hud">
              <span>❤️ ${"●".repeat(state.blitzHearts)}${"○".repeat(3 - state.blitzHearts)}</span>
              <span>🔥 ×${state.blitzCombo}</span>
              <span>🏆 ${state.blitzScore}</span>
              <span id="blitz-clock" style="color:${state.blitzTime <= 10 ? "var(--red)" : "var(--accent)"};">⏱ ${state.blitzTime}s</span>
            </div>
            <h2 style="font-size:19px;font-weight:800;">${esc(q.question)}</h2>
            <div class="opt-list">
              ${q.options
                .map(
                  (o, oi) =>
                    `<button class="opt-btn" data-blitz-opt="${oi}">${String.fromCharCode(65 + oi)}. ${esc(o)}</button>`
                )
                .join("")}
            </div>
            ${state.blitzLastResult ? `<div class="callout-accent" style="margin-top:12px;">${state.blitzLastResult.ok ? "✅ +Points!" : "❌ Missed!"} ${esc(state.blitzLastResult.explanation)}</div>` : ""}
          </div>
        `;
      }
    }

    document.getElementById("app-main").innerHTML = `<div class="focus-shell">${header}${inner}</div>`;
    document.querySelectorAll("[data-dsub]").forEach((b) => b.addEventListener("click", () => {
      clearInterval(blitzTimerId);
      state.blitzActive = false;
      state.blitzOver = false;
      state.drillSub = b.dataset.dsub;
      saveState();
      renderDrill();
    }));

    if (state.drillSub === "cards") {
      document.querySelectorAll("[data-fcf]").forEach((b) => b.addEventListener("click", () => { state.fcFilter = b.dataset.fcf; state.fcPos = 0; state.fcFlipped = false; saveState(); renderDrill(); }));
      const flip = document.getElementById("fc-flip");
      if (flip) {
        flip.addEventListener("click", () => { state.fcFlipped = !state.fcFlipped; saveState(); renderDrill(); });
        document.getElementById("fc-prev").addEventListener("click", () => { state.fcPos = Math.max(0, state.fcPos - 1); state.fcFlipped = false; saveState(); renderDrill(); });
        document.getElementById("fc-next").addEventListener("click", () => { state.fcPos += 1; state.fcFlipped = false; saveState(); renderDrill(); });
        document.getElementById("fc-fuzz").addEventListener("click", () => {
          const all = [...(window.HRM_DATA.flashcards || []), ...(window.MRS_DATA.flashcards || [])];
          const deck = state.fcFilter === "hrm" ? window.HRM_DATA.flashcards : state.fcFilter === "mrs" ? window.MRS_DATA.flashcards : state.fcFilter === "review" ? all.filter((c) => state.fcStatus[c.id] === "fuzzy") : all;
          const card = deck[state.fcPos % deck.length];
          if (card) state.fcStatus[card.id] = "fuzzy";
          state.fcPos += 1;
          state.fcFlipped = false;
          saveState();
          renderDrill();
        });
        document.getElementById("fc-know").addEventListener("click", () => {
          const all = [...(window.HRM_DATA.flashcards || []), ...(window.MRS_DATA.flashcards || [])];
          const deck = state.fcFilter === "hrm" ? window.HRM_DATA.flashcards : state.fcFilter === "mrs" ? window.MRS_DATA.flashcards : state.fcFilter === "review" ? all.filter((c) => state.fcStatus[c.id] === "fuzzy") : all;
          const card = deck[state.fcPos % deck.length];
          if (card) {
            state.fcStatus[card.id] = "known";
            awardXP(`fc_${card.id}`, 15);
            playChime("good");
          }
          state.fcPos += 1;
          state.fcFlipped = false;
          saveState();
          renderDrill();
        });
      }
    } else {
      document.querySelectorAll("[data-bscope]").forEach((b) => b.addEventListener("click", () => { state.blitzScope = b.dataset.bscope; saveState(); renderDrill(); }));
      const startBtn = document.getElementById("btn-blitz-start");
      if (startBtn) startBtn.addEventListener("click", startBlitz);
      document.querySelectorAll("[data-blitz-opt]").forEach((b) =>
        b.addEventListener("click", () => {
          const oi = Number(b.dataset.blitzOpt);
          const q = state.blitzDeck[state.blitzIdx % state.blitzDeck.length];
          if (oi === q.correctIdx) {
            state.blitzScore += 100 * state.blitzCombo;
            state.blitzCombo = Math.min(3, state.blitzCombo + 1);
            state.streak += 1;
            state.blitzLastResult = { ok: true, explanation: q.explanation };
            playChime("good");
          } else {
            state.blitzHearts -= 1;
            state.blitzCombo = 1;
            state.streak = 0;
            state.blitzLastResult = { ok: false, explanation: q.explanation };
            playChime("bad");
          }
          state.blitzIdx += 1;
          if (state.blitzHearts <= 0) finishBlitz();
          else { saveState(); updateHUD(); renderDrill(); }
        })
      );
    }
  }

  function startBlitz() {
    const hq = (window.HRM_DATA.chapters || []).flatMap((c) => c.quiz || []);
    const mq = (window.MRS_DATA.chapters || []).flatMap((c) => c.quiz || []);
    const pool = state.blitzScope === "hrm" ? hq : state.blitzScope === "mrs" ? mq : [...hq, ...mq];
    state.blitzDeck = [...pool].sort(() => Math.random() - 0.5);
    state.blitzIdx = 0;
    state.blitzScore = 0;
    state.blitzCombo = 1;
    state.blitzHearts = 3;
    state.blitzTime = 60;
    state.blitzLastResult = null;
    state.blitzOver = false;
    state.blitzActive = true;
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
    clearInterval(blitzTimerId);
    state.blitzActive = false;
    state.blitzOver = true;
    if (state.blitzScore > state.blitzBest) state.blitzBest = state.blitzScore;
    awardXP(null, Math.round(state.blitzScore / 10));
    playChime("win");
    launchConfetti();
    saveState();
    renderDrill();
  }

  // ================= 5. EXAM SIMULATOR =================
  function renderSim() {
    const m = Math.floor(state.timerSeconds / 60);
    const s = state.timerSeconds % 60;
    const fmt = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    const col = state.timerSeconds <= 60 ? "var(--red)" : state.timerSeconds <= 300 ? "var(--accent)" : "var(--ink)";

    document.getElementById("app-main").innerHTML = `
      <div class="focus-shell">
        <div class="player-card">
          <span class="hero-eyebrow">180-MINUTE BATTLE PLAN</span>
          <h1 class="beat-h1" style="margin-top:8px;">Never Leave Question 5 Blank</h1>
          <p class="beat-sub">Strict 15-minute parts lock in all 5 questions cleanly under closed-book pressure.</p>

          <div style="margin-top:20px;">
            <div style="font-weight:800;font-size:13px;">HRM 510: 5m Scan + 5 × (5m Plan + 15m Part A + 15m Part B)</div>
            <div class="timeline-bar">
              <div class="t-seg" style="width:5%;background:#57534e;">5m</div>
              <div class="t-seg" style="width:19%;background:#d97706;">Q1 · 35m</div>
              <div class="t-seg" style="width:19%;background:#b45309;">Q2 · 35m</div>
              <div class="t-seg" style="width:19%;background:#d97706;">Q3 · 35m</div>
              <div class="t-seg" style="width:19%;background:#b45309;">Q4 · 35m</div>
              <div class="t-seg" style="width:19%;background:#059669;">Q5 · 35m</div>
            </div>
            <div style="font-weight:800;font-size:13px;">MRS 511: 20-Mk Conceptualisation + Q4 ("36→5 HOW") + Remaining 3 Questions</div>
            <div class="timeline-bar">
              <div class="t-seg" style="width:5%;background:#57534e;">Scan</div>
              <div class="t-seg" style="width:20%;background:#0284c7;">20-Mk Wire</div>
              <div class="t-seg" style="width:20%;background:#0369a1;">Q4 HOW</div>
              <div class="t-seg" style="width:18.3%;background:#0284c7;">Q · 33m</div>
              <div class="t-seg" style="width:18.3%;background:#0369a1;">Q · 33m</div>
              <div class="t-seg" style="width:18.4%;background:#059669;">Final</div>
            </div>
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
        </div>
      </div>
    `;
    document.getElementById("btn-sim-go").addEventListener("click", () => {
      state.timerRunning = !state.timerRunning;
      clearInterval(simTimerId);
      if (state.timerRunning) {
        simTimerId = setInterval(() => {
          if (state.timerSeconds > 0) {
            state.timerSeconds -= 1;
            const d = document.getElementById("sim-digits");
            if (d) {
              const mm = Math.floor(state.timerSeconds / 60);
              const ss = state.timerSeconds % 60;
              d.textContent = `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
              d.style.color = state.timerSeconds <= 60 ? "var(--red)" : state.timerSeconds <= 300 ? "var(--accent)" : "var(--ink)";
            }
          } else {
            state.timerRunning = false;
            clearInterval(simTimerId);
          }
        }, 1000);
      }
      renderSim();
    });
    document.getElementById("btn-sim-rst").addEventListener("click", () => { clearInterval(simTimerId); state.timerRunning = false; state.timerSeconds = 900; renderSim(); });
    document.getElementById("btn-sim-5m").addEventListener("click", () => { clearInterval(simTimerId); state.timerRunning = false; state.timerSeconds = 300; renderSim(); });
  }

  // ================= GLOBAL BINDINGS =================
  function bindTopEvents() {
    document.querySelectorAll("[data-course-pick]").forEach((b) =>
      b.addEventListener("click", () => {
        state.course = b.dataset.coursePick;
        if (state.mode === "mission") state.mode = "map";
        saveState();
        renderAll();
      })
    );
    document.querySelectorAll("[data-mode]").forEach((b) =>
      b.addEventListener("click", () => {
        clearInterval(blitzTimerId);
        state.blitzActive = false;
        state.mode = b.dataset.mode;
        saveState();
        renderAll();
      })
    );
    document.getElementById("btn-sound").addEventListener("click", () => {
      state.soundOn = !state.soundOn;
      saveState();
      updateHUD();
    });
    document.getElementById("btn-theme").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState();
      updateHUD();
    });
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
    else if (state.mode === "mission") renderMission();
    else if (state.mode === "lab") renderStandaloneLab();
    else if (state.mode === "drill") renderDrill();
    else renderSim();
  }

  bindTopEvents();
  renderAll();
})();
