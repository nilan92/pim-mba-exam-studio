(function () {
  "use strict";

  // Theme-aware color tokens using CSS variables from styles.css
  const S = "var(--surface)";
  const S2 = "var(--surface-2)";
  const B = "var(--border)";
  const I = "var(--ink)";
  const M = "var(--muted)";
  const A = "var(--accent)";
  const AS = "var(--accent-soft)";
  const AI = "var(--accent-ink)";
  const G = "var(--green)";
  const GS = "var(--green-soft)";
  const GI = "var(--green-ink)";
  const R = "var(--red)";
  const RS = "var(--red-soft)";
  const RI = "var(--red-ink)";

  function wrap(inner, label) {
    return `<svg class="chap-visual-svg" viewBox="0 0 680 240" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">
      <rect x="2" y="2" width="676" height="236" rx="18" fill="${S2}" stroke="${B}" stroke-width="2"/>
      ${inner}
    </svg>`;
  }

  function box(x, y, w, h, title, sub, fill = S, stroke = B, titleFill = I) {
    return `<g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <text x="${x + w / 2}" y="${y + (sub ? h * 0.42 : h * 0.54)}" text-anchor="middle" fill="${titleFill}" font-size="14" font-weight="800">${title}</text>
      ${sub ? `<text x="${x + w / 2}" y="${y + h * 0.72}" text-anchor="middle" fill="${M}" font-size="12" font-weight="600">${sub}</text>` : ""}
    </g>`;
  }

  function arrow(x1, y1, x2, y2, color = A) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
            <circle cx="${x2}" cy="${y2}" r="4" fill="${color}"/>`;
  }

  const VISUALS = {
    // ================= HRM 12 VISUALS =================
    "hrm-01": () => wrap(`
      <text x="340" y="34" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">YOUR 180-MINUTE BATTLE MAP (NEVER SKIP Q5)</text>
      ${box(24, 54, 96, 86, "5 min", "Scan Case", AS, A, AI)}
      ${arrow(120, 97, 138, 97)}
      ${box(142, 54, 94, 86, "Q1 · 35m", "5+15+15", S, B)}
      ${box(246, 54, 94, 86, "Q2 · 35m", "5+15+15", S, B)}
      ${box(350, 54, 94, 86, "Q3 · 35m", "5+15+15", S, B)}
      ${box(454, 54, 94, 86, "Q4 · 35m", "5+15+15", S, B)}
      ${box(558, 54, 98, 86, "Q5 · 35m", "Finish Strong!", GS, G, GI)}
      ${box(24, 162, 632, 56, "91+ A+ Formula = Sharp Aim + Named Theory + Case Proof + Challenge + IRTOO", "1 Central Case from Ch 1–7 · Pick 5 of 6 Questions", S, A, AI)}
    `, "180-minute exam clock battle map"),

    "hrm-02": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">THE 7-STRING HRM ORCHESTRA (ONLY PEOPLE WALK OUT AT 5 PM)</text>
      <circle cx="340" cy="136" r="88" fill="none" stroke="${B}" stroke-width="2" stroke-dasharray="6 5"/>
      <circle cx="340" cy="136" r="40" fill="${AS}" stroke="${A}" stroke-width="3"/>
      <text x="340" y="133" text-anchor="middle" fill="${AI}" font-size="13" font-weight="900">GOAL</text>
      <text x="340" y="149" text-anchor="middle" fill="${M}" font-size="11" font-weight="700">Strategy Hub</text>
      ${box(48, 56, 128, 46, "GET", "Hire Triple Fit", S, B)}
      ${box(48, 114, 128, 46, "GROW", "Train & Bamboo", S, B)}
      ${box(48, 172, 128, 46, "GIVE", "Pay & Care", S, B)}
      ${box(504, 56, 128, 46, "GLUE", "12S Engagement", S, B)}
      ${box(504, 114, 128, 46, "GLOW", "A×M×R×D Perf", S, B)}
      ${box(504, 172, 128, 46, "GUARD", "Rules & IR Peace", GS, G, GI)}
    `, "7G HRM Orchestra wheel"),

    "hrm-03": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">STRATEGY FIRST · VERTICAL &amp; HORIZONTAL FIT + SOM COMPASS</text>
      ${box(36, 54, 176, 70, "Business Strategy", "Where firm competes", AS, A, AI)}
      ${arrow(212, 89, 250, 89)}
      ${box(254, 54, 172, 70, "HR Goals (SOM)", "4 Personal × 3 Org", S, B)}
      ${arrow(426, 89, 464, 89)}
      ${box(468, 54, 176, 70, "7G HR Actions", "Aligned together!", GS, G, GI)}
      ${box(36, 148, 290, 68, "Vertical Fit ↕", "HR Strategy matches Company Goal", S, B)}
      ${box(354, 148, 290, 68, "Horizontal Fit ↔", "Hiring, Pay & Training match each other", S, B)}
    `, "Strategic Fit and SOM matrix"),

    "hrm-04": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">THE MATCHMAKER: 24-TO-1 FUNNEL &amp; TRIPLE FIT</text>
      ${box(32, 54, 140, 74, "24 Applicants", "Job Post Pool", S, B)}
      ${arrow(172, 91, 200, 91)}
      ${box(204, 54, 140, 74, "Tests & AC", "Real work sample", S, B)}
      ${arrow(344, 91, 372, 91)}
      ${box(376, 54, 140, 74, "1 Right Hire", "Clear RJP honesty", GS, G, GI)}
      ${box(534, 54, 118, 74, "35% Trap", "Skipped RJP!", RS, R, RI)}
      ${box(32, 150, 198, 66, "1. Person–Job", "Skills fit JD & JS", S, A)}
      ${box(241, 150, 198, 66, "2. Person–Team", "Works well with peers", S, A)}
      ${box(450, 150, 198, 66, "3. Person–Org", "Shares company values", S, A)}
    `, "Hiring yield funnel and triple fit"),

    "hrm-05": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">WATER THE BAMBOO · KIRKPATRICK 4 LEVELS TO PROFIT</text>
      ${box(210, 48, 260, 40, "L4 · Business Results & ROI", "Did profit or churn improve?", GS, G, GI)}
      ${box(165, 96, 350, 40, "L3 · Behaviour on the Job", "Using skills back at work?", AS, A, AI)}
      ${box(120, 144, 440, 40, "L2 · Learning Gained", "Did they learn it in class?", S, B)}
      ${box(75, 192, 530, 38, "L1 · Smile Sheet (Reaction) — Most firms stop here!", "70% On-Job · 20% Coaching · 10% Class", RS, R, RI)}
    `, "Kirkpatrick 4 level evaluation pyramid"),

    "hrm-06": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">LEPAK &amp; SNELL 2×2: PAY DIFFERENT ROLES DIFFERENTLY</text>
      ${box(34, 48, 296, 76, "Q4 · Alliance (Rare, Lower Core)", "Partner · e.g. Niche Physio", S, B)}
      ${box(350, 48, 296, 76, "Q1 · Core Stars (High Value + Rare)", "Develop inside · Share profits!", GS, G, GI)}
      ${box(34, 136, 296, 76, "Q3 · Contract Out (Low + Common)", "Outsource · Cleaners / Guards", S, B)}
      ${box(350, 136, 296, 76, "Q2 · Buy Market Rate (Valuable)", "Fair market cash + VOI2C2E care", AS, A, AI)}
    `, "Lepak and Snell 2x2 talent reward matrix"),

    "hrm-07": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">12S ENGAGEMENT TRAIN: PICK ONE DRIVER LEFT → RIGHT</text>
      ${box(26, 60, 184, 118, "🚂 1 Driver (5S)", "Pick 1: Significance / Synergy", AS, A, AI)}
      ${arrow(210, 119, 240, 119)}
      ${box(244, 60, 188, 118, "🚃 Say · Stay · Strive", "Pride · Loyalty · Extra Effort", S, B)}
      ${arrow(432, 119, 462, 119)}
      ${box(466, 60, 188, 118, "🏆 4 BSC Wins", "Money · Customer · Process · Team", GS, G, GI)}
      <text x="340" y="210" text-anchor="middle" fill="${RI}" font-size="13" font-weight="800">Rule: Head + Hands + Heart · Never go round and round!</text>
    `, "12S left to right engagement train"),

    "hrm-08": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">PERFORMANCE MULTIPLIER: P = A × M × R × D (ONE ZERO = 0%)</text>
      ${box(32, 58, 134, 86, "A · Ability", "Can they do it?", S, B)}
      <text x="180" y="106" text-anchor="middle" fill="${A}" font-size="22" font-weight="900">×</text>
      ${box(194, 58, 134, 86, "M · Motivation", "Do they want to?", S, B)}
      <text x="342" y="106" text-anchor="middle" fill="${A}" font-size="22" font-weight="900">×</text>
      ${box(356, 58, 134, 86, "R · Clarity", "Know what to do?", RS, R, RI)}
      <text x="504" y="106" text-anchor="middle" fill="${A}" font-size="22" font-weight="900">×</text>
      ${box(518, 58, 134, 86, "D · Support", "Tools & boss help?", S, B)}
      ${box(32, 166, 620, 52, "If Role Clarity (R) = 0, Total Performance = 0% — Training (A) wastes money!", "Appraisal Trap: Halo, Horn & Recency Biases · Use 360° Feedback", AS, A, AI)}
    `, "A x M x R x D multiplicative formula"),

    "hrm-09": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">GUARD: THE CONSCIENCE &amp; THE FENCE (RULES + UNION PEACE)</text>
      ${box(34, 54, 290, 96, "🛡️ Proactive Voice (Inside)", "3-Step 5-Day Grievance · Listen early", GS, G, GI)}
      ${box(356, 54, 290, 96, "🍕 Dessler IR Pizza", "Legal floor + Collective Bargaining", AS, A, AI)}
      ${box(34, 166, 612, 52, "Hot-Stove Rule: Immediate · Consistent · Warning Clear · Impersonal", "Skip SL statute section memorization — focus on fair process!", S, B)}
    `, "GUARD constructive IR and fence"),

    "hrm-10": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">OUT INTO THE FOREST: 7G INSIDE + 3 MACRO Gs + HR SCORECARD</text>
      <rect x="34" y="48" width="612" height="172" rx="16" fill="${S}" stroke="${G}" stroke-width="2" stroke-dasharray="7 5"/>
      <text x="340" y="72" text-anchor="middle" fill="${GI}" font-size="13" font-weight="800">3 MACRO Gs: GRAPPLE (Crisis) · GRIP (Governance) · GRATIFY (Society &amp; Green)</text>
      ${box(68, 88, 250, 112, "🌳 7G Inside the Firm", "People processes & engagement", AS, A, AI)}
      ${arrow(318, 144, 356, 144, G)}
      ${box(360, 88, 254, 112, "📊 HR Scorecard", "Leading Drivers → Profit Gains", GS, G, GI)}
    `, "10G Ecosystem and HR Scorecard"),

    "hrm-11": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">AI + PDPA PRIVACY + GLOBAL EXPAT JOURNEY</text>
      ${box(34, 52, 192, 86, "🤖 AI = Capacity", "Fast sorting & drafts", S, B)}
      ${box(244, 52, 192, 86, "❤️ Human = Heart", "Judgment & ethics (5IR)", GS, G, GI)}
      ${box(454, 52, 192, 86, "🔒 PDPA & SCARF", "Protect staff data privacy", RS, R, RI)}
      ${box(34, 156, 612, 60, "Global IToys Journey: Select → Train Culture → Care Spouse → Repatriate Home", "Most expats fail not from weak skills, but family & reverse culture shock!", AS, A, AI)}
    `, "Future of work, AI, PDPA, and Global HRM"),

    "hrm-12": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">IRTOO 91+ ROCKET &amp; YOUR 7 GUARANTEED CASES POOL</text>
      ${box(28, 52, 114, 78, "I · Issue", "1 root break", RS, R, RI)}
      ${box(156, 52, 114, 78, "R · Rule", "Cause + Fit", S, B)}
      ${box(284, 52, 114, 78, "T · Theory", "7G/SOM/12S", AS, A, AI)}
      ${box(412, 52, 114, 78, "O · Outcome", "Challenge?", S, B)}
      ${box(540, 52, 114, 78, "O · Ops Fix", "Action plan", GS, G, GI)}
      ${box(28, 150, 626, 68, "100% Exam Case Pool: 1.Toyota · 2.Zappos · 3.Best Buy · 4.MOL · 5.Mercury · 6.Fit Fab · 7.Xerox", "Read Case → Scan Questions → Re-Read Case for Proof!", S, A, AI)}
    `, "IRTOO answer engine and 7 exam cases"),

    // ================= MRS 12 VISUALS =================
    "mrs-01": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">DON'T FALL FOR THE $1.10 TRAP · APPLY 5 CONCEPTS TO REAL LIFE</text>
      ${box(32, 52, 190, 86, "🏏 Fast Gut Brain", "Says Ball = 10¢ (WRONG!)", RS, R, RI)}
      ${box(240, 52, 190, 86, "🧠 Slow Science Brain", "$1.05 + $0.05 = $1.10 (RIGHT)", GS, G, GI)}
      ${box(448, 52, 200, 86, "🎯 RB 36 → 5 Rule", "No definitions! Show HOW!", AS, A, AI)}
      ${box(32, 156, 616, 60, "SD Guarantee: 20 Marks Conceptualisation + 8 Scientific Hallmarks (Purposive, Rigorous...)", "Always talk as a Functional Manager fixing a real problem!", S, B)}
    `, "Kahneman bat and ball vs RB 36 to 5 HOW rule"),

    "mrs-02": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">THIRTY SECONDS FOR DHAMMIKA PERERA · SHOW THE PERFORMANCE GAP</text>
      <rect x="44" y="54" width="290" height="156" rx="14" fill="${S}" stroke="${B}" stroke-width="2"/>
      <text x="189" y="76" text-anchor="middle" fill="${M}" font-size="12" font-weight="800">TARGET vs ACTUAL = GAP</text>
      <rect x="92" y="96" width="56" height="96" rx="6" fill="${G}"/>
      <text x="120" y="90" text-anchor="middle" fill="${GI}" font-size="11" font-weight="800">Target 95%</text>
      <rect x="186" y="138" width="56" height="54" rx="6" fill="${R}"/>
      <text x="214" y="132" text-anchor="middle" fill="${RI}" font-size="11" font-weight="800">Actual 62%</text>
      <text x="290" y="160" text-anchor="middle" fill="${AI}" font-size="14" font-weight="900">GAP!</text>
      ${box(356, 54, 290, 72, "✅ Real Proof Chart", "7 parts: Title, Axes, Unit, Source", GS, G, GI)}
      ${box(356, 138, 290, 72, "❌ Exam Fail Trap", "Vague complaints or 'dictionary' intro", RS, R, RI)}
    `, "Performance Gap bar chart"),

    "mrs-03": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">SYMPTOM ICEBERG: DON'T TREAT FEVER — FIND THE INFECTION</text>
      ${box(80, 50, 260, 56, "🧊 Above Water: SYMPTOM", "Sales dropped 15% (What managers see)", RS, R, RI)}
      <line x1="36" y1="120" x2="644" y2="120" stroke="${A}" stroke-width="2.5" stroke-dasharray="8 5"/>
      ${box(50, 134, 320, 82, "🌊 Below Water: ROOT PROBLEM", "Sewing pay/shift flaw · Research investigates THIS", GS, G, GI)}
      ${box(396, 50, 250, 166, "4 Research Gaps + RQs", "1. Knowledge  2. Evidence\n3. Practice  4. Method\nROs must match RQs 1-to-1!", AS, A, AI)}
    `, "Symptom vs Root Problem iceberg"),

    "mrs-04": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">LITERATURE REVIEW FUNNEL: SYNTHESIZE THEMES, DON'T COPY-PASTE</text>
      ${box(34, 54, 184, 92, "📄❌ Stenographer", "Smith (2020) said X.\nLee (2021) said Y.", RS, R, RI)}
      ${arrow(218, 100, 248, 100)}
      ${box(252, 54, 184, 92, "🕸️✅ Thematic Matrix", "Group who agrees vs disagrees", AS, A, AI)}
      ${arrow(436, 100, 466, 100)}
      ${box(470, 54, 176, 92, "🕳️ Clear Gap!", "What is STILL unknown?", GS, G, GI)}
      ${box(34, 164, 612, 52, "Check Citations: ABDC / Scopus Q1–Q2 / SLJM · Turnitin < 30% · Zero bullet lists!", "Lit Review Funnel: Broad History → Debates → Specific Local Gap", S, B)}
    `, "Literature review funnel and synthesis"),

    "mrs-05": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">WHEEL OF SCIENCE &amp; TWO WAYS TO SEE REALITY</text>
      ${box(32, 52, 186, 80, "Top: Theory", "2 + 2 = 4 (One Truth)", AS, A, AI)}
      ${arrow(218, 92, 254, 92)}
      ${box(258, 52, 164, 80, "Deductive ↓", "Test Theory with Data", S, B)}
      ${arrow(422, 92, 458, 92)}
      ${box(462, 52, 186, 80, "Bottom: Data", "Survey Numbers / Proof", GS, G, GI)}
      ${box(32, 150, 296, 68, "📏 Positivism (Quant)", "Objective · 1 Truth · Large Survey", S, B)}
      ${box(352, 150, 296, 68, "🎨 Constructivism (Qual)", "Context matters · '2+2 = 3 or 5'!", S, A)}
    `, "Wheel of Science and Positivism vs Constructivism"),

    "mrs-06": () => wrap(`
      <text x="340" y="28" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">DR. SAKUNTHALA'S 20-MARK RULE: MODERATOR HITS THE WIRE (NEVER BOX!)</text>
      ${box(22, 114, 146, 68, "IV (Left)", "Ease of Use", S, A)}
      <line x1="168" y1="148" x2="236" y2="148" stroke="${A}" stroke-width="3"/>
      <polygon points="240,148 228,141 228,155" fill="${A}"/>
      <text x="202" y="138" text-anchor="middle" fill="${AI}" font-size="12" font-weight="800">H1</text>
      ${box(242, 114, 166, 68, "MEDIATOR (t2)", "Attitude", AS, A, AI)}
      <text x="325" y="104" text-anchor="middle" fill="${GI}" font-size="12" font-weight="900">H2 ON TOP OF BOX!</text>
      <line x1="408" y1="148" x2="508" y2="148" stroke="${A}" stroke-width="3"/>
      <polygon points="512,148 500,141 500,155" fill="${A}"/>
      ${box(514, 114, 144, 68, "DV (Far Right)", "System Usage", GS, G, GI)}
      ${box(382, 38, 156, 50, "MODERATOR (Age)", "Changes strength!", RS, R, RI)}
      <line x1="460" y1="88" x2="460" y2="142" stroke="${G}" stroke-width="3" stroke-dasharray="5 4"/>
      <circle cx="460" cy="148" r="6" fill="${G}"/>
      <text x="536" y="103" fill="${GI}" font-size="12" font-weight="800">H3 HITS WIRE!</text>
      <text x="340" y="216" text-anchor="middle" fill="${RI}" font-size="13" font-weight="800">Rule: Underline text only · Zero invented variables · Non-directional H1–H3</text>
    `, "20-Mark Conceptual Framework diagram rules"),

    "mrs-07": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">FEARLESS ORG &amp; AC-TECH FIX: REAL ACTION, NEVER VAGUE ADVICE</text>
      ${box(32, 54, 290, 92, "🎤 Psychological Safety", "Safe to admit mistakes without fear", GS, G, GI)}
      ${box(358, 54, 290, 92, "🧊 100% Happy Office?", "Fake smiles hide silent disasters!", RS, R, RI)}
      ${box(32, 162, 616, 56, "AC-Technician Rule: Never say 'hire more' — name exact WHO, WHAT, WHEN!", "Edmondson: Set Stage → Invite Voice → Respond Appreciatively", AS, A, AI)}
    `, "Fearless Organization and AC-technician fixes"),

    "mrs-08": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">TURNING FEELINGS INTO NUMBERS: TEA TEST + NOIR 4-STEP LADDER</text>
      ${box(28, 52, 174, 72, "Concept: Love", "Can't put on scale!", AS, A, AI)}
      ${arrow(202, 88, 224, 88)}
      ${box(228, 52, 174, 72, "Dimension: Care", "What love looks like", S, B)}
      ${arrow(402, 88, 424, 88)}
      ${box(428, 52, 222, 72, "Element: 6 AM Tea ☕", "Countable daily action!", GS, G, GI)}
      ${box(28, 146, 146, 68, "N · Nominal", "Names (Male/Fem)", S, B)}
      ${box(184, 146, 146, 68, "O · Ordinal", "Rank (1st, 2nd)", S, B)}
      ${box(340, 146, 150, 68, "I · Interval", "Likert 1–5 (No 0)", S, A)}
      ${box(500, 146, 150, 68, "R · Ratio", "True Zero (Rs 0)", GS, G, GI)}
    `, "Operationalisation and NOIR scale ladder"),

    "mrs-09": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">SAMPLING &amp; RIGOR: BROKEN 37°C THERMOMETER + α ≥ 0.70</text>
      ${box(32, 54, 290, 86, "🎲 Probability vs Snowball", "List exists = Random · Hidden = Referrals", S, B)}
      ${box(358, 54, 290, 86, "🤒 37°C Thermometer", "Same answer every time ≠ Valid truth!", RS, R, RI)}
      ${box(32, 156, 290, 62, "📏 Cronbach's α ≥ 0.70", "Do your survey questions agree?", GS, G, GI)}
      ${box(358, 156, 290, 62, "🔍 Unit of Analysis", "Never mix 1 person vs whole firm!", AS, A, AI)}
    `, "Sampling and Validity vs Reliability"),

    "mrs-10": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">GARBAGE IN = GARBAGE OUT: PILOT TEST &amp; REVERSE CODING</text>
      ${box(32, 54, 192, 90, "🐢 3-Hour Survey", "Too long → Junk clicks!", RS, R, RI)}
      ${arrow(224, 99, 248, 99)}
      ${box(252, 54, 186, 90, "🧪 Pilot Test First", "Fix bad words on 15 people", AS, A, AI)}
      ${arrow(438, 99, 462, 99)}
      ${box(466, 54, 182, 90, "🔄 Reverse Code", "Flip negative items (1↔5)", GS, G, GI)}
      ${box(32, 162, 616, 56, "Tactful Consent: Explain privacy nicely · Never scare bosses with legal forms!", "Wait for saturation in interviews (stop when no new theme appears)", S, B)}
    `, "Data cleaning, pilot test, and reverse coding"),

    "mrs-11": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">READING SPSS LIKE A CEO: WHAT MATTERS &amp; WHAT'S MISSING</text>
      ${box(30, 54, 196, 86, "🌙 Shift p = 0.038", "Under 0.05 = REAL difference!", GS, G, GI)}
      ${box(242, 54, 196, 86, "📉 r = -0.535", "Moves opposite (NOT proof!)", AS, A, AI)}
      ${box(454, 54, 196, 86, "🧩 R² = 0.300", "70% causes are OUTSIDE model!", RS, R, RI)}
      ${box(30, 158, 620, 58, "Big Idea (Knaflic): Spotlight Evening Shift 60.9% &amp; Justice 2.38/5 → Act Now!", "Zero hand math or SPSS syntax on exam — read the story in the numbers!", S, B)}
    `, "SPSS executive numbers dashboard"),

    "mrs-12": () => wrap(`
      <text x="340" y="30" text-anchor="middle" fill="${AI}" font-size="13" font-weight="800">BRIDGE THE VALLEY OF DEATH: CONNECT THEORY TO REAL CEOs</text>
      ${box(32, 56, 178, 86, "🎓 Ivory Tower", "Academic jargon alone", S, B)}
      <line x1="210" y1="99" x2="470" y2="99" stroke="${G}" stroke-width="6" stroke-dasharray="10 4"/>
      <text x="340" y="84" text-anchor="middle" fill="${GI}" font-size="13" font-weight="900">🌉 BRIDGE THE GAP</text>
      <text x="340" y="122" text-anchor="middle" fill="${M}" font-size="11" font-weight="700">16-Pt Critique + AC Fix</text>
      ${box(470, 56, 178, 86, "🏢 Sri Lankan CEO", "Needs concrete action!", GS, G, GI)}
      ${box(32, 162, 616, 54, "Final Check: IV → DV aligned? · Challenge Western theory? · Specific action plan?", "Never end an exam answer with 'more research is needed'!", AS, A, AI)}
    `, "Bridge the Valley of Death"),
  };

  window.renderChapterVisual = function (chapId) {
    const fn = VISUALS[chapId];
    return fn ? fn() : "";
  };
})();
