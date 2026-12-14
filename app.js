(function () {
  "use strict";

  const STORAGE_KEY = "pim_exam_studio_v1";

  const defaultState = () => ({
    course: "hrm",
    mode: "chapters",
    theme: "light",
    activeChapId: { hrm: "hrm-01", mrs: "mrs-01" },
    activeStep: "story",
    activeNodeId: {},
    exploredNodes: {}, // { chapId: [nodeId, ...] }
    quizAnswers: {}, // { chapId: { qIdx: chosenIdx } }
    masteredChaps: {}, // { chapId: true }
    streak: 0,
    activeLab: "amrd",
    amrd: { a: 8, m: 7, r: 8, d: 7 },
    twelveS: { driverIdx: 0, outcomeIdx: 0, bscIdx: 0 },
    activeCaseIdx: 0,
    caseGuesses: {}, // { caseId: chosenModel }
    concept: { hasMed: true, modTarget: "wire", hasIvs: 2 },
    dartQuadrant: "hh",
    cronbachAlpha: 0.78,
    noirIdx: 0,
    noirScore: 0,
    noirAnswered: {},
    activeSpssIdx: 0,
    spssGuesses: {},
    fcFilter: "all",
    fcPos: 0,
    fcFlipped: false,
    fcStatus: {}, // { cardId: "known" | "fuzzy" }
    timerSeconds: 900,
    timerRunning: false,
  });

  let state = loadState();
  let timerInterval = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return { ...defaultState(), ...JSON.parse(raw), timerRunning: false };
    } catch (_) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      const toSave = { ...state, timerRunning: false };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (_) {}
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getCourseData(courseId) {
    return courseId === "mrs" ? window.MRS_DATA : window.HRM_DATA;
  }

  function getActiveChapter() {
    const data = getCourseData(state.course);
    const cid = state.activeChapId[state.course];
    return data.chapters.find((c) => c.id === cid) || data.chapters[0];
  }

  function initThemeAndCourse() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.documentElement.setAttribute("data-course", state.course);
    document.getElementById("btn-theme").textContent = state.theme === "dark" ? "🌙" : "☀️";
    document.querySelectorAll(".course-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.coursePick === state.course);
    });
    document.querySelectorAll(".mode-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.mode === state.mode);
    });
    document.querySelectorAll(".view").forEach((v) => {
      v.classList.toggle("active", v.id === "view-" + state.mode);
    });
  }

  function updateHeaderXP() {
    const hrm = window.HRM_DATA?.chapters || [];
    const mrs = window.MRS_DATA?.chapters || [];
    const total = hrm.length + mrs.length;
    const mastered = [...hrm, ...mrs].filter((c) => state.masteredChaps[c.id]).length;
    document.getElementById("xp-mastered").textContent = `${mastered}/${total} Mastered`;
    document.getElementById("xp-streak").textContent = `${state.streak} Streak`;
  }

  // ================= CHAPTERS VIEW =================
  function renderChaptersView() {
    const data = getCourseData(state.course);
    const chaps = data.chapters;
    const activeChap = getActiveChapter();

    document.getElementById("sidebar-course-name").textContent = data.courseTitle;
    const masteredCount = chaps.filter((c) => state.masteredChaps[c.id]).length;
    const pct = Math.round((masteredCount / chaps.length) * 100);
    document.getElementById("course-progress-fill").style.width = `${pct}%`;
    document.getElementById("course-progress-label").textContent = `${masteredCount} of ${chaps.length} chapters mastered (${pct}%)`;

    const query = (document.getElementById("chapter-search").value || "").trim().toLowerCase();
    const listEl = document.getElementById("chapter-list");
    const filtered = chaps.filter((c) => {
      if (!query) return true;
      const hay = `${c.num} ${c.badge} ${c.title} ${c.tagline} ${(c.model?.items || []).map((x) => x.label + " " + x.example).join(" ")}`.toLowerCase();
      return hay.includes(query);
    });

    listEl.innerHTML = filtered
      .map((c) => {
        const isActive = c.id === activeChap.id;
        const isMastered = !!state.masteredChaps[c.id];
        return `<button class="chap-item ${isActive ? "active" : ""} ${isMastered ? "mastered" : ""}" data-chap-pick="${esc(c.id)}">
          <span class="chap-num">${isMastered ? "✓" : esc(c.num)}</span>
          <div>
            <div class="chap-item-title">${esc(c.title)}</div>
            <div class="chap-item-sub">${esc(c.badge)}</div>
          </div>
        </button>`;
      })
      .join("") || `<div style="padding:12px;color:var(--muted);font-size:13px;">No matching chapters found.</div>`;

    listEl.querySelectorAll("[data-chap-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pauseChapterAudio();
        state.activeChapId[state.course] = btn.dataset.chapPick;
        state.activeStep = "story";
        saveState();
        renderChaptersView();
      });
    });

    // Stage header
    document.getElementById("chap-badge").textContent = activeChap.badge;
    const statusPill = document.getElementById("chap-status-pill");
    const isMastered = !!state.masteredChaps[activeChap.id];
    const seenArr = state.exploredNodes[activeChap.id] || [];
    const ansObj = state.quizAnswers[activeChap.id] || {};
    if (isMastered) {
      statusPill.textContent = "Mastered ✓";
      statusPill.className = "pill pill-green";
    } else if (seenArr.length > 0 || Object.keys(ansObj).length > 0) {
      statusPill.textContent = "In Progress";
      statusPill.className = "pill pill-accent";
    } else {
      statusPill.textContent = "Ready to Learn";
      statusPill.className = "pill pill-muted";
    }

    document.getElementById("chap-title").textContent = `${activeChap.num}. ${activeChap.title}`;
    document.getElementById("chap-tagline").textContent = activeChap.tagline;

    const audioEl = document.getElementById("chap-audio");
    if (audioEl.getAttribute("src") !== activeChap.audioSrc) {
      audioEl.setAttribute("src", activeChap.audioSrc);
      audioEl.load();
    }

    // Tab counters
    const totalNodes = (activeChap.model?.items || []).length;
    document.getElementById("model-explored-badge").textContent = `${seenArr.length}/${totalNodes}`;
    const quizRight = (activeChap.quiz || []).filter((q, qi) => ansObj[qi] === q.correctIdx).length;
    document.getElementById("quiz-score-badge").textContent = `${quizRight}/${(activeChap.quiz || []).length}`;

    document.querySelectorAll(".step-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.step === state.activeStep);
    });

    renderStepBody(activeChap);

    const markBtn = document.getElementById("btn-mark-mastered");
    markBtn.classList.toggle("done", isMastered);
    markBtn.textContent = isMastered ? "Mastered ✓ (Click to Reset)" : "Mark Chapter Mastered ✓";

    const steps = ["story", "model", "upgrade", "quiz"];
    const stepIdx = steps.indexOf(state.activeStep);
    document.getElementById("btn-prev-step").disabled = stepIdx === 0 && chaps[0].id === activeChap.id;
    document.getElementById("btn-next-step").textContent = stepIdx === 3 ? "Next Chapter →" : "Next Step →";
  }

  function pauseChapterAudio() {
    const audioEl = document.getElementById("chap-audio");
    if (audioEl && !audioEl.paused) audioEl.pause();
  }

  function renderStepBody(chap) {
    const container = document.getElementById("step-content");
    if (state.activeStep === "story") {
      const paras = (chap.story?.paragraphs || []).map((p) => `<p class="story-p">${esc(p)}</p>`).join("");
      container.innerHTML = `
        <div class="story-card">
          <div class="story-headline">${esc(chap.story?.headline)}</div>
          ${paras}
          <div class="takeaway-box">🎯 ${esc(chap.story?.takeaway)}</div>
        </div>
      `;
    } else if (state.activeStep === "model") {
      const items = chap.model?.items || [];
      const curNodeId = state.activeNodeId[chap.id] || (items[0] && items[0].id);
      if (curNodeId && !(state.exploredNodes[chap.id] || []).includes(curNodeId)) {
        state.exploredNodes[chap.id] = [...(state.exploredNodes[chap.id] || []), curNodeId];
        saveState();
        document.getElementById("model-explored-badge").textContent = `${state.exploredNodes[chap.id].length}/${items.length}`;
      }
      const seen = state.exploredNodes[chap.id] || [];
      const activeNode = items.find((x) => x.id === curNodeId) || items[0];

      const isPyramid = chap.model?.type === "pyramid";
      const gridHtml = isPyramid
        ? `<div style="display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:14px;">` +
          items
            .map((it, idx) => {
              const w = Math.min(100, 58 + idx * 11);
              return `<button class="node-btn ${it.id === activeNode?.id ? "active" : ""} ${seen.includes(it.id) ? "seen" : ""}" style="width:${w}%;max-width:720px;" data-node-pick="${esc(it.id)}">
                <div class="node-code">${esc(it.code)}</div>
                <div class="node-label">${esc(it.label)}</div>
              </button>`;
            })
            .join("") +
          `</div>`
        : `<div class="model-grid">` +
          items
            .map((it) => `<button class="node-btn ${it.id === activeNode?.id ? "active" : ""} ${seen.includes(it.id) ? "seen" : ""}" data-node-pick="${esc(it.id)}">
              <div class="node-code">${esc(it.code)}</div>
              <div class="node-label">${esc(it.label)}</div>
            </button>`)
            .join("") +
          `</div>`;

      container.innerHTML = `
        <div>
          <div style="font-size:19px;font-weight:800;">${esc(chap.model?.title)}</div>
          <div style="font-size:14px;color:var(--muted);margin-top:2px;">${esc(chap.model?.subtitle)}</div>
          ${gridHtml}
          ${activeNode ? `
          <div class="node-inspector">
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="pill pill-accent">${esc(activeNode.code)}</span>
              <strong style="font-size:18px;">${esc(activeNode.label)}</strong>
            </div>
            <div class="insp-block">
              <div class="insp-tag">1. In Plain English</div>
              <div class="insp-text">${esc(activeNode.plainEnglish)}</div>
            </div>
            <div class="insp-block">
              <div class="insp-tag">2. Real Story / Example</div>
              <div class="insp-text">${esc(activeNode.example)}</div>
            </div>
            <div class="insp-block" style="border-left:4px solid var(--green);">
              <div class="insp-tag" style="color:var(--green-ink);">3. Drop This Exact Sentence in Your Exam</div>
              <div class="insp-text" style="font-weight:700;">"${esc(activeNode.examLine)}"</div>
            </div>
          </div>` : ""}
        </div>
      `;

      container.querySelectorAll("[data-node-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nid = btn.dataset.nodePick;
          state.activeNodeId[chap.id] = nid;
          const prev = state.exploredNodes[chap.id] || [];
          if (!prev.includes(nid)) state.exploredNodes[chap.id] = [...prev, nid];
          saveState();
          renderChaptersView();
        });
      });
    } else if (state.activeStep === "upgrade") {
      const up = chap.upgrade || {};
      container.innerHTML = `
        <div>
          <div style="font-size:19px;font-weight:800;">${esc(up.trapTitle)}</div>
          <div class="compare-grid">
            <div class="compare-box avg">
              <div class="compare-head">❌ What B- Students Write (Avoid)</div>
              <p style="font-size:15px;">${esc(up.averageAnswer)}</p>
            </div>
            <div class="compare-box aplus">
              <div class="compare-head">✅ 91+ A+ Distinction Edge</div>
              <p style="font-size:15px;font-weight:600;">${esc(up.aPlusAnswer)}</p>
            </div>
          </div>
          <div class="radar-hook-grid">
            <div class="info-card" style="border-left:5px solid var(--red);">
              <div class="insp-tag" style="color:var(--red-ink);">🚨 Examiner Radar &amp; Exclusions</div>
              <p style="font-size:15px;font-weight:600;">${esc(up.radarAlert)}</p>
            </div>
            <div class="info-card" style="border-left:5px solid var(--accent);">
              <div class="insp-tag" style="color:var(--accent-ink);">🧠 Sticky Memory Hook</div>
              <p style="font-size:15px;font-weight:700;">${esc(up.memoryHook)}</p>
            </div>
          </div>
        </div>
      `;
    } else if (state.activeStep === "quiz") {
      const qs = chap.quiz || [];
      const ans = state.quizAnswers[chap.id] || {};
      container.innerHTML = qs
        .map((q, qi) => {
          const picked = ans[qi];
          const answered = picked !== undefined;
          const optsHtml = (q.options || [])
            .map((opt, oi) => {
              let cls = "quiz-opt";
              if (answered) {
                if (oi === q.correctIdx) cls += " correct";
                else if (oi === picked) cls += " wrong";
              }
              return `<button class="${cls}" ${answered ? "disabled" : ""} data-quiz-q="${qi}" data-quiz-opt="${oi}">${String.fromCharCode(65 + oi)}. ${esc(opt)}</button>`;
            })
            .join("");

          return `<div class="quiz-card">
            <div class="quiz-q">Q${qi + 1}. ${esc(q.question)}</div>
            <div class="quiz-opts">${optsHtml}</div>
            ${answered ? `<div class="quiz-exp"><strong>${picked === q.correctIdx ? "✅ Spot on!" : "💡 Not quite:"}</strong> ${esc(q.explanation)}</div>` : ""}
          </div>`;
        })
        .join("");

      container.querySelectorAll("[data-quiz-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qi = Number(btn.dataset.quizQ);
          const oi = Number(btn.dataset.quizOpt);
          const q = qs[qi];
          state.quizAnswers[chap.id] = state.quizAnswers[chap.id] || {};
          state.quizAnswers[chap.id][qi] = oi;
          if (oi === q.correctIdx) state.streak += 1;
          else state.streak = 0;

          // Auto-master chapter when both MCQs answered correctly
          const allRight = qs.every((qq, idx) => state.quizAnswers[chap.id][idx] === qq.correctIdx);
          if (allRight) state.masteredChaps[chap.id] = true;

          saveState();
          updateHeaderXP();
          renderChaptersView();
        });
      });
    }
  }

  // ================= INTERACTIVE LABS VIEW =================
  const LAB_LIST = [
    { id: "amrd", label: "HRM · A×M×R×D Simulator" },
    { id: "12s", label: "HRM · 12S Chain Builder" },
    { id: "cases", label: "HRM · 7 Cases Roulette" },
    { id: "concept", label: "MRS · 20-Mk Conceptual Canvas" },
    { id: "dartboard", label: "MRS · Dartboard, α & NOIR" },
    { id: "spss", label: "MRS · SPSS Executive Detective" },
  ];

  function renderLabsView() {
    const sel = document.getElementById("labs-selector");
    sel.innerHTML = LAB_LIST.map(
      (l) => `<button class="lab-pill ${state.activeLab === l.id ? "active" : ""}" data-lab-pick="${l.id}">${esc(l.label)}</button>`
    ).join("");
    sel.querySelectorAll("[data-lab-pick]").forEach((b) => {
      b.addEventListener("click", () => {
        state.activeLab = b.dataset.labPick;
        saveState();
        renderLabsView();
      });
    });

    const stage = document.getElementById("lab-stage");
    if (state.activeLab === "amrd") renderLabAMRD(stage);
    else if (state.activeLab === "12s") renderLab12S(stage);
    else if (state.activeLab === "cases") renderLabCases(stage);
    else if (state.activeLab === "concept") renderLabConcept(stage);
    else if (state.activeLab === "dartboard") renderLabDartboard(stage);
    else renderLabSPSS(stage);
  }

  function renderLabAMRD(stage) {
    const { a, m, r, d } = state.amrd;
    const score = Math.round((a * m * r * d) / 100);
    let diagnosis = "Balanced high-performing engine — coaching & stretch goals unlock peak GLOW.";
    const zeros = [["A (Ability)", a], ["M (Motivation)", m], ["R (Role Clarity)", r], ["D (Direction/Support)", d]].filter((x) => x[1] === 0);
    if (zeros.length) {
      diagnosis = `MULTIPLICATIVE WIPEOUT! Because ${zeros[0][0]} = 0, total performance collapses to ZERO even if the employee is a genius! Never prescribe L&D training when the real bottleneck is Motivation, Role Clarity, or Manager Direction.`;
    } else if (score < 25) {
      diagnosis = "Bottleneck alert: One weak link drags the whole product down. Fix the lowest factor first before buying new training workshops.";
    } else if (d <= 3) {
      diagnosis = "Great talent stuck under weak manager Direction (D). Apply 360° coaching and clear quarterly expectations.";
    }

    const rRing = 62;
    const circ = 2 * Math.PI * rRing;
    const offset = circ - (score / 100) * circ;

    stage.innerHTML = `
      <div class="lab-grid-2">
        <div>
          <h3 style="font-size:21px;font-weight:900;">Why P = A × M × R × D Is Multiplicative (Ch. 7)</h3>
          <p style="font-size:14px;color:var(--muted);margin:6px 0 18px;">Drag any slider to 0 to prove why training an employee (raising A) is useless if Role Clarity (R) or Motivation (M) is missing.</p>
          ${[
            ["a", "A · Ability & Skill (Hire / Train)", a],
            ["m", "M · Motivation & Willingness (Reward / Engage)", m],
            ["r", "R · Role Clarity & Job Scope (JD / Onboarding)", r],
            ["d", "D · Direction, Resources & Boss Support", d],
          ]
            .map(
              ([k, lbl, val]) => `<div class="slider-row">
              <div class="slider-head"><span>${lbl}</span><span style="font-family:var(--font-mono);color:var(--accent);">${val}/10</span></div>
              <input type="range" min="0" max="10" value="${val}" data-amrd-key="${k}" />
            </div>`
            )
            .join("")}
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
            <button class="btn btn-secondary" data-amrd-preset="9,8,0,8">Clarity = 0 Trap</button>
            <button class="btn btn-secondary" data-amrd-preset="9,7,8,2">Toxic Boss (D=2)</button>
            <button class="btn btn-secondary" data-amrd-preset="8,8,8,8">Balanced Team</button>
          </div>
        </div>
        <div class="gauge-box">
          <svg width="160" height="160" viewBox="0 0 160 160">
            <circle cx="80" cy="80" r="${rRing}" fill="none" stroke="var(--border)" stroke-width="14"/>
            <circle cx="80" cy="80" r="${rRing}" fill="none" stroke="${score === 0 ? "var(--red)" : "var(--accent)"}" stroke-width="14"
              stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" stroke-linecap="round" transform="rotate(-90 80 80)"/>
            <text x="80" y="86" text-anchor="middle" fill="var(--ink)" font-size="30" font-weight="900" font-family="var(--font-mono)">${score}%</text>
          </svg>
          <div style="font-family:var(--font-mono);font-weight:800;font-size:14px;margin-top:6px;">
            ${a} × ${m} × ${r} × ${d} ÷ 100 = ${score}% Performance
          </div>
          <div class="insp-block" style="margin-top:14px;text-align:left;border-left:4px solid ${score === 0 ? "var(--red)" : "var(--green)"};">
            <div class="insp-tag">Live Manager Diagnosis</div>
            <div class="insp-text">${esc(diagnosis)}</div>
          </div>
        </div>
      </div>
    `;

    stage.querySelectorAll("[data-amrd-key]").forEach((inp) => {
      inp.addEventListener("input", () => {
        state.amrd[inp.dataset.amrdKey] = Number(inp.value);
        saveState();
        renderLabAMRD(stage);
      });
    });
    stage.querySelectorAll("[data-amrd-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [pa, pm, pr, pd] = btn.dataset.amrdPreset.split(",").map(Number);
        state.amrd = { a: pa, m: pm, r: pr, d: pd };
        saveState();
        renderLabAMRD(stage);
      });
    });
  }

  function renderLab12S(stage) {
    const t = window.HRM_DATA.twelveS;
    const dr = t.drivers[state.twelveS.driverIdx] || t.drivers[0];
    const out = t.outcomes[state.twelveS.outcomeIdx] || t.outcomes[0];
    const bsc = t.bsc[state.twelveS.bscIdx] || t.bsc[0];

    stage.innerHTML = `
      <h3 style="font-size:21px;font-weight:900;">Dharmasiri's 12S Value Chain Builder (Left → Right Rule!)</h3>
      <p style="font-size:14px;color:var(--muted);margin:6px 0 18px;">Prof. Dharmasiri warns: trace <strong>one concrete Driver → Say/Stay/Strive → Balanced Scorecard</strong>. Never go round and round!</p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;">
        <div class="info-card">
          <div class="insp-tag">Step 1 · Pick 1 of 5 Drivers</div>
          <div style="display:grid;gap:6px;margin-top:8px;">
            ${t.drivers.map((d, i) => `<button class="quiz-opt ${i === state.twelveS.driverIdx ? "correct" : ""}" data-12s-d="${i}"><strong>${esc(d.code)}:</strong> ${esc(d.title)}</button>`).join("")}
          </div>
        </div>
        <div class="info-card">
          <div class="insp-tag">Step 2 · Pick Employee Outcome</div>
          <div style="display:grid;gap:6px;margin-top:8px;">
            ${t.outcomes.map((o, i) => `<button class="quiz-opt ${i === state.twelveS.outcomeIdx ? "correct" : ""}" data-12s-o="${i}"><strong>${esc(o.code)}:</strong> ${esc(o.title)}</button>`).join("")}
          </div>
        </div>
        <div class="info-card">
          <div class="insp-tag">Step 3 · Balanced Scorecard Win</div>
          <div style="display:grid;gap:6px;margin-top:8px;">
            ${t.bsc.map((b, i) => `<button class="quiz-opt ${i === state.twelveS.bscIdx ? "correct" : ""}" data-12s-b="${i}"><strong>${esc(b.code)}:</strong> ${esc(b.title)}</button>`).join("")}
          </div>
        </div>
      </div>
      <div class="insp-block" style="margin-top:18px;border-left:5px solid var(--accent);">
        <div class="insp-tag" style="color:var(--accent-ink);">Generated 91+ Exam Paragraph (Left → Right Chain)</div>
        <p style="font-size:16px;font-weight:600;margin-top:6px;">
          "To solve disengagement, management should strengthen <strong>${esc(dr.title)}</strong> (${esc(dr.meaning)}—for example, ${esc(dr.example)}).
          Under Dharmasiri's 12S model, this directly boosts employee <strong>${esc(out.code)}</strong> (${esc(out.meaning)}), driving measurable <strong>${esc(bsc.title)}</strong> Balanced Scorecard results (${esc(bsc.metric)})."
        </p>
      </div>
    `;
    stage.querySelectorAll("[data-12s-d]").forEach((b) => b.addEventListener("click", () => { state.twelveS.driverIdx = Number(b.dataset["12sD"]); saveState(); renderLab12S(stage); }));
    stage.querySelectorAll("[data-12s-o]").forEach((b) => b.addEventListener("click", () => { state.twelveS.outcomeIdx = Number(b.dataset["12sO"]); saveState(); renderLab12S(stage); }));
    stage.querySelectorAll("[data-12s-b]").forEach((b) => b.addEventListener("click", () => { state.twelveS.bscIdx = Number(b.dataset["12sB"]); saveState(); renderLab12S(stage); }));
  }

  function renderLabCases(stage) {
    const cases = window.HRM_DATA.cases;
    const c = cases[state.activeCaseIdx] || cases[0];
    const guess = state.caseGuesses[c.id];
    const options = [c.bestModel, ...(c.distractorModels || [])].sort();

    stage.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <div>
          <h3 style="font-size:21px;font-weight:900;">First 7 Guaranteed Exam Cases Roulette (100% Pool)</h3>
          <p style="font-size:14px;color:var(--muted);">Your single closed-book exam case comes from Chapters 1–7. Diagnose each before peeking!</p>
        </div>
        <button class="btn btn-primary" id="btn-rand-case">Draw Random Case 🎲</button>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
        ${cases.map((cs, idx) => `<button class="lab-pill ${idx === state.activeCaseIdx ? "active" : ""}" data-case-pick="${idx}">${idx + 1}. ${esc(cs.name.split(" ")[0])}</button>`).join("")}
      </div>
      <div class="story-card">
        <div class="stage-meta"><span class="pill pill-accent">${esc(c.chapter)}</span><strong>${esc(c.name)}</strong></div>
        <p style="font-size:17px;font-weight:700;margin-top:12px;">${esc(c.symptomClue)}</p>
      </div>
      <div style="margin-top:16px;">
        <div style="font-weight:800;font-size:15px;margin-bottom:8px;">Which model fits this case BEST?</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          ${options
            .map((opt) => {
              let cls = "quiz-opt";
              if (guess) {
                if (opt === c.bestModel) cls += " correct";
                else if (opt === guess) cls += " wrong";
              }
              return `<button class="${cls}" data-case-guess="${esc(opt)}">${esc(opt)}</button>`;
            })
            .join("")}
        </div>
      </div>
      ${
        guess === c.bestModel
          ? `<div class="insp-block" style="margin-top:16px;border-left:5px solid var(--green);">
              <div class="insp-tag" style="color:var(--green-ink);">✅ Diagnosis + 15-Minute IRTOO Skeleton Unlocked!</div>
              <p style="font-size:15px;margin-bottom:10px;">${esc(c.diagnosis)}</p>
              <div style="display:grid;gap:6px;font-size:14px;">
                <div><strong>I (Issue):</strong> ${esc(c.irtooSkeleton.I)}</div>
                <div><strong>R (Root Cause / Rule):</strong> ${esc(c.irtooSkeleton.R)}</div>
                <div><strong>T (Theory / Tool):</strong> ${esc(c.irtooSkeleton.T)}</div>
                <div><strong>O1 (Challenge Outcome):</strong> ${esc(c.irtooSkeleton.O1)}</div>
                <div><strong>O2 (Operational Fix):</strong> ${esc(c.irtooSkeleton.O2)}</div>
              </div>
            </div>`
          : guess
          ? `<div class="quiz-exp" style="margin-top:12px;">Not quite — look closely at the core symptom in ${esc(c.chapter)} and try the right framework!</div>`
          : ""
      }
    `;

    document.getElementById("btn-rand-case").addEventListener("click", () => {
      state.activeCaseIdx = Math.floor(Math.random() * cases.length);
      saveState();
      renderLabCases(stage);
    });
    stage.querySelectorAll("[data-case-pick]").forEach((b) =>
      b.addEventListener("click", () => {
        state.activeCaseIdx = Number(b.dataset.casePick);
        saveState();
        renderLabCases(stage);
      })
    );
    stage.querySelectorAll("[data-case-guess]").forEach((b) =>
      b.addEventListener("click", () => {
        state.caseGuesses[c.id] = b.dataset.caseGuess;
        saveState();
        renderLabCases(stage);
      })
    );
  }

  function renderLabConcept(stage) {
    const { hasMed, modTarget } = state.concept;
    const isCorrect = modTarget === "wire";
    stage.innerHTML = `
      <h3 style="font-size:21px;font-weight:900;">Dr. Sakunthala's Guaranteed 20-Mark Conceptualisation Lab</h3>
      <p style="font-size:14px;color:var(--muted);margin:6px 0 16px;">Test the #1 diagram rule from Session 6: click where the <strong>Moderator</strong> arrow connects and watch how examiners grade it.</p>
      <div class="lab-grid-2">
        <div>
          <div class="info-card" style="margin-bottom:14px;">
            <div class="insp-tag">Controls</div>
            <label style="display:flex;align-items:center;gap:10px;font-weight:700;margin:10px 0;cursor:pointer;">
              <input type="checkbox" id="chk-med" ${hasMed ? "checked" : ""} /> Include Mediator (Time t2 · H atop box)
            </label>
            <div style="font-weight:700;font-size:14px;margin:12px 0 6px;">Where should Moderator (Age) point?</div>
            <div style="display:grid;gap:8px;">
              <button class="quiz-opt ${modTarget === "box" ? "wrong" : ""}" data-mod-pick="box">❌ Point directly to the DV Box</button>
              <button class="quiz-opt ${modTarget === "wire" ? "correct" : ""}" data-mod-pick="wire">✅ Point perpendicularly ONTO the connecting line</button>
            </div>
          </div>
          <div class="compare-box ${isCorrect ? "aplus" : "avg"}">
            <div class="compare-head">${isCorrect ? "✅ 20/20 Marks Locked!" : "🚨 Examiner Trap Triggered!"}</div>
            <p style="font-size:14px;font-weight:600;">
              ${
                isCorrect
                  ? "Spot on! A Moderator alters the STRENGTH or DIRECTION of the relationship between two variables—so its arrow MUST touch the connecting wire. Put H labels cleanly near arrows/above Mediator box, never invent unasked variables!"
                  : "Dr. Sakunthala fails diagrams where a Moderator arrow touches a box! Touching a box turns it into another Independent Variable. Move it onto the connecting wire!"
              }
            </p>
          </div>
        </div>
        <div class="info-card" style="text-align:center;">
          <svg viewBox="0 0 660 360" width="100%" xmlns="http://www.w3.org/2000/svg">
            <rect x="20" y="135" width="150" height="72" rx="12" fill="var(--surface)" stroke="var(--accent)" stroke-width="2.5"/>
            <text x="95" y="162" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="800" font-family="monospace">IV</text>
            <text x="95" y="185" text-anchor="middle" fill="var(--ink)" font-size="15" font-weight="700">Ease of Use</text>

            ${
              hasMed
                ? `<line x1="170" y1="171" x2="245" y2="171" stroke="var(--accent)" stroke-width="3"/>
                   <polygon points="248,171 236,164 236,178" fill="var(--accent)"/>
                   <text x="208" y="156" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="800">H1</text>
                   <rect x="250" y="135" width="155" height="72" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.5"/>
                   <text x="327" y="124" text-anchor="middle" fill="var(--green)" font-size="13" font-weight="800">H2 (H atop box!)</text>
                   <text x="327" y="162" text-anchor="middle" fill="var(--accent-ink)" font-size="12" font-weight="800" font-family="monospace">MEDIATOR (t2)</text>
                   <text x="327" y="185" text-anchor="middle" fill="var(--ink)" font-size="15" font-weight="700">Attitude</text>
                   <line x1="405" y1="171" x2="495" y2="171" stroke="var(--accent)" stroke-width="3"/>`
                : `<line x1="170" y1="171" x2="495" y2="171" stroke="var(--accent)" stroke-width="3"/>
                   <text x="270" y="156" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="800">H1</text>`
            }
            <polygon points="498,171 486,164 486,178" fill="var(--accent)"/>

            <rect x="500" y="135" width="140" height="72" rx="12" fill="var(--green-soft)" stroke="var(--green)" stroke-width="2.5"/>
            <text x="570" y="162" text-anchor="middle" fill="var(--green-ink)" font-size="12" font-weight="800" font-family="monospace">DV (RIGHT)</text>
            <text x="570" y="185" text-anchor="middle" fill="var(--ink)" font-size="15" font-weight="700">System Usage</text>

            <!-- Moderator -->
            <rect x="370" y="20" width="160" height="64" rx="12" fill="${isCorrect ? "var(--accent-soft)" : "var(--red-soft)"}" stroke="${isCorrect ? "var(--green)" : "var(--red)"}" stroke-width="2.5"/>
            <text x="450" y="44" text-anchor="middle" fill="${isCorrect ? "var(--green-ink)" : "var(--red-ink)"}" font-size="12" font-weight="800" font-family="monospace">MODERATOR</text>
            <text x="450" y="66" text-anchor="middle" fill="var(--ink)" font-size="15" font-weight="700">Employee Age</text>

            ${
              isCorrect
                ? `<line x1="450" y1="84" x2="450" y2="164" stroke="var(--green)" stroke-width="3" stroke-dasharray="6 4"/>
                   <polygon points="450,168 443,156 457,156" fill="var(--green)"/>
                   <circle cx="450" cy="171" r="6" fill="var(--green)"/>
                   <text x="466" y="122" fill="var(--green)" font-size="13" font-weight="800">H3 (MOD)</text>`
                : `<line x1="470" y1="84" x2="555" y2="132" stroke="var(--red)" stroke-width="3" stroke-dasharray="6 4"/>
                   <polygon points="558,134 544,132 552,121" fill="var(--red)"/>
                   <text x="542" y="102" fill="var(--red)" font-size="12" font-weight="800">WRONG: HITS BOX!</text>`
            }
            <text x="330" y="290" text-anchor="middle" fill="var(--muted)" font-size="13">Format Check: Draw clear boxes, bold labels/headings, directional H1–H3 below.</text>
          </svg>
        </div>
      </div>
    `;
    document.getElementById("chk-med").addEventListener("change", (e) => {
      state.concept.hasMed = e.target.checked;
      saveState();
      renderLabConcept(stage);
    });
    stage.querySelectorAll("[data-mod-pick]").forEach((b) =>
      b.addEventListener("click", () => {
        state.concept.modTarget = b.dataset.modPick;
        saveState();
        renderLabConcept(stage);
      })
    );
  }

  function renderLabDartboard(stage) {
    const qMap = {
      hh: { title: "High Reliability + High Validity (Bullseye!)", desc: "Consistent AND measuring the true concept. Example: calibrated weighing scale + Cronbach α ≥ 0.70.", dots: [[0,0],[5,-5],[-6,4],[4,6],[-4,-6]] },
      hl: { title: "High Reliability + Low Validity (Broken 37°C Thermometer!)", desc: "Reads 37.0°C reliably every morning—even when you have a 40°C fever! Very consistent, measuring the wrong thing.", dots: [[36,-32],[42,-28],[32,-38],[40,-36],[34,-26]] },
      lh: { title: "Low Reliability + Moderate/Uncertain Validity", desc: "Averages loosely near truth, but individual readings wobble wildly—cannot trust predictions.", dots: [[-16,-14],[22,-8],[-20,18],[12,24],[2,-26]] },
      ll: { title: "Low Reliability + Low Validity (Random Noise)", desc: "Neither consistent nor accurate. Measurement variance drowns out your signal.", dots: [[-46,-30],[48,-22],[-30,44],[36,46],[6,-54]] },
    };
    const q = qMap[state.dartQuadrant] || qMap.hh;
    const alpha = state.cronbachAlpha;
    const alphaPass = alpha >= 0.7;

    const noirItems = window.MRS_DATA.noirItems || [];
    const nItem = noirItems[state.noirIdx % noirItems.length];
    const nGuess = state.noirAnswered[nItem.id];

    stage.innerHTML = `
      <div class="lab-grid-2">
        <div>
          <h3 style="font-size:21px;font-weight:900;">Validity vs. Reliability Dartboard + α ≥ 0.70</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0;">
            ${Object.entries({ hh: "High Rel · High Val", hl: "High Rel · Low Val", lh: "Low Rel · Near Center", ll: "Low Rel · Low Val" })
              .map(([k, lbl]) => `<button class="lab-pill ${state.dartQuadrant === k ? "active" : ""}" data-dart="${k}">${lbl}</button>`)
              .join("")}
          </div>
          <div style="text-align:center;background:var(--surface-2);border-radius:16px;padding:16px;">
            <svg viewBox="0 0 220 180" width="220" height="180">
              <circle cx="110" cy="90" r="72" fill="none" stroke="var(--border)" stroke-width="3"/>
              <circle cx="110" cy="90" r="48" fill="none" stroke="var(--border)" stroke-width="3"/>
              <circle cx="110" cy="90" r="22" fill="none" stroke="var(--accent)" stroke-width="3"/>
              ${q.dots.map(([dx, dy]) => `<circle cx="${110 + dx}" cy="${90 + dy}" r="6" fill="${state.dartQuadrant === "hh" ? "var(--green)" : "var(--red)"}"/>`).join("")}
            </svg>
            <div style="font-weight:800;font-size:15px;">${esc(q.title)}</div>
            <p style="font-size:13px;color:var(--muted);margin-top:4px;">${esc(q.desc)}</p>
          </div>
          <div class="slider-row" style="margin-top:16px;">
            <div class="slider-head"><span>Cronbach's Alpha (α) Gate</span><span style="font-family:var(--font-mono);color:${alphaPass ? "var(--green)" : "var(--red)"};">α = ${alpha.toFixed(2)} (${alphaPass ? "PASS ≥ 0.70" : "FAIL < 0.70"})</span></div>
            <input type="range" min="0.40" max="0.95" step="0.01" value="${alpha}" id="slider-alpha" />
          </div>
        </div>

        <div class="info-card">
          <div class="insp-tag" style="color:var(--accent-ink);">NOIR Scale Sorter Mini-Game (${state.noirScore}/${noirItems.length} Correct)</div>
          <div style="font-size:18px;font-weight:800;margin:8px 0;">"${esc(nItem.prompt)}"</div>
          <p style="font-size:13px;color:var(--muted);margin-bottom:12px;">Hint: ${esc(nItem.hint)}</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${["Nominal", "Ordinal", "Interval", "Ratio"]
              .map((sc) => {
                let cls = "quiz-opt";
                if (nGuess) {
                  if (sc === nItem.scale) cls += " correct";
                  else if (sc === nGuess) cls += " wrong";
                }
                return `<button class="${cls}" ${nGuess ? "disabled" : ""} data-noir-pick="${sc}">${sc}</button>`;
              })
              .join("")}
          </div>
          ${
            nGuess
              ? `<div class="quiz-exp" style="margin-top:12px;"><strong>${nGuess === nItem.scale ? "✅ Correct!" : "💡 Note:"}</strong> ${esc(nItem.explanation)}</div>
                 <button class="btn btn-primary" style="margin-top:12px;" id="btn-next-noir">Next Variable →</button>`
              : ""
          }
        </div>
      </div>
    `;
    stage.querySelectorAll("[data-dart]").forEach((b) => b.addEventListener("click", () => { state.dartQuadrant = b.dataset.dart; saveState(); renderLabDartboard(stage); }));
    document.getElementById("slider-alpha").addEventListener("input", (e) => { state.cronbachAlpha = Number(e.target.value); saveState(); renderLabDartboard(stage); });
    stage.querySelectorAll("[data-noir-pick]").forEach((b) =>
      b.addEventListener("click", () => {
        const sc = b.dataset.noirPick;
        state.noirAnswered[nItem.id] = sc;
        if (sc === nItem.scale) state.noirScore += 1;
        saveState();
        renderLabDartboard(stage);
      })
    );
    const nextBtn = document.getElementById("btn-next-noir");
    if (nextBtn) nextBtn.addEventListener("click", () => { state.noirIdx = (state.noirIdx + 1) % noirItems.length; saveState(); renderLabDartboard(stage); });
  }

  function renderLabSPSS(stage) {
    const cards = window.MRS_DATA.spssCards || [];
    const sc = cards[state.activeSpssIdx] || cards[0];
    const guess = state.spssGuesses[sc.id];

    stage.innerHTML = `
      <h3 style="font-size:21px;font-weight:900;">NDA Plant SPSS Executive Detective (Ch. 9 · Zero Hand Math!)</h3>
      <p style="font-size:14px;color:var(--muted);margin:6px 0 16px;">Click each SPSS finding below and decode the executive meaning without getting tricked by statistics.</p>
      <div class="lab-grid-2">
        <div style="display:grid;gap:8px;">
          ${cards
            .map(
              (c, i) => `<button class="node-btn ${i === state.activeSpssIdx ? "active" : ""} ${state.spssGuesses[c.id] === c.correctIdx ? "seen" : ""}" data-spss-pick="${i}">
                <div class="node-code">${esc(c.highlightStat)}</div>
                <div class="node-label">${esc(c.title)}</div>
              </button>`
            )
            .join("")}
        </div>
        <div class="info-card">
          <span class="pill pill-accent">${esc(sc.highlightStat)}</span>
          <div style="font-family:var(--font-mono);font-size:13px;background:var(--surface);padding:12px;border-radius:10px;border:1px solid var(--border);margin:12px 0;">${esc(sc.tableSnippet)}</div>
          <div style="font-weight:800;font-size:16px;margin-bottom:10px;">${esc(sc.question)}</div>
          <div style="display:grid;gap:8px;">
            ${sc.choices
              .map((ch, idx) => {
                let cls = "quiz-opt";
                if (guess !== undefined) {
                  if (idx === sc.correctIdx) cls += " correct";
                  else if (idx === guess) cls += " wrong";
                }
                return `<button class="${cls}" ${guess !== undefined ? "disabled" : ""} data-spss-ans="${idx}">${esc(ch)}</button>`;
              })
              .join("")}
          </div>
          ${
            guess !== undefined
              ? `<div class="insp-block" style="margin-top:12px;border-left:4px solid var(--green);">
                  <div class="insp-tag" style="color:var(--green-ink);">Executive Takeaway &amp; AC-Technician Fix</div>
                  <p style="font-size:14px;margin-bottom:6px;">${esc(sc.takeaway)}</p>
                  <p style="font-size:14px;font-weight:700;">🔧 Fix: ${esc(sc.acFix)}</p>
                </div>`
              : ""
          }
        </div>
      </div>
    `;
    stage.querySelectorAll("[data-spss-pick]").forEach((b) => b.addEventListener("click", () => { state.activeSpssIdx = Number(b.dataset.spssPick); saveState(); renderLabSPSS(stage); }));
    stage.querySelectorAll("[data-spss-ans]").forEach((b) => b.addEventListener("click", () => { state.spssGuesses[sc.id] = Number(b.dataset.spssAns); saveState(); renderLabSPSS(stage); }));
  }

  // ================= FLASHCARDS VIEW =================
  function getFilteredCards() {
    const hrm = (window.HRM_DATA?.flashcards || []).map((c) => ({ ...c, course: "HRM" }));
    const mrs = (window.MRS_DATA?.flashcards || []).map((c) => ({ ...c, course: "MRS" }));
    const all = [...hrm, ...mrs];
    document.getElementById("fuzzy-count").textContent = all.filter((c) => state.fcStatus[c.id] === "fuzzy").length;
    if (state.fcFilter === "hrm") return hrm;
    if (state.fcFilter === "mrs") return mrs;
    if (state.fcFilter === "review") return all.filter((c) => state.fcStatus[c.id] === "fuzzy");
    return all;
  }

  function renderFlashcardsView() {
    const deck = getFilteredCards();
    document.querySelectorAll("[data-fc-filter]").forEach((b) => b.classList.toggle("active", b.dataset.fcFilter === state.fcFilter));
    const stage = document.getElementById("fc-stage");
    if (!deck.length) {
      stage.innerHTML = `<div class="story-card" style="text-align:center;"><h3>Zero Fuzzy Cards Left! 🎉</h3><p style="margin-top:8px;">Switch back to All (48) to keep your recall razor sharp.</p></div>`;
      return;
    }
    const idx = state.fcPos % deck.length;
    const card = deck[idx];
    const st = state.fcStatus[card.id];
    stage.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <span class="pill pill-accent">${esc(card.course)} · ${esc(card.tag)}</span>
        <span style="font-family:var(--font-mono);font-size:13px;font-weight:700;">Card ${idx + 1} / ${deck.length} ${st === "known" ? "✅ Locked" : st === "fuzzy" ? "🔁 Fuzzy" : ""}</span>
      </div>
      <div class="flip-wrap" id="fc-flip-area">
        <div class="flip-card ${state.fcFlipped ? "flipped" : ""}">
          <div class="flip-face">
            <div class="insp-tag">QUESTION PROMPT · CLICK OR SPACE TO FLIP</div>
            <h3 style="font-size:24px;font-weight:800;margin-top:10px;max-width:46ch;">${esc(card.front)}</h3>
          </div>
          <div class="flip-face flip-back">
            <div class="insp-tag" style="color:var(--accent-ink);">ANSWER &amp; MEMORY HOOK</div>
            <p style="font-size:20px;font-weight:700;margin-top:10px;max-width:50ch;">${esc(card.back)}</p>
          </div>
        </div>
      </div>
      <div class="fc-actions">
        <button class="btn btn-secondary" id="fc-prev">← Prev</button>
        <button class="btn" style="background:var(--red-soft);color:var(--red-ink);" id="fc-fuzzy">🔁 Still Fuzzy (1)</button>
        <button class="btn" style="background:var(--green-soft);color:var(--green-ink);" id="fc-known">✅ Locked In! (2)</button>
        <button class="btn btn-secondary" id="fc-next">Next →</button>
      </div>
    `;
    document.getElementById("fc-flip-area").addEventListener("click", () => { state.fcFlipped = !state.fcFlipped; saveState(); renderFlashcardsView(); });
    document.getElementById("fc-prev").addEventListener("click", () => { state.fcPos = (idx - 1 + deck.length) % deck.length; state.fcFlipped = false; saveState(); renderFlashcardsView(); });
    document.getElementById("fc-next").addEventListener("click", () => { state.fcPos = (idx + 1) % deck.length; state.fcFlipped = false; saveState(); renderFlashcardsView(); });
    document.getElementById("fc-fuzzy").addEventListener("click", () => { state.fcStatus[card.id] = "fuzzy"; state.fcPos = (idx + 1) % deck.length; state.fcFlipped = false; saveState(); renderFlashcardsView(); });
    document.getElementById("fc-known").addEventListener("click", () => { state.fcStatus[card.id] = "known"; state.fcPos = (idx + 1) % deck.length; state.fcFlipped = false; saveState(); renderFlashcardsView(); });
  }

  // ================= EXAM CLOCK VIEW =================
  function renderClockView() {
    const mins = Math.floor(state.timerSeconds / 60);
    const secs = state.timerSeconds % 60;
    const fmt = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    const warnColor = state.timerSeconds <= 60 ? "var(--red)" : state.timerSeconds <= 300 ? "var(--accent)" : "var(--ink)";

    document.getElementById("clock-stage").innerHTML = `
      <span class="pill pill-accent">180-MINUTE BATTLE ARCHITECTURE</span>
      <h2 style="font-size:26px;font-weight:900;margin-top:8px;">Never Leave Question 5 Blank</h2>
      <p style="color:var(--muted);font-size:15px;">Both closed-book exams cover 50% of your grade. Strict 15-minute parts guarantee all 5 questions score A+.</p>

      <div style="margin-top:20px;">
        <div style="font-weight:800;font-size:14px;">HRM (MBA 510): 5m Case Scan + 5 Questions × (5m Skeleton + 15m Part A + 15m Part B)</div>
        <div class="timeline-bar">
          <div class="t-seg" style="width:4%;background:#52525b;">5m</div>
          <div class="t-seg" style="width:19.2%;background:#d97706;">Q1 · 35m</div>
          <div class="t-seg" style="width:19.2%;background:#b45309;">Q2 · 35m</div>
          <div class="t-seg" style="width:19.2%;background:#d97706;">Q3 · 35m</div>
          <div class="t-seg" style="width:19.2%;background:#b45309;">Q4 · 35m</div>
          <div class="t-seg" style="width:19.2%;background:#059669;">Q5 · 35m</div>
        </div>
        <div style="font-weight:800;font-size:14px;">MRS (MBA 511): Dr. Sakunthala 20-Mk Conceptualisation + Dr. Ravi Q4 ("36→5 HOW") + Remaining 3 Questions</div>
        <div class="timeline-bar">
          <div class="t-seg" style="width:5%;background:#52525b;">Scan</div>
          <div class="t-seg" style="width:20%;background:#0284c7;">20-Mk Model</div>
          <div class="t-seg" style="width:20%;background:#0369a1;">Q4 HOW · 35m</div>
          <div class="t-seg" style="width:18.3%;background:#0284c7;">Q · 33m</div>
          <div class="t-seg" style="width:18.3%;background:#0369a1;">Q · 33m</div>
          <div class="t-seg" style="width:18.4%;background:#059669;">Final · 33m</div>
        </div>
      </div>

      <div class="timer-box">
        <div class="insp-tag">15-MINUTE SINGLE-PART DRILL TIMER</div>
        <div class="timer-digits" id="timer-digits" style="color:${warnColor};">${fmt}</div>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="btn-timer-toggle">${state.timerRunning ? "Pause ⏸" : "Start 15m Sprint ▶"}</button>
          <button class="btn btn-secondary" id="btn-timer-reset">Reset 15:00</button>
          <button class="btn btn-secondary" id="btn-timer-5m">Jump to 5:00 Warning</button>
        </div>
      </div>
    `;

    document.getElementById("btn-timer-toggle").addEventListener("click", () => {
      state.timerRunning = !state.timerRunning;
      if (state.timerRunning) {
        clearInterval(timerInterval);
        timerInterval = setInterval(() => {
          if (state.timerSeconds > 0) {
            state.timerSeconds -= 1;
            const d = document.getElementById("timer-digits");
            if (d) {
              const m = Math.floor(state.timerSeconds / 60);
              const s = state.timerSeconds % 60;
              d.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
              d.style.color = state.timerSeconds <= 60 ? "var(--red)" : state.timerSeconds <= 300 ? "var(--accent)" : "var(--ink)";
            }
          } else {
            state.timerRunning = false;
            clearInterval(timerInterval);
          }
        }, 1000);
      } else {
        clearInterval(timerInterval);
      }
      renderClockView();
    });
    document.getElementById("btn-timer-reset").addEventListener("click", () => {
      clearInterval(timerInterval);
      state.timerRunning = false;
      state.timerSeconds = 900;
      renderClockView();
    });
    document.getElementById("btn-timer-5m").addEventListener("click", () => {
      clearInterval(timerInterval);
      state.timerRunning = false;
      state.timerSeconds = 300;
      renderClockView();
    });
  }

  // ================= EVENT BINDINGS =================
  function bindGlobalEvents() {
    document.querySelectorAll(".course-btn").forEach((b) => {
      b.addEventListener("click", () => {
        pauseChapterAudio();
        state.course = b.dataset.coursePick;
        if (state.mode === "labs") {
          state.activeLab = state.course === "mrs" ? "concept" : "amrd";
        }
        saveState();
        renderAll();
      });
    });

    document.querySelectorAll(".mode-btn").forEach((b) => {
      b.addEventListener("click", () => {
        pauseChapterAudio();
        state.mode = b.dataset.mode;
        if (state.mode === "labs") {
          const isMrs = state.course === "mrs";
          if (isMrs && ["amrd", "12s", "cases"].includes(state.activeLab)) state.activeLab = "concept";
          if (!isMrs && ["concept", "dartboard", "spss"].includes(state.activeLab)) state.activeLab = "amrd";
        }
        saveState();
        renderAll();
      });
    });

    document.getElementById("btn-theme").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState();
      initThemeAndCourse();
    });

    document.getElementById("chapter-search").addEventListener("input", () => renderChaptersView());

    document.querySelectorAll(".step-tab").forEach((t) => {
      t.addEventListener("click", () => {
        state.activeStep = t.dataset.step;
        saveState();
        renderChaptersView();
      });
    });

    document.getElementById("btn-mark-mastered").addEventListener("click", () => {
      const ch = getActiveChapter();
      if (state.masteredChaps[ch.id]) delete state.masteredChaps[ch.id];
      else state.masteredChaps[ch.id] = true;
      saveState();
      updateHeaderXP();
      renderChaptersView();
    });

    document.getElementById("btn-prev-step").addEventListener("click", () => {
      const steps = ["story", "model", "upgrade", "quiz"];
      const i = steps.indexOf(state.activeStep);
      if (i > 0) state.activeStep = steps[i - 1];
      else {
        const chaps = getCourseData(state.course).chapters;
        const ci = chaps.findIndex((c) => c.id === getActiveChapter().id);
        if (ci > 0) {
          state.activeChapId[state.course] = chaps[ci - 1].id;
          state.activeStep = "quiz";
        }
      }
      saveState();
      renderChaptersView();
    });

    document.getElementById("btn-next-step").addEventListener("click", () => {
      const steps = ["story", "model", "upgrade", "quiz"];
      const i = steps.indexOf(state.activeStep);
      if (i < steps.length - 1) state.activeStep = steps[i + 1];
      else {
        const chaps = getCourseData(state.course).chapters;
        const ci = chaps.findIndex((c) => c.id === getActiveChapter().id);
        if (ci < chaps.length - 1) {
          pauseChapterAudio();
          state.activeChapId[state.course] = chaps[ci + 1].id;
          state.activeStep = "story";
        }
      }
      saveState();
      renderChaptersView();
    });

    document.querySelectorAll("[data-fc-filter]").forEach((b) => {
      b.addEventListener("click", () => {
        state.fcFilter = b.dataset.fcFilter;
        state.fcPos = 0;
        state.fcFlipped = false;
        saveState();
        renderFlashcardsView();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (state.mode !== "flashcards") return;
      if (e.code === "Space") {
        e.preventDefault();
        state.fcFlipped = !state.fcFlipped;
        renderFlashcardsView();
      } else if (e.key === "1") {
        document.getElementById("fc-fuzzy")?.click();
      } else if (e.key === "2") {
        document.getElementById("fc-known")?.click();
      }
    });
  }

  function renderAll() {
    initThemeAndCourse();
    updateHeaderXP();
    if (state.mode === "chapters") renderChaptersView();
    else if (state.mode === "labs") renderLabsView();
    else if (state.mode === "flashcards") renderFlashcardsView();
    else if (state.mode === "clock") renderClockView();
  }

  bindGlobalEvents();
  renderAll();
})();
