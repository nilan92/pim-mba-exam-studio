(function () {
  "use strict";

  const STORE_KEY = "pim_exam_reels_v1";

  function defaultState() {
    return {
      feed: "all", // "all" | "hrm" | "mrs" | "quiz" | "saved"
      xp: 0,
      streak: 0,
      watched: {}, // { reelId: true }
      saved: {}, // { reelId: true }
      flippedTraps: {}, // { reelId: true }
      quizAns: {}, // { reelId: oi }
      blurOn: false,
      autoSpeak: false,
      activeIdx: 0,
      // Mini-lab state
      amrd: { a: 9, m: 8, r: 0, d: 8 },
      twS: { d: 0, o: 0, b: 0 },
      caseIdx: 0,
      caseGuess: {},
      modTarget: "box",
      noirIdx: 0,
      noirGuess: {},
      dartQ: "hl",
      alpha: 0.78,
      spssIdx: 0,
      spssGuess: {},
    };
  }

  let state = loadState();
  let currentList = [];
  let speakingReelId = null;
  let audioCtx = null;
  let observer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      return { ...defaultState(), ...JSON.parse(raw) };
    } catch (_) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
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
      const safe = esc(term).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (!safe) continue;
      const re = new RegExp(`(${safe})`, "gi");
      html = html
        .split(/(<[^>]+>)/g)
        .map((c) => (c.startsWith("<") ? c : c.replace(re, '<span class="blur-term">$1</span>')))
        .join("");
    }
    return html;
  }

  function chime(type) {
    if (typeof window === "undefined") return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!audioCtx) audioCtx = new AC();
      const now = audioCtx.currentTime;
      const tone = (f, s, d, v = 0.05) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f, s);
        g.gain.setValueAtTime(v, s);
        g.gain.exponentialRampToValueAtTime(0.001, s + d);
        o.connect(g);
        g.connect(audioCtx.destination);
        o.start(s);
        o.stop(s + d);
      };
      if (type === "good") { tone(523.25, now, 0.11); tone(659.25, now + 0.08, 0.15); }
      else if (type === "bad") tone(210, now, 0.16);
      else if (type === "like") tone(740, now, 0.10, 0.04);
    } catch (_) {}
  }

  function confetti() {
    const canvas = document.getElementById("confetti-canvas");
    if (!canvas || typeof canvas.getContext !== "function") return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth || 1200;
    canvas.height = window.innerHeight || 800;
    const cols = ["#f59e0b", "#38bdf8", "#34d399", "#fb7185", "#fde047"];
    const pts = Array.from({ length: 55 }, () => ({
      x: Math.random() * canvas.width,
      y: -15 - Math.random() * 100,
      vx: (Math.random() - 0.5) * 5,
      vy: 3 + Math.random() * 4,
      s: 6 + Math.random() * 5,
      c: cols[Math.floor(Math.random() * cols.length)],
    }));
    let f = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pts.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.12; ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s * 0.6); });
      if (++f < 75 && typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(step);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    step();
  }

  function stopVoice() {
    speakingReelId = null;
    if (typeof window !== "undefined" && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    document.querySelectorAll(".rail-btn.speaking").forEach((b) => b.classList.remove("speaking"));
  }

  function speakReel(reel) {
    if (typeof window === "undefined" || !window.speechSynthesis || !reel?.spokenScript) return;
    if (speakingReelId === reel.id) {
      stopVoice();
      return;
    }
    stopVoice();
    try {
      const utt = new SpeechSynthesisUtterance(reel.spokenScript);
      utt.rate = 1.05;
      utt.lang = reel.course === "mrs" ? "en-GB" : "en-US";
      speakingReelId = reel.id;
      const btn = document.querySelector(`[data-voice="${reel.id}"]`);
      if (btn) btn.classList.add("speaking");
      utt.onend = () => { speakingReelId = null; if (btn) btn.classList.remove("speaking"); };
      window.speechSynthesis.speak(utt);
    } catch (_) {}
  }

  function getAllReelsInterleaved() {
    const h = window.REELS_HRM || [];
    const m = window.REELS_MRS || [];
    const out = [];
    const max = Math.max(h.length, m.length);
    for (let i = 0; i < max; i++) {
      if (h[i]) out.push(h[i]);
      if (m[i]) out.push(m[i]);
    }
    return out;
  }

  function getFeedList() {
    const all = getAllReelsInterleaved();
    if (state.feed === "hrm") return window.REELS_HRM || [];
    if (state.feed === "mrs") return window.REELS_MRS || [];
    if (state.feed === "quiz") return all.filter((r) => ["quiz", "trap", "lab"].includes(r.type));
    if (state.feed === "saved") return all.filter((r) => state.saved[r.id]);
    return all;
  }

  function updateStats() {
    const allCount = (window.REELS_HRM?.length || 0) + (window.REELS_MRS?.length || 0);
    const seen = Object.keys(state.watched).length;
    const savedN = Object.keys(state.saved).filter((k) => state.saved[k]).length;
    const elSeen = document.getElementById("side-seen");
    const elXp = document.getElementById("side-xp");
    const elStr = document.getElementById("side-streak");
    const elSav = document.getElementById("saved-count");
    if (elSeen) elSeen.textContent = `${seen}/${allCount}`;
    if (elXp) elXp.textContent = `${state.xp} XP`;
    if (elStr) elStr.textContent = `🔥 ${state.streak}`;
    if (elSav) elSav.textContent = String(savedN);

    document.querySelectorAll(".feed-pill").forEach((p) => p.classList.toggle("active", p.dataset.feed === state.feed));
    const bVoice = document.getElementById("btn-desk-voice");
    const bBlur = document.getElementById("btn-desk-blur");
    if (bVoice) bVoice.classList.toggle("on", state.autoSpeak);
    if (bBlur) bBlur.classList.toggle("on", state.blurOn);
    document.getElementById("phone-shell")?.classList.toggle("blur-on", state.blurOn);
  }

  function renderMiniLabHtml(labId, reelId) {
    if (labId === "amrd") {
      const { a, m, r, d } = state.amrd;
      const sc = Math.round((a * m * r * d) / 100);
      return `<div class="mini-lab-box" data-lab-wrap="${reelId}">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:13px;">Slide Any Factor to 0:</strong>
          <span style="font-family:var(--font-mono);font-size:24px;font-weight:900;color:${sc === 0 ? "#fb7185" : "#34d399"};">${sc}%</span>
        </div>
        ${[["a", "Ability (A)", a], ["m", "Motivation (M)", m], ["r", "Clarity (R)", r], ["d", "Support (D)", d]]
          .map(([k, lbl, v]) => `<div class="mini-slider-row"><span>${lbl}</span><input type="range" min="0" max="10" value="${v}" data-rl-amrd="${k}"/><span>${v}</span></div>`)
          .join("")}
        <div style="font-size:12px;color:${sc === 0 ? "#fecdd3" : "#a7f3d0"};font-weight:700;">
          ${sc === 0 ? "💥 ZERO WIPEOUT! Training (A) wastes money when another gear is 0!" : "✅ All 4 gears working! Try pulling R or D to 0."}
        </div>
      </div>`;
    }
    if (labId === "12s") {
      const t = window.HRM_DATA.twelveS;
      const dr = t.drivers[state.twS.d] || t.drivers[0];
      const ou = t.outcomes[state.twS.o] || t.outcomes[0];
      const bs = t.bsc[state.twS.b] || t.bsc[0];
      return `<div class="mini-lab-box" data-lab-wrap="${reelId}">
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          ${t.drivers.map((x, i) => `<button class="rq-opt ${i === state.twS.d ? "correct" : ""}" style="padding:5px 8px;font-size:11px;" data-rl-12d="${i}">${esc(x.title)}</button>`).join("")}
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          ${t.outcomes.map((x, i) => `<button class="rq-opt ${i === state.twS.o ? "correct" : ""}" style="padding:5px 8px;font-size:11px;" data-rl-12o="${i}">${esc(x.code)}</button>`).join("")}
          ${t.bsc.map((x, i) => `<button class="rq-opt ${i === state.twS.b ? "correct" : ""}" style="padding:5px 8px;font-size:11px;" data-rl-12b="${i}">${esc(x.code)}</button>`).join("")}
        </div>
        <div class="exam-pill-box" style="font-size:12px;">🚂 ${esc(dr.title)} → 🚃 ${esc(ou.code)} → 🏆 ${esc(bs.title)} (${esc(bs.metric)})</div>
      </div>`;
    }
    if (labId === "cases") {
      const cases = window.HRM_DATA.cases || [];
      const c = cases[state.caseIdx % cases.length];
      const g = state.caseGuess[c.id];
      const opts = [c.bestModel, ...(c.distractorModels || []).slice(0, 2)].sort();
      return `<div class="mini-lab-box" data-lab-wrap="${reelId}">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:13px;color:#fde68a;">${esc(c.name)}</strong>
          <button class="rq-opt" style="padding:4px 9px;font-size:11px;" data-rl-nextcase="1">Next Case 🎲</button>
        </div>
        <div style="font-size:13px;line-height:1.35;">${esc(c.symptomClue)}</div>
        <div class="rq-opts">${opts.map((o) => `<button class="rq-opt ${g ? (o === c.bestModel ? "correct" : o === g ? "wrong" : "") : ""}" style="padding:7px 10px;font-size:12px;" data-rl-cguess="${esc(o)}">${esc(o)}</button>`).join("")}</div>
        ${g === c.bestModel ? `<div class="exam-pill-box" style="font-size:12px;">✅ Fix: ${esc(c.irtooSkeleton.O2)}</div>` : ""}
      </div>`;
    }
    if (labId === "concept") {
      const ok = state.modTarget === "wire";
      return `<div class="mini-lab-box" data-lab-wrap="${reelId}">
        <svg viewBox="0 0 420 155" width="100%" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="75" width="95" height="44" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="57" y="101" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">IV (Left)</text>
          <line x1="105" y1="97" x2="302" y2="97" stroke="#38bdf8" stroke-width="3"/><polygon points="306,97 295,91 295,103" fill="#38bdf8"/>
          <rect x="308" y="75" width="100" height="44" rx="10" fill="#064e3b" stroke="#34d399" stroke-width="2"/><text x="358" y="101" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">DV (Right)</text>
          <rect x="148" y="12" width="124" height="36" rx="9" fill="${ok ? "#064e3b" : "#4c0519"}" stroke="${ok ? "#34d399" : "#fb7185"}" stroke-width="2"/><text x="210" y="34" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">MODERATOR</text>
          ${ok ? `<line x1="210" y1="48" x2="210" y2="91" stroke="#34d399" stroke-width="3" stroke-dasharray="5 3"/><circle cx="210" cy="97" r="5" fill="#34d399"/>` : `<line x1="240" y1="48" x2="335" y2="73" stroke="#fb7185" stroke-width="3" stroke-dasharray="5 3"/><circle cx="338" cy="75" r="5" fill="#fb7185"/>`}
        </svg>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button class="rq-opt ${!ok ? "wrong" : ""}" style="padding:8px;font-size:12px;" data-rl-mod="box">❌ Hit DV Box</button>
          <button class="rq-opt ${ok ? "correct" : ""}" style="padding:8px;font-size:12px;" data-rl-mod="wire">✅ Hit Wire!</button>
        </div>
        <div style="font-size:12px;font-weight:800;color:${ok ? "#a7f3d0" : "#fecdd3"};">${ok ? "✅ 20/20 LOCKED! Moderator always strikes the connecting line!" : "🚨 0 MARKS! Touching a box turns it into an IV. Tap Hit Wire!"}</div>
      </div>`;
    }
    if (labId === "noir") {
      const items = window.MRS_DATA.noirItems || [];
      const it = items[state.noirIdx % items.length];
      const g = state.noirGuess[it.id];
      return `<div class="mini-lab-box" data-lab-wrap="${reelId}">
        <div style="font-size:14px;font-weight:800;color:#bae6fd;">"${esc(it.prompt)}"</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          ${["Nominal", "Ordinal", "Interval", "Ratio"].map((sc) => `<button class="rq-opt ${g ? (sc === it.scale ? "correct" : sc === g ? "wrong" : "") : ""}" style="padding:8px;font-size:12px;" data-rl-noir="${sc}">${sc}</button>`).join("")}
        </div>
        ${g ? `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><span style="font-size:12px;color:#a7f3d0;">${esc(it.explanation)}</span><button class="rq-opt" style="padding:5px 9px;font-size:11px;white-space:nowrap;" data-rl-nextnoir="1">Next →</button></div>` : ""}
      </div>`;
    }
    if (labId === "dartboard") {
      const al = state.alpha;
      const isGood = state.dartQ === "hh";
      const dots = isGood ? [[0,0],[4,-4],[-5,3],[3,5],[-3,-5]] : [[22,-20],[27,-17],[19,-24],[25,-22],[21,-15]];
      return `<div class="mini-lab-box" data-lab-wrap="${reelId}">
        <div style="display:flex;gap:6px;">
          <button class="rq-opt ${!isGood ? "wrong" : ""}" style="flex:1;padding:7px;font-size:12px;" data-rl-dart="hl">🤒 37°C Thermometer</button>
          <button class="rq-opt ${isGood ? "correct" : ""}" style="flex:1;padding:7px;font-size:12px;" data-rl-dart="hh">🎯 True Bullseye</button>
        </div>
        <div style="display:flex;align-items:center;gap:12px;">
          <svg viewBox="0 0 110 110" width="84" height="84"><circle cx="55" cy="55" r="46" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="2"/><circle cx="55" cy="55" r="26" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="2"/><circle cx="55" cy="55" r="10" fill="none" stroke="#38bdf8" stroke-width="2"/>${dots.map(([dx, dy]) => `<circle cx="${55 + dx}" cy="${55 + dy}" r="4" fill="${isGood ? "#34d399" : "#fb7185"}"/>`).join("")}</svg>
          <div style="font-size:12px;line-height:1.35;">${isGood ? "✅ High Reliability + High Validity." : "❌ Reliable (tight cluster) yet INVALID (reads 37°C during a fever!)."}</div>
        </div>
        <div class="mini-slider-row"><span>Alpha (α)</span><input type="range" min="0.45" max="0.95" step="0.01" value="${al}" data-rl-alpha="1"/><span style="color:${al >= 0.7 ? "#34d399" : "#fb7185"};">${al.toFixed(2)}</span></div>
      </div>`;
    }
    // spss
    const cards = window.MRS_DATA.spssCards || [];
    const sc = cards[state.spssIdx % cards.length];
    const g = state.spssGuess[sc.id];
    return `<div class="mini-lab-box" data-lab-wrap="${reelId}">
      <div style="display:flex;gap:5px;flex-wrap:wrap;">
        ${cards.map((c, i) => `<button class="rq-opt ${i === state.spssIdx ? "correct" : ""}" style="padding:4px 7px;font-size:11px;" data-rl-spss="${i}">${esc(c.highlightStat.split(" ")[0])}</button>`).join("")}
      </div>
      <div style="font-size:13px;font-weight:800;">${esc(sc.question)}</div>
      <div class="rq-opts">${sc.choices.map((ch, i) => `<button class="rq-opt ${g !== undefined ? (i === sc.correctIdx ? "correct" : i === g ? "wrong" : "") : ""}" style="padding:7px 10px;font-size:12px;" data-rl-sans="${i}">${esc(ch)}</button>`).join("")}</div>
      ${g !== undefined ? `<div class="exam-pill-box" style="font-size:12px;">🔧 ${esc(sc.acFix)}</div>` : ""}
    </div>`;
  }

  function renderReelCard(r, idx, total) {
    const liked = !!state.saved[r.id];
    const typeLabel =
      r.type === "trap" ? "🚨 EXAM TRAP" : r.type === "case" ? "🏢 REAL CASE" : r.type === "quiz" ? "🎯 POP QUIZ" : r.type === "lab" ? "🧪 PLAY LAB" : "🎬 CONCEPT";
    const visualBlock = r.visualChapId && typeof window.renderChapterVisual === "function"
      ? `<div class="svg-reel-wrap">${window.renderChapterVisual(r.visualChapId)}</div>`
      : `<div class="big-stat-hero">${esc(r.bigStat || "⚡")}</div>`;

    let middle = "";
    if (r.type === "trap") {
      const flipped = !!state.flippedTraps[r.id];
      middle = `
        <div class="trap-box wrong"><div class="teach-label" style="color:#fecdd3;">❌ Don't Write This (Gets a B-)</div><div class="teach-text">${highlightTerms(r.wrongLine, r.keyTerms)}</div></div>
        ${
          flipped
            ? `<div class="trap-box right"><div class="teach-label" style="color:#a7f3d0;">✅ Write This Instead (91+ A+)</div><div class="teach-text">${highlightTerms(r.rightLine, r.keyTerms)}</div>${r.whyItWorks ? `<div style="margin-top:8px;font-size:13px;opacity:0.92;">💡 <strong>Why:</strong> ${esc(r.whyItWorks)}</div>` : ""}</div>`
            : `<button class="trap-flip-btn" data-flip-trap="${esc(r.id)}">⚡ Tap to See the Simple 91+ Fix (+20 XP)</button>`
        }
        ${r.picture ? `<div class="teach-card picture-card"><div class="teach-label">🧠 Think of It Like...</div><div class="teach-text">${highlightTerms(r.picture, r.keyTerms)}</div></div>` : ""}
      `;
    } else if (r.type === "quiz") {
      const ans = state.quizAns[r.id];
      const answered = ans !== undefined;
      middle = `
        <div style="font-size:16px;font-weight:800;line-height:1.4;">${esc(r.question)}</div>
        <div class="rq-opts">
          ${(r.options || [])
            .map((o, oi) => {
              let cls = "rq-opt";
              if (answered) { if (oi === r.correctIdx) cls += " correct"; else if (oi === ans) cls += " wrong"; }
              return `<button class="${cls}" ${answered ? "disabled" : ""} data-rq="${esc(r.id)}" data-oi="${oi}">${String.fromCharCode(65 + oi)}. ${esc(o)}</button>`;
            })
            .join("")}
        </div>
        ${answered ? `<div class="rq-exp"><strong>${ans === r.correctIdx ? "✅ Yes! (+25 XP)" : "💡 Here's why:"}</strong> ${esc(r.explanation)}</div>` : ""}
      `;
    } else if (r.type === "lab") {
      middle = `
        ${r.explain ? `<div class="teach-card"><div class="teach-label">💬 What You're Testing</div><div class="teach-text">${highlightTerms(r.explain, r.keyTerms)}</div></div>` : ""}
        ${renderMiniLabHtml(r.labId, r.id)}
        <div class="exam-pill-box">✍️ ${highlightTerms(r.examPunchline, r.keyTerms)}</div>
      `;
    } else {
      middle = `
        ${
          r.explain
            ? `<div class="teach-card"><div class="teach-label">💬 What It Actually Means</div><div class="teach-text">${highlightTerms(r.explain, r.keyTerms)}</div></div>`
            : `<div class="beats-stack">${(r.beats || []).map((b) => `<div class="beat-line">${highlightTerms(b, r.keyTerms)}</div>`).join("")}</div>`
        }
        ${r.picture ? `<div class="teach-card picture-card"><div class="teach-label">🧠 Think of It Like...</div><div class="teach-text">${highlightTerms(r.picture, r.keyTerms)}</div></div>` : ""}
        <div class="exam-pill-box">✍️ <strong>Exam Move:</strong> ${highlightTerms(r.examPunchline, r.keyTerms)}</div>
      `;
    }

    return `
      <section class="reel ac-${esc(r.accent || "amber")}" data-reel-id="${esc(r.id)}" data-reel-idx="${idx}">
        <div class="reel-content">
          <div class="reel-tags">
            <span class="r-chip">${r.course === "mrs" ? "MRS 511" : "HRM 510"}</span>
            <span class="r-chip neutral">${typeLabel}</span>
            <span class="r-chip neutral">${esc(r.tag)}</span>
          </div>
          ${visualBlock}
          <h2 class="reel-hook">${esc(r.hook)}</h2>
          ${middle}
          ${idx === 0 ? `<div class="swipe-hint">↑ Swipe up or press ↓ for next Reel</div>` : ""}
        </div>

        <div class="reel-rail">
          <button class="rail-btn ${liked ? "liked" : ""}" data-like="${esc(r.id)}" aria-label="Save Reel">
            <span class="rail-circle">${liked ? "❤️" : "🤍"}</span>
            <span>${liked ? "Saved" : "Save"}</span>
          </button>
          <button class="rail-btn ${speakingReelId === r.id ? "speaking" : ""}" data-voice="${esc(r.id)}" aria-label="Listen">
            <span class="rail-circle">🔊</span>
            <span>Listen</span>
          </button>
          <button class="rail-btn" data-sheet="${esc(r.id)}" aria-label="A+ Secret">
            <span class="rail-circle">🧠</span>
            <span>A+</span>
          </button>
          <button class="rail-btn ${state.blurOn ? "active" : ""}" data-blur="1" aria-label="Blur Recall">
            <span class="rail-circle">🙈</span>
            <span>Test</span>
          </button>
        </div>
      </section>
    `;
  }

  function openSheet(reel) {
    const ds = reel.deepSheet || {};
    document.getElementById("sheet-body").innerHTML = `
      <div class="sheet-tile"><small>🎓 Scholar to Drop</small><div>${esc(ds.scholar)}</div></div>
      <div class="sheet-tile"><small>🏢 Real Case Proof</small><div>${esc(ds.caseProof)}</div></div>
      <div class="sheet-tile" style="border-color:#10b981;"><small style="color:#a7f3d0;">⚡ Challenge the Theory (91+ Edge)</small><div>${esc(ds.challengeEdge)}</div></div>
      <div class="sheet-tile" style="border-color:#fb7185;"><small style="color:#fecdd3;">🚨 Examiner Radar &amp; Exclusion</small><div>${esc(ds.radarWarning)}</div></div>
      <div class="sheet-tile"><small>✍️ Exact Exam Sentence</small><div><strong>${esc(reel.examPunchline)}</strong></div></div>
    `;
    document.getElementById("sheet-backdrop").classList.remove("hidden");
    document.getElementById("aplus-sheet").classList.remove("hidden");
  }

  function closeSheet() {
    document.getElementById("sheet-backdrop").classList.add("hidden");
    document.getElementById("aplus-sheet").classList.add("hidden");
  }

  function refreshSingleLab(reel) {
    const sec = document.querySelector(`section[data-reel-id="${reel.id}"]`);
    if (!sec) return;
    const box = sec.querySelector(`[data-lab-wrap="${reel.id}"]`);
    if (!box) return;
    box.outerHTML = renderMiniLabHtml(reel.labId, reel.id);
    bindLabEvents(sec, reel);
  }

  function bindLabEvents(sec, reel) {
    sec.querySelectorAll("[data-rl-amrd]").forEach((inp) =>
      inp.addEventListener("input", () => { state.amrd[inp.dataset.rlAmrd] = Number(inp.value); saveState(); refreshSingleLab(reel); })
    );
    sec.querySelectorAll("[data-rl-12d]").forEach((b) => b.addEventListener("click", () => { state.twS.d = Number(b.dataset.rl12d); saveState(); refreshSingleLab(reel); }));
    sec.querySelectorAll("[data-rl-12o]").forEach((b) => b.addEventListener("click", () => { state.twS.o = Number(b.dataset.rl12o); saveState(); refreshSingleLab(reel); }));
    sec.querySelectorAll("[data-rl-12b]").forEach((b) => b.addEventListener("click", () => { state.twS.b = Number(b.dataset.rl12b); saveState(); refreshSingleLab(reel); }));
    sec.querySelectorAll("[data-rl-nextcase]").forEach((b) => b.addEventListener("click", () => { state.caseIdx += 1; saveState(); refreshSingleLab(reel); }));
    sec.querySelectorAll("[data-rl-cguess]").forEach((b) =>
      b.addEventListener("click", () => {
        const cases = window.HRM_DATA.cases || [];
        const c = cases[state.caseIdx % cases.length];
        state.caseGuess[c.id] = b.dataset.rlCguess;
        chime(b.dataset.rlCguess === c.bestModel ? "good" : "bad");
        saveState();
        refreshSingleLab(reel);
      })
    );
    sec.querySelectorAll("[data-rl-mod]").forEach((b) =>
      b.addEventListener("click", () => {
        state.modTarget = b.dataset.rlMod;
        chime(state.modTarget === "wire" ? "good" : "bad");
        if (state.modTarget === "wire") confetti();
        saveState();
        refreshSingleLab(reel);
      })
    );
    sec.querySelectorAll("[data-rl-noir]").forEach((b) =>
      b.addEventListener("click", () => {
        const items = window.MRS_DATA.noirItems || [];
        const it = items[state.noirIdx % items.length];
        state.noirGuess[it.id] = b.dataset.rlNoir;
        chime(b.dataset.rlNoir === it.scale ? "good" : "bad");
        saveState();
        refreshSingleLab(reel);
      })
    );
    sec.querySelectorAll("[data-rl-nextnoir]").forEach((b) => b.addEventListener("click", () => { state.noirIdx += 1; saveState(); refreshSingleLab(reel); }));
    sec.querySelectorAll("[data-rl-dart]").forEach((b) => b.addEventListener("click", () => { state.dartQ = b.dataset.rlDart; saveState(); refreshSingleLab(reel); }));
    sec.querySelectorAll("[data-rl-alpha]").forEach((i) => i.addEventListener("input", () => { state.alpha = Number(i.value); saveState(); refreshSingleLab(reel); }));
    sec.querySelectorAll("[data-rl-spss]").forEach((b) => b.addEventListener("click", () => { state.spssIdx = Number(b.dataset.rlSpss); saveState(); refreshSingleLab(reel); }));
    sec.querySelectorAll("[data-rl-sans]").forEach((b) =>
      b.addEventListener("click", () => {
        const cards = window.MRS_DATA.spssCards || [];
        const sc = cards[state.spssIdx % cards.length];
        state.spssGuess[sc.id] = Number(b.dataset.rlSans);
        chime(Number(b.dataset.rlSans) === sc.correctIdx ? "good" : "bad");
        saveState();
        refreshSingleLab(reel);
      })
    );
  }

  function toggleLike(reelId, sectionEl, showBurst) {
    state.saved[reelId] = !state.saved[reelId];
    if (state.saved[reelId]) {
      state.xp += 10;
      chime("like");
      if (showBurst && sectionEl) {
        const h = document.createElement("div");
        h.className = "heart-pop";
        h.textContent = "❤️";
        sectionEl.appendChild(h);
        setTimeout(() => h.remove(), 750);
      }
    }
    saveState();
    updateStats();
    const btn = document.querySelector(`[data-like="${reelId}"]`);
    if (btn) {
      btn.classList.toggle("liked", !!state.saved[reelId]);
      btn.querySelector(".rail-circle").textContent = state.saved[reelId] ? "❤️" : "🤍";
      btn.querySelector("span:last-child").textContent = state.saved[reelId] ? "Saved" : "Save";
    }
  }

  function renderFeed() {
    stopVoice();
    currentList = getFeedList();
    const feedEl = document.getElementById("reels-feed");
    if (!currentList.length) {
      feedEl.innerHTML = `<section class="reel ac-cobalt"><div class="reel-content" style="text-align:center;"><div class="big-stat-hero">❤️</div><h2 class="reel-hook">No Saved Reels Yet</h2><p style="color:var(--muted);">Double-tap or hit ❤️ Save on any Reel to build your morning cram feed!</p></div></section>`;
      document.getElementById("reel-counter").textContent = "0 / 0";
      document.getElementById("top-progress-fill").style.width = "0%";
      updateStats();
      return;
    }

    feedEl.innerHTML = currentList.map((r, i) => renderReelCard(r, i, currentList.length)).join("");
    feedEl.scrollTop = 0;
    state.activeIdx = 0;
    updateCounter(0);
    updateStats();

    // Bind events per Reel
    currentList.forEach((r) => {
      const sec = feedEl.querySelector(`section[data-reel-id="${r.id}"]`);
      if (!sec) return;
      sec.querySelectorAll(".blur-term").forEach((sp) => sp.addEventListener("click", (e) => { e.stopPropagation(); sp.classList.toggle("unblurred"); }));
      sec.querySelector(`[data-like="${r.id}"]`)?.addEventListener("click", () => toggleLike(r.id, sec, true));
      sec.querySelector(`[data-voice="${r.id}"]`)?.addEventListener("click", () => speakReel(r));
      sec.querySelector(`[data-sheet="${r.id}"]`)?.addEventListener("click", () => openSheet(r));
      sec.querySelector(`[data-blur="1"]`)?.addEventListener("click", () => {
        state.blurOn = !state.blurOn;
        saveState();
        updateStats();
        document.querySelectorAll('[data-blur="1"]').forEach((b) => b.classList.toggle("active", state.blurOn));
      });

      // Double-tap anywhere on card to Save
      let lastTap = 0;
      sec.addEventListener("click", (e) => {
        if (e.target.closest("button, input, a, .blur-term")) return;
        const now = Date.now();
        if (now - lastTap < 300) {
          if (!state.saved[r.id]) toggleLike(r.id, sec, true);
        }
        lastTap = now;
      });

      // Trap flip
      const flipBtn = sec.querySelector(`[data-flip-trap="${r.id}"]`);
      if (flipBtn) {
        flipBtn.addEventListener("click", () => {
          state.flippedTraps[r.id] = true;
          state.xp += 20;
          chime("good");
          saveState();
          updateStats();
          flipBtn.outerHTML = `<div class="trap-box right"><div class="teach-label" style="color:#a7f3d0;">✅ Write This Instead (91+ A+)</div><div class="teach-text">${highlightTerms(r.rightLine, r.keyTerms)}</div>${r.whyItWorks ? `<div style="margin-top:8px;font-size:13px;opacity:0.92;">💡 <strong>Why:</strong> ${esc(r.whyItWorks)}</div>` : ""}</div>`;
        });
      }

      // Quiz options
      sec.querySelectorAll(`[data-rq="${r.id}"]`).forEach((btn) =>
        btn.addEventListener("click", () => {
          const oi = Number(btn.dataset.oi);
          state.quizAns[r.id] = oi;
          if (oi === r.correctIdx) { state.xp += 25; state.streak += 1; chime("good"); confetti(); }
          else { state.streak = 0; chime("bad"); }
          saveState();
          updateStats();
          const idx = currentList.findIndex((x) => x.id === r.id);
          sec.outerHTML = renderReelCard(r, idx, currentList.length);
          // Re-bind non-quiz rail actions on replaced section
          const newSec = feedEl.querySelector(`section[data-reel-id="${r.id}"]`);
          if (newSec) {
            newSec.querySelector(`[data-like="${r.id}"]`)?.addEventListener("click", () => toggleLike(r.id, newSec, true));
            newSec.querySelector(`[data-voice="${r.id}"]`)?.addEventListener("click", () => speakReel(r));
            newSec.querySelector(`[data-sheet="${r.id}"]`)?.addEventListener("click", () => openSheet(r));
            newSec.querySelector(`[data-blur="1"]`)?.addEventListener("click", () => { state.blurOn = !state.blurOn; saveState(); updateStats(); });
          }
        })
      );

      if (r.type === "lab") bindLabEvents(sec, r);
    });

    setupObserver(feedEl);
  }

  function updateCounter(idx) {
    state.activeIdx = idx;
    const total = currentList.length || 1;
    const cEl = document.getElementById("reel-counter");
    const pEl = document.getElementById("top-progress-fill");
    if (cEl) cEl.textContent = `${idx + 1} / ${total}`;
    if (pEl) pEl.style.width = `${Math.round(((idx + 1) / total) * 100)}%`;

    const cur = currentList[idx];
    if (cur && !state.watched[cur.id]) {
      state.watched[cur.id] = true;
      state.xp += 5;
      saveState();
      updateStats();
    }
    if (cur && state.autoSpeak) speakReel(cur);
  }

  function setupObserver(feedEl) {
    if (observer) observer.disconnect();
    if (typeof IntersectionObserver !== "function") return;
    observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && e.intersectionRatio >= 0.6) {
            const idx = Number(e.target.dataset.reelIdx);
            if (idx !== state.activeIdx) {
              stopVoice();
              updateCounter(idx);
            }
          }
        }
      },
      { root: feedEl, threshold: 0.65 }
    );
    feedEl.querySelectorAll("section.reel").forEach((s) => observer.observe(s));
  }

  function scrollByReel(delta) {
    const feedEl = document.getElementById("reels-feed");
    if (!feedEl || !currentList.length) return;
    const nextIdx = Math.max(0, Math.min(currentList.length - 1, state.activeIdx + delta));
    const target = feedEl.querySelector(`section[data-reel-idx="${nextIdx}"]`);
    if (target && typeof target.scrollIntoView === "function") target.scrollIntoView({ behavior: "smooth" });
    updateCounter(nextIdx);
  }

  function bindGlobal() {
    document.querySelectorAll(".feed-pill").forEach((p) =>
      p.addEventListener("click", () => { state.feed = p.dataset.feed; saveState(); renderFeed(); })
    );
    document.getElementById("btn-close-sheet")?.addEventListener("click", closeSheet);
    document.getElementById("sheet-backdrop")?.addEventListener("click", closeSheet);
    document.getElementById("btn-desk-up")?.addEventListener("click", () => scrollByReel(-1));
    document.getElementById("btn-desk-down")?.addEventListener("click", () => scrollByReel(1));
    document.getElementById("btn-desk-voice")?.addEventListener("click", () => {
      state.autoSpeak = !state.autoSpeak;
      if (!state.autoSpeak) stopVoice();
      else if (currentList[state.activeIdx]) speakReel(currentList[state.activeIdx]);
      saveState();
      updateStats();
    });
    document.getElementById("btn-desk-blur")?.addEventListener("click", () => {
      state.blurOn = !state.blurOn;
      saveState();
      updateStats();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "j") { e.preventDefault(); scrollByReel(1); }
      else if (e.key === "ArrowUp" || e.key === "k") { e.preventDefault(); scrollByReel(-1); }
      else if (e.code === "Space") { e.preventDefault(); if (currentList[state.activeIdx]) speakReel(currentList[state.activeIdx]); }
      else if (e.key.toLowerCase() === "l" && currentList[state.activeIdx]) {
        const cur = currentList[state.activeIdx];
        toggleLike(cur.id, document.querySelector(`section[data-reel-id="${cur.id}"]`), true);
      } else if (e.key.toLowerCase() === "a" && currentList[state.activeIdx]) {
        openSheet(currentList[state.activeIdx]);
      } else if (e.key === "Escape") {
        closeSheet();
      }
    });
  }

  bindGlobal();
  renderFeed();
})();
