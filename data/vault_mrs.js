window.VAULT_MRS = {
  sprintBlocks: [
    {
      id: "mrs-b1",
      day: "Day 2 · Morning (45m)",
      title: "Foundations: 36→5 HOW, Gaps, Lit Review & Wheel",
      items: "Missions 01–05 · Kill rote definitions; master DIP, 4 Gaps, 5 C's & Wheel of Science.",
      jumpType: "mission",
      jumpTarget: "mrs-01"
    },
    {
      id: "mrs-b2",
      day: "Day 2 · Afternoon (45m)",
      title: "Guaranteed Marks: 20-Mk Wire, Tea/NOIR & Rigor",
      items: "Missions 06–09 · Play 20-Mk Wire Canvas, NOIR Sorter & Dartboard.",
      jumpType: "mission",
      jumpTarget: "mrs-06"
    },
    {
      id: "mrs-b3",
      day: "Day 2 · Night (45m)",
      title: "Exam Boss: Data Cleaning, SPSS NDA Plant & Mock Paper",
      items: "Missions 10–12 + SPSS Detective + Full RB/SD Exam Mock Paper.",
      jumpType: "papers",
      jumpTarget: "mrs"
    }
  ],

  pastPaper: {
    title: "PIM MBA 511 Exam Blueprint Paper (Dr. Ravi & Dr. Sakunthala)",
    subtitle: "Covers the guaranteed 20-mark Conceptualisation section, RB's Q4 (36→5 HOW), NDA Plant SPSS reading, and Valley of Death.",
    caseBrief: [
      "Dr. Sakunthala (SD) guarantees 20 marks on an UNBOLDED scenario paragraph: 10 marks for the Conceptual Framework diagram + 10 marks for matching 1-to-1 Hypotheses (zero invented variables, MOD hits the WIRE, MED wears H atop box!).",
      "Dr. Ravi (RB) confirmed Question 4 tests 5 concepts out of ~36 purely on HOW a functional manager applies them to solve a messy business problem—ZERO textbook definitions, ZERO SPSS syntax, ZERO hand variance math.",
      "NDA Plant SPSS Case (n=174): 60.9% frontline Valid %, Distributive Justice Mean 2.38/5, Gender t-test p=0.461 (not sig), Evening Shift ANOVA/t-test p=0.038 (significant!), Job Satisfaction vs Turnover r=-0.535, Regression R²=0.300 (70% missing!)."
    ],
    questions: [
      {
        id: "mrs-q1",
        num: "Q1",
        title: "Question 1 (20 Marks · Dr. SD Guaranteed) — Conceptual Framework & 1-to-1 Hypotheses",
        marks: 20,
        parts: [
          {
            partLabel: "Part (a)",
            prompt: "Unbolded Scenario: 'Across Colombo supermarkets, working conditions, pay scales, and vacation benefits shape employee morale. However, workers who earn supplemental side income show a much weaker pay-to-morale relationship.' Draw the exact Conceptual Framework blueprint (and explain how Davis's TAM handles an intervening Mediator).",
            aim: "Build a faultless 10/10 Conceptual Framework strictly from the unbolded scenario paragraph without inventing a single variable or misplacing an arrow.",
            theory: "Follow Sekaran & Bougie (2018, pp. 74–81) and Dr. SD's 5 drawing laws: (1) Underline exact scenario terms only; (2) Place the Dependent Variable far right (Endogenous) and Independent Variables left (Exogenous); (3) Connect boxes using straight, non-crossing arrows with mandatory arrowheads pointing right; (4) Aim every Moderating Variable straight onto the target relationship WIRE—never into a box; (5) Place any t2 Mediating Variable mid-path with its H-number sitting directly ABOVE or BELOW the MED box, never on the arrow.",
            example: "In the Supermarket case, place Working conditions, Pay scales, and Vacation benefits as three separate IV boxes on the left pointing rightward to Morale (DV) on the far right, with Supplemental side income pointing strictly onto the Pay scales-to-Morale wire. Compare Davis's (1989) TAM where PEOU, PU, and Trust feed Attitude (MED wearing H atop its box) before Usage (DV), moderated on the wire by Age—just like chief supervisor Prasad Ganta acted as a living Moderator between SD's Conceptual Clarity and Marks.",
            challenge: "Students lose instant marks by inventing extra variables like 'Job Satisfaction' from memory, putting directional words like 'High Pay' inside boxes, or aiming Moderator arrows into the DV box (turning them into regular IVs). Note too that Dr. SD waives theory-name recall on this exam question, so neat geometry beats memorized labels.",
            action: "Output = cleanly penciled diagram featuring zero invented variables, straight pointed arrowheads, MOD hitting the exact line, and MED H-hat on top of the box; Outcome = full 10/10 marks on the diagram half of Q1 before touching hypotheses.",
            keyTerms: [
              "Sekaran & Bougie",
              "Moderating Variable",
              "Supplemental side income",
              "Prasad Ganta",
              "zero invented variables"
            ]
          },
          {
            partLabel: "Part (b)",
            prompt: "Write the matching 1-to-1 Hypotheses for your framework above, compare them with Davis's (1989) TAM numbering, and challenge real-world causality limits.",
            aim: "Write clean 1-to-1 Alternative Hypotheses matching every numbered arrow top-left downward, and expose why real workplaces break textbook causality.",
            theory: "Per Sekaran & Bougie (2018, p. 83), Quantitative Hypotheses (called Propositions in Qualitative work) pair Null (H0) with Alternative (Ha). Default to Dr. SD's safe Non-directional wording ('There is a relationship between X and Y') unless the text forces '+' or '-', and verify all 4 Causality tests: covary, IV precedes DV, no confounders (ceteris paribus), and sound logic.",
            example: "Sweep top-left downward 1-to-1: H1 ('There is a relationship between Working conditions and Morale'), H2 ('There is a relationship between Pay scales and Morale'), H3 ('There is a relationship between Vacation benefits and Morale'), and H4 ('Supplemental side income moderates the relationship between Pay scales and Morale')—mirroring Davis's TAM paths H1–H14 and Bandara (2022) on Knowledge Hiding.",
            challenge: "Causality Rule #3 (ceteris paribus) is a tidy classroom fiction—Colombo traffic, family obligations, and Control Variables (age, gender, education; Sutha, 2017) disrupt neat predictions, classroom training stalls for workers aged 60+, and adding Retention downstream flips Loyalty from a DV into a Mediator.",
            action: "Output = numbered 1-to-1 Non-directional and moderation hypotheses plus explicit Control Variables (age, tenure, family duties); Outcome = full 10/10 hypothesis marks with an A+ ceteris paribus critique.",
            keyTerms: [
              "Non-directional",
              "1-to-1",
              "ceteris paribus",
              "Control Variables",
              "Loyalty"
            ]
          }
        ]
      },
      {
        id: "mrs-q2",
        num: "Q2",
        title: "Question 2 (20 Marks · Dr. RB Q4: 36→5 HOW) — Applying 5 Research Concepts to Retail Churn",
        marks: 20,
        parts: [
          {
            partLabel: "Part (a)",
            prompt: "A Sri Lankan fashion retail chain faces rising floor-staff exits across Western Province branches. Show HOW a functional manager applies (1) Performance Gap, (2) Deductive/Inductive Wheel of Science, and (3) Operationalisation (C-D-E / NOIR)—NO definitions.",
            aim: "Demonstrate step-by-step HOW a functional manager uses Performance Gap, the Wheel of Science, and C-D-E / NOIR Operationalisation to diagnose retail churn without reciting textbook definitions.",
            theory: "First isolate Direction, Intensity, and Persistence (DIP across ≥3 periods) and plot all 7 elements of RB's Critical Chart (Performance Gap = Actual Mean − Industry Standard) before framing a number-free Problem Statement and numeric SMART Objectives. Next spin the Wheel of Science using sequential Mixed-Methods: Positivist Deductive Quant surveys (Respondents + Correlation) paired with Constructivist Inductive Qual FGDs (Informants + Patterns—never write 'correlation' in Qual!). Finally walk abstract drivers down the C-D-E / CDIS tree (Concept → Dimension → Indicator/Element → NOIR Scale).",
            example: "Like RB's software case (18% mean vs. 10% standard = 8% gap costing LKR 38M) and Freedom21 (LKR 90M gap), plot 3+ quarters of retail churn with a labeled Y-axis isolating the worst branch. Run Core Q12 (Benchmark 4.0) + two 6-person homogeneous FGDs, and translate 'managerial care' into visible daily habits like morning bedside tea or Michelin's 60,000+ km durability—avoiding PandA Banking's mistake of mixing 5-year (15–19) and 10-year (25–34) age brackets while keeping Likert and Education 1–7 strictly Ordinal.",
            challenge: "Textbook ROs on Slides 12/14 omit numbers and fail PIM's numeric SMART rule, while Sri Lankan hierarchical fear skews Likert surveys toward fake 5/5 applause unless qualitative pauses are logged manually.",
            action: "Output = 7-part Critical Chart + SPSS Variable View NOIR audit (capturing Ratio salary/tenure before grouping) + two pause-logged FGDs; Outcome = true root-cause clarity without spending LKR 3–12M on external ELM agencies.",
            keyTerms: [
              "Performance Gap",
              "Wheel of Science",
              "Critical Chart",
              "Core Q12",
              "PandA Banking",
              "Ordinal"
            ]
          },
          {
            partLabel: "Part (b)",
            prompt: "Continuing the Sri Lankan retail churn case, show HOW a functional manager applies (4) Snowball Sampling and (5) Validity vs. Reliability (remembering the 37°C thermometer / bathroom scale).",
            aim: "Apply Snowball Sampling and Validity vs. Reliability at Functional Manager level to capture missing voices and safeguard field data quality.",
            theory: "Declare your exact Unit of Analysis first—checking both active stayers and departed leavers (Ajan's Union Bank rule) rather than confusing interviewed branch managers with the unit studied. Use Probability sampling (Systematic N/n or Stratified, Gaussian n ≥ 30 or Krejcie & Morgan) where payroll lists hold, and pivot to Non-Probability Snowball referral chains when fear or side-hustles break formal lists. On Saunders' Research Onion, protect outer Validity (picking the right formula like πr²h) and inner Reliability (consistent field execution measuring h).",
            example: "Just as Dr. RB used Snowball sampling in Anuradhapura for FPA's Prostinor-2 study (reaching O/L boys and 'wise girls' invisible on electoral lists), ask trusted former store clerks to refer exited peers who dodged HR exit interviews. Guard against the 37°C broken thermometer / 37.2°C bathroom-scale Validity failure (measuring temperature instead of mass) and the 62/71/58 kg Reliability failure—avoiding the 2023 Census enumerator mistake where piece-rate pay and fear outside a retired DIG's gate led to bribed forms.",
            challenge: "Convenience 'shirt-color' sampling (Ilshan's class mistake) and surveying friendly colleagues produce worthless courtesy bias, while automated AI transcripts strip away telling silences that expose Amy Edmondson's 85% workplace silence.",
            action: "Output = Snowball referral protocol for leavers + adopted validated engagement scale (Prof. Ajantha's PIM scale) + Back-checked and Scrutinised field logs removing piece-rate shortcuts; Outcome = trustworthy retail churn data free of fear or frame bias.",
            keyTerms: [
              "Unit of Analysis",
              "Snowball sampling",
              "Saunders' Research Onion",
              "37°C",
              "DIG's gate",
              "Prof. Ajantha"
            ]
          }
        ]
      },
      {
        id: "mrs-q3",
        num: "Q3",
        title: "Question 3 (20 Marks · Dr. RB Executive SPSS) — Decoding NDA Plant & Knaflic's Big Idea",
        marks: 20,
        parts: [
          {
            partLabel: "Part (a)",
            prompt: "Decode the NDA Plant SPSS tables (N=360, n=174; 60.9% Valid %; Mean=2.38/5; Gender p=0.461; Evening Shift p=0.038; Job Sat r=-0.535, β=-0.371; R²=0.300) as COO—without writing a single line of SPSS syntax.",
            aim: "Interpret NDA Plant's SPSS outputs along Dr. RB's 5-step Analysis Proper pipeline to isolate real operational pain and expose what the model missed.",
            theory: "Walk RB's 5 gates sequentially: (1) Confirm Cronbach's α ≥ 0.70 after reverse coding negative items (7–1 → 1–7), distrusting suspiciously uniform 0.90+ alphas; (2) Map Valid % onto Porter's Value Chain; (3) Compare Descriptive Means against scale Midpoint 3.0; (4) Separate bivariate Pearson r co-variation from causation, rejecting H0 when p < 0.05 on t-test (2 groups), ANOVA (≥3 groups), and Chi-Square; (5) Evaluate Multiple Regression F, β weights, and R² to quantify unexplained blind spots.",
            example: "At NDA Plant (n=174), Production (28.1%), Sales (25.3%), and Marketing (7.5%) put 60.9% of turnover inside Porter's primary revenue core, compounded by 39% seniors (>6 yrs) vs. 41% newcomers (<3 yrs). H1 Gender t-test (t=0.74, p=0.461) showed men and women felt equally unhappy—hiding an alarming Distributive Justice Mean of 2.38/5 (2.379/5)! H2 Shift ANOVA (F=3.327, p=0.038) isolated the bleeding Evening Shift (while designation p=0.288 and contract χ² p=0.314 cleared other excuses). Although all four correlated (Job Sat r=-0.535), H5 Regression (F=16.717, p=0.0001) dropped three predictors (p>0.14), leaving only Job Satisfaction (β=-0.371) at R²=0.300—meaning 70% of turnover drivers sit outside the survey.",
            challenge: "A sloppy analyst misreads p=0.461 as 'pay fairness is fine,' celebrates F=16.717 as full proof while ignoring the 70% unexplained R² gap (outward Sri Lankan migration and overtime pay), or forgets Vimala-style contractor slowdowns triggered by perceived injustice.",
            action: "Output = one-page executive SPSS diagnostic flagging the 60.9% revenue risk, 2.38/5 pay pain, p=0.038 Evening Shift, and 70% external blind spot; Outcome = zero wasted blanket raises and laser-focused shift and pay intervention.",
            keyTerms: [
              "α ≥ 0.70",
              "60.9%",
              "p=0.461",
              "2.38/5",
              "p=0.038",
              "R²=0.300"
            ]
          },
          {
            partLabel: "Part (b)",
            prompt: "Pitch your NDA Plant conclusions to the Board using Cole Nussbaumer Knaflic's Big Idea, and deliver concrete 'AC-Technician' operational directives (never 'do more research').",
            aim: "Convert statistical clues into a clutter-free Big Idea board pitch paired with immediate Monday-morning AC-technician actions.",
            theory: "Apply Knaflic's (2020/2022) 6-step Storytelling with Data pipeline: (1) Understand Context (tailor to decision-maker + Duarte 2010 Big Idea [POV + stakes + 1 sentence] + Storyboard), (2) Choose Visual, (3) Cut Clutter, (4) Focus Attention, (5) Think Like a Designer, and (6) Tell a Story. Pair Knaflic with Amy Edmondson's (2019) Stage–Invite–Respond toolkit and write recommendations strictly like an AC technician ('swap the condenser and refill the gas')—zero academic citations or waffle.",
            example: "Instead of projecting 30 cluttered SPSS grids, present one clean bar/slope visual to the Plant COO (like pitching a $500 3-month shelter pilot or retail training to the Head of Retail) spotlighting Evening Shift exits and the 60.9% revenue-core threat. Remember how long 3-hour Indian questionnaires collapsed into straight-line junk after 30 minutes in Sri Lanka, and how local MBA batches scored Trust ≈ 3.0.",
            challenge: "MBA candidates fail RB's rubric by ending SPSS answers with vague 'political talk' like 'conduct motivation workshops' or 'do more research next quarter'—and by proposing flat pay hikes that ignore migration and shift-specific pain.",
            action: "Output = (1) equalize Evening Shift lighting, transport, canteen, and supervisor rotation immediately; (2) run an external audit salary/overtime benchmark targeting the 2.38/5 pay gap and 70% external R² gap; (3) pair >6-yr seniors with <3-yr newcomers in cross-functional pods; (4) hold non-hierarchical Braintrust/lekgotla shift huddles. Outcome = lower Evening Shift churn protecting the 60.9% primary revenue engine.",
            keyTerms: [
              "Knaflic",
              "Big Idea",
              "AC technician",
              "Evening Shift",
              "Braintrust"
            ]
          }
        ]
      },
      {
        id: "mrs-q4",
        num: "Q4",
        title: "Question 4 (20 Marks · Synthesis & Valley of Death) — Fixing Stenographer Lit Reviews & Crossing the Valley",
        marks: 20,
        parts: [
          {
            partLabel: "Part (a)",
            prompt: "A draft literature review quotes the Oxford Dictionary, lists 'Smith (2020) did X. Perera (2021) did Y', cites 'Emerald Journal', uses bullet points, puts IVs first, and invents 5 new survey questions. Fix it via a Thematic Synthesis Matrix exposing all 4 Research Gaps.",
            aim: "Rebuild a flawed 'stenographer' draft into a DV-first Thematic Synthesis Matrix from vetted journals that proves all 4 Research Gaps (PELT) and protects scale validity.",
            theory: "Follow Ridley (2012, p. 2) and Dr. SD's 3-Stage Spiral: Collect vetted papers → build a 9-column Summary Table → synthesize themes in a Synthesis Matrix before drafting prose. Funnel Global → National → Industry → Company, then enforce DV FIRST (≥4 pages per construct = 16+ pages minimum), followed by IVs, Mediators/Moderators, and Theory. Every body paragraph needs ≥2 citations arguing via the 5 C's (Cite, Compare, Contrast, Critique, Connect using Johnson, 2008 connectors) to prove the 4 Gaps: Performance, Empirical, Literature (+/− clashes), and Theoretical (missing mechanism). Enforce SD quotas: ≥12 ABDC/Scopus Q1–Q2/SLJM papers (5+ recent), ≤30% Turnitin, ZERO bullets, 1-to-1 APA 7th Reference List, and Adopt/Adapt validated scales only.",
            example: "In Sri Lankan apparel tech adoption, prove Performance (1.1% export share stagnant since 2000; WEF rank fell 79→84), Empirical (zero local SME data), Literature (Mechling 1995 vs. Varukolu & Park-Poaps 2009 export clashes; Wong 2020 vs. Maroufkhani 2020 SME pressure clashes), and Theoretical (Barney's 1991 RBV + Dynamic Capabilities omitting tech adoption mediation). Mirror Ranasinghe (MBA/23/6699) opening with DV Task Performance, critique Brent (2011) single-site bias against James (2014), and adopt Prof. Ajantha's validated PIM Scale.",
            challenge: "Emerald is a PUBLISHER, not a journal! Dictionaries and predatory 'pseudo-giants' destroy credibility, relying only on classics like Levitt (1960) misses AI disruption, and SD's sewing-operator PhD proved surveying managers alone flips shop-floor truth.",
            action: "Output = bullet-free, DV-first Synthesis Matrix built on ≥12 ABDC/Scopus/SLJM sources (5+ recent) under 30% Turnitin with zero self-invented quant items; Outcome = watertight 4-Gap justification and valid Ch. 3 measurement.",
            keyTerms: [
              "5 C's",
              "DV FIRST",
              "4 Gaps",
              "Emerald",
              "Synthesis Matrix",
              "sewing-operator"
            ]
          },
          {
            partLabel: "Part (b)",
            prompt: "Explain how Sri Lankan CEOs and PIM scholars cross the 'Valley of Death' (De Frutos-Belizón et al., 2019), and run Dr. RB's 16-Point Article Critique on Ahn & Ettner (2014) (13 CEOs vs. 137 MBAs).",
            aim: "Diagnose the academic-practice Valley of Death and apply RB's 16-Point Critique to upgrade Ahn & Ettner (2014) for Sri Lankan boardrooms via Mode 2 Co-Production.",
            theory: "Post-1959 scientification (Gordon & Howell; Pierson) split rigor from relevance—leaving research Lost Before Translation (science seeks True/False; CEOs seek Profit) and Lost In Translation (Shapiro et al., 2007 jargon). Against Kieser & Leiner's (2009/2012) unbridgeable silos and Bansal/Rousseau's Relational Mode 1.5 translation, De Frutos-Belizón et al. (2019) elevate Mode 2 Co-Production (Tranfield & Starkey, 1998: joint problem framing + Action Research). Audit Ahn & Ettner (2014) across RB's 16-Point Critique spanning problem, lit, theory, method, sample, scales, stats, conclusions, and limits.",
            example: "Ahn & Ettner (2014) coded Virgil's The Aeneid into 8 leadership values—ranking Integrity superordinate (citing Jim Burke's 1982 J&J Tylenol recall for Humility and Matsushita's 400-year institute for Urgency)—across 13 US CEOs (Kruskal-Wallis) and 137 US MBAs (two-tailed t-tests, p=0.05). Meanwhile, PIM's MSRP interventions and Contemporary Sri Lankan Consumer act as living Mode 2 bridges beating airport fads (Van Aken, 2004).",
            challenge: "RB's 16-Point Critique exposes four flaws in Ahn & Ettner: (1) Sample (#9)—13 convenience CEOs fail Gaussian n ≥ 30, Krejcie & Morgan, and G*Power; (2) Cultural Bias (#5–6)—Virgil's Western Aeneid ignores Eastern Umana and Sri Lankan Networked trust (≈ 3.0); (3) Scale Flaw (#10–11)—forced 1–8 card ranks are unequal Ordinal steps, not Interval; (4) Asymmetric Stats (#12)—pairing Kruskal-Wallis (n=13) with parametric t-tests (n=137). Note also Leiden Manifesto (Hicks et al., 2015) publish-or-perish barriers and DeNisi et al. (2014) regulatory limits.",
            action: "Output = Mode 2 co-produced Sri Lankan replication sizing CEO and MBA cohorts via G*Power (n ≥ 30 each) with validated 7-point interval Likert scales instead of forced 1–8 cards; Outcome = actionable 360 leadership scorecards adopted Monday morning.",
            keyTerms: [
              "Valley of Death",
              "Mode 2 Co-Production",
              "Ahn & Ettner",
              "16-Point Critique",
              "Ordinal",
              "G*Power"
            ]
          }
        ]
      }
    ]
  },

  models: [
    {
      id: "mm1",
      name: "36→5 'HOW' Rule & 8 Scientific Hallmarks",
      formula: "5 of ~36 Terms = Functional Manager HOW (0 Definitions) + P-R-T-R-P-O-G-P",
      simpleMeaning: "In Q4, Dr. RB picks 5 research terms and gives zero marks for memorized definitions—you must explain step-by-step HOW a manager uses each one on a real problem. Every inquiry must clear Sekaran & Bougie's 8 Hallmarks (Purposiveness, Rigor, Testability, Replicability, Precision, Objectivity, Generalizability, Parsimony) while checking cultural fit (Goffee & Jones).",
      mnemonic: "5¢ Ball beats a robotic banker: Purposeful Researchers Test Reality Precisely, Objectively, Generalizing Parsimoniously!",
      examDropIn: "As a functional manager, I pause fast System 1 assumptions and enforce Objectivity and Parsimony—checking whether Western Mercenary incentives clash with Sri Lankan Networked culture before spending cash.",
      keyTerms: ["36", "Functional Manager", "8 Hallmarks", "Goffee & Jones", "Networked"]
    },
    {
      id: "mm2",
      name: "DIP & 7-Part Critical Chart",
      formula: "Performance Gap = Actual Mean − Industry Standard (≥3 Longitudinal Points)",
      simpleMeaning: "Prove a real problem before hunting causes by locking down Direction (which unit), Intensity (LKR/% bleeding), and Persistence (≥3 periods). Draw all 7 rubric pieces cleanly: X-axis, Y-axis (most missed!), Legend, ≥3-pt Trend, Mean Line, Industry Line, and Double Bracket with LKR loss.",
      mnemonic: "DIP across 3 dates, draw all 7 plates—never forget the Y-axis label or Double Bracket!",
      examDropIn: "Using DIP, the 7-part Critical Chart isolates churn to one unit and brackets the Performance Gap between Actual Mean and Industry Standard across at least three time points.",
      keyTerms: ["Performance Gap", "DIP", "7 rubric pieces", "Y-axis", "Double Bracket"]
    },
    {
      id: "mm3",
      name: "Ishikawa 5 Whys, Pareto & PS → RQ → SMART RO",
      formula: "PS (0 Numbers / 0 Solutions) → RQ (5W2H) → PIM SMART RO ('To...' + Numbers)",
      simpleMeaning: "Use Ishikawa's Fishbone (6 P's / 4–6 M's) + 5 Whys + Pareto 80/20 to fix root causes like an underpaid helper rather than buying LKR 1,550/day takeout. Keep Problem Statements kid-simple with ZERO numbers or hidden fixes, then put hard numbers strictly inside PIM SMART Objectives.",
      mnemonic: "Numbers live in the Chart and SMART RO—NEVER inside the Problem Statement!",
      examDropIn: "Keeping the Problem Statement free of numbers and disguised solutions, we translate 5W2H Research Questions into numeric SMART Objectives and audit outsourced work via a 3-agency RFP.",
      keyTerms: ["Ishikawa", "Pareto", "Problem Statements", "SMART Objectives", "RFP"]
    },
    {
      id: "mm4",
      name: "The 4 Research Gaps (PELT) & CIHR Loop",
      formula: "Performance + Empirical + Literature (+/−) + Theoretical (Missing Mediator/Moderator)",
      simpleMeaning: "Every Dr. SD problem justification proves 4 quantified gaps: KPI drop (Performance), missing Sri Lankan/SME proof (Empirical), conflicting findings (Literature), and missing links in theory (Theoretical). Link practice back to scholarship via Straus et al.'s (2011) CIHR two-loop model—and fix operational levers, never 'raise salaries.'",
      mnemonic: "PELT the Gap, ask the sewing operator, burn the dictionary, and remember Emerald is a PUBLISHER!",
      examDropIn: "Quantifying Performance, Empirical, contradictory Literature, and Theoretical gaps from ranked ABDC/Scopus/SLJM journals ensures operational fixes feed both factory KPIs and the CIHR loop.",
      keyTerms: ["PELT", "CIHR", "4 quantified gaps", "Emerald", "operational levers"]
    },
    {
      id: "mm5",
      name: "Anti-Stenographer Lit Review: DV-First & 5 C's",
      formula: "DV First (≥4 pgs) → ≥2 Giants/Para (Cite, Compare, Contrast, Critique, Connect)",
      simpleMeaning: "Stop listing 'Smith found X, Perera found Y' like a stenographer. Build a 9-column Summary Table and Synthesis Matrix, explain your Dependent Variable FIRST, make 2+ ranked scholars argue in every paragraph, keep Turnitin ≤30%, ban bullets, and Adopt/Adapt validated scales instead of inventing items.",
      mnemonic: "Two giants on one witness stand, DV walks in first, 5 C's in hand—zero bullets!",
      examDropIn: "Sequencing the Dependent Variable first across ≥12 vetted ABDC/Scopus/SLJM studies, each paragraph applies the 5 C's before adopting Prof. Ajantha's factor-validated scale.",
      keyTerms: ["Dependent Variable", "5 C's", "Synthesis Matrix", "Turnitin", "validated scales"]
    },
    {
      id: "mm6",
      name: "Positivism vs. Constructivism & Wheel of Science",
      formula: "Quant (Respondents + Correlation) ↔ Qual (Informants + Patterns) | Core Q12 ≥ 4.0",
      simpleMeaning: "Positivism rolls toothpaste from the bottom (Deductive numbers, Respondents, Hypotheses, Correlations); Constructivism squeezes the middle (Inductive stories, Informants, Patterns—NEVER write 'correlation' in Qual!). Spin both around the Wheel of Science using Gallup Core Q12 (4.0 benchmark) plus rank-homogeneous 6-person FGDs.",
      mnemonic: "Bottom roll = Respondents + Correlation; Middle squeeze = Informants + Patterns + Pauses!",
      examDropIn: "Spinning the Wheel of Science through sequential Quant → Qual corroboration isolates sub-4.0 Core Q12 teamwork gaps while homogeneous 6-informant pause-logged FGDs uncover the behavioral why.",
      keyTerms: ["Positivism", "Constructivism", "Wheel of Science", "Core Q12", "Informants"]
    },
    {
      id: "mm7",
      name: "Dr. SD's 20-Mark Conceptualisation Blueprint",
      formula: "DV Far Right | IVs Left | Straight Arrowheads | MOD Hits WIRE | MED Wears H-Hat",
      simpleMeaning: "Underline exact variable names from the unbolded paragraph—never invent extras or put 'High/Low' in boxes. Draw straight non-crossing arrows leftward-to-right, aim Moderator arrowheads directly onto the target LINE, put Mediator H-numbers right atop the MED box, and write 1-to-1 Non-directional hypotheses.",
      mnemonic: "Moderator clamps the wire; Mediator wears its H-number like a hat on top of the box!",
      examDropIn: "For Dr. SD's 20-mark Conceptualisation blueprint, connect scenario-only IVs on the left to the far-right DV with straight pointed arrows while the Moderator strikes the exact relationship wire and the t2 Mediator carries its H-label atop its box.",
      keyTerms: ["Conceptualisation", "far-right DV", "relationship wire", "H-label", "Non-directional"]
    },
    {
      id: "mm8",
      name: "Saunders' Inverted Onion & Edmondson's Fearless Toolkit",
      formula: "Stage → Invite → Respond + AC-Technician Fixes (Zero Intro, Zero Citations)",
      simpleMeaning: "Using Saunders' Inverted Onion, pick Quant (Experimental/Survey) or Qual (Narrative, Phenomenology with Epoché, Ethnography, Yin Case Study, Grounded Theory) to match the problem first. Treat unanimous 5/5 Likert praise as workplace fear (Columbia/Dieselgate) and apply Edmondson's 3 steps—closing recommendations with zero-fluff AC-technician actions.",
      mnemonic: "5/5 applause screams fear—Set the Stage, Invite via lekgotla, and fix like an AC technician!",
      examDropIn: "Treating unanimous 5/5 survey scores as Edmondson fear-induced silence, we deploy Braintrust/lekgotla reviews and AC-technician operational directives pairing concrete Outputs with Outcomes.",
      keyTerms: ["Saunders' Inverted Onion", "Epoché", "Edmondson", "5/5", "AC-technician"]
    },
    {
      id: "mm9",
      name: "CDIS (C-D-E) Operationalisation & NOIR Ladder",
      formula: "Concept → Dimension → Indicator/Element → Nominal / Ordinal / Interval / Ratio",
      simpleMeaning: "Break abstract concepts like 'love' or 'tire quality' into visible daily habits (morning bedside tea; 60,000+ km durability) before choosing scales. Keep demographics Nominal, keep Likert & Education 1–7 strictly Ordinal (uneven PandA age brackets break Interval!), and collect exact Ratio numbers (LKR, tenure) wherever possible.",
      mnemonic: "CDIS walks concepts down to tea; NOIR climbs Labels → Unequal Ranks → Equal Gaps → True Zero!",
      examDropIn: "Operationalising abstract drivers down the CDIS tree prevents NOIR errors—keeping Likert and Education 1–7 Ordinal and auditing equal bracket widths before SPSS Variable View setup.",
      keyTerms: ["CDIS", "Nominal", "Ordinal", "Interval", "Ratio"]
    },
    {
      id: "mm10",
      name: "Unit of Analysis, Sampling & Rigor Onion",
      formula: "Unit ≠ Informant | n ≥ 30 / G*Power / Snowball | Outer Validity (πr²h) vs Inner Reliability (h)",
      simpleMeaning: "Lock your Unit of Analysis to who your claim covers (like companies, or both leavers and stayers) rather than just who answers. Use Probability draws (n ≥ 30 or Krejcie & Morgan) on clean payroll frames, Snowball when stigma hides people, and separate outer design Validity from inner fieldwork Reliability.",
      mnemonic: "Outer Onion = right πr²h glass formula (Validity); Inner Onion = honest ruler without DIG bribery (Reliability)!",
      examDropIn: "Declaring the exact Unit of Analysis across both leavers and stayers, we pair G*Power/Snowball sampling with Saunders' Onion safeguards separating outer construct Validity from inner field Reliability.",
      keyTerms: ["Unit of Analysis", "Snowball", "Validity", "Reliability", "G*Power"]
    },
    {
      id: "mm11",
      name: "TARC, 30-Min Cap, Cleaning & Reverse Coding",
      formula: "TARC Gate → <30-Min Lean Tool → Logical Edit → Transform/Recode (7–1 → 1–7) BEFORE α",
      simpleMeaning: "Screen cheap CBSL/DCS/HR records on Timeliness, Accuracy, Relevance, and Cost before printing surveys, and keep forms under 30 minutes so Sri Lankan respondents don't straight-line. Warm up rapport BEFORE requesting FGD recording consent, log pauses, edit logical blanks, and Reverse Code negative items before checking Cronbach's alpha.",
      mnemonic: "TARC first, 30-min cap, warm up over tea before hitting Record, then Flip Negative Items 7→1!",
      examDropIn: "Screening secondary data via TARC first, we cap surveys under 30 minutes, log FGD pauses after rapport consent, edit logical blanks, and Reverse Code negative items prior to computing Cronbach's alpha.",
      keyTerms: ["TARC", "30 minutes", "Reverse Code", "Cronbach's alpha", "FGD pauses"]
    },
    {
      id: "mm12",
      name: "Executive SPSS Pipeline, Knaflic Big Idea & Mode 2 Bridge",
      formula: "α ≥ 0.70 (≠0.90+) → Valid % → Mean vs 3.0 → p < 0.05 → R² (70% Missing!) → Mode 2",
      simpleMeaning: "Read SPSS like a COO: check α ≥ 0.70 (distrust doctored 0.90s), spot revenue cores via Valid %, check practical means (2.38/5) even when t-test p=0.461, target ANOVA p=0.038, and read R²=0.300 as a 70% blind-spot clue. Pitch Knaflic's clutter-free Big Idea and cross the Valley of Death via Mode 2 co-production + RB's 16-Point Critique.",
      mnemonic: "p>0.05 can hide 2.38/5 pain; R²=0.300 leaves 70% dark; build a Mode 2 bridge across the Valley!",
      examDropIn: "Checking α ≥ 0.70, raw means behind p=0.461, and the 70% unexplained variance behind R²=0.300 lets leaders pitch Knaflic's Big Idea through Mode 2 co-production rather than calling for more research.",
      keyTerms: ["α ≥ 0.70", "p=0.461", "p=0.038", "R²=0.300", "Mode 2"]
    }
  ],

  cases: [
    {
      name: "The LSE-Educated MD vs. Sri Lankan Network Culture (+ 5¢ Ball)",
      chapter: "Ch. 01",
      story: "When an LSE-educated Managing Director tried forcing cutthroat P&G-style Mercenary commissions onto a local distributor, Dr. RB's survey proved staff valued a 'second home' Network culture (CC > CD). Just like 2/3 of Ivy League students shouted '10¢' on Kahneman's bat-and-ball puzzle, autopilot Western habits fail without Objectivity and local diagnosis.",
      examUse: "Use when critiquing Western bonus theories locally, defending Objectivity against executive ego, or opening Q4 answers on why research beats gut feeling."
    },
    {
      name: "The 7:30 PM Dinner Fight & Software Churn (LKR 38M Gap)",
      chapter: "Ch. 02",
      story: "Ishikawa's 5 Whys traced a 7:30 PM Colombo dinner meltdown past LKR 1,550/day greasy takeout to an underpaid domestic helper leaving at 4:30 PM for a second job. Likewise, a software firm's 18% mean churn vs. 10% industry standard exposed an 8% Performance Gap costing LKR 38M across 175 exits (with Freedom21 losing LKR 90M).",
      examUse: "Use when illustrating DIP, drawing all 7 parts of RB's Critical Chart, tracing 5-Why root causes, and keeping numbers out of Problem Statements while putting them in SMART ROs."
    },
    {
      name: "Dr. SD's Sewing Operators & SL Apparel Tech Adoption (1.1%)",
      chapter: "Ch. 03",
      story: "A garment plant hung shiny ISO plaques in reception while defects bounced back, and Dr. SD's PhD proved O/L–A/L sewing operators hated condescending basic training—reversing manager-biased journals. Paired with SL apparel's flat 1.1% global share (WEF 79→84) and conflicting export studies, ground reality proved all 4 Gaps (PELT).",
      examUse: "Use to prove Performance, Empirical, Literature, and Theoretical gaps, expose respondent bias, and explain why Skills Projects ban 'raise salaries' or 'hire 10 staff.'"
    },
    {
      name: "The 37.2°C Bathroom Scale & Prof. Ajantha's Engagement Scale",
      chapter: "Ch. 04",
      story: "A bathroom scale showing 37.2°C measures temperature instead of weight (failing Validity), while jumping 62/71/58 kg readings fail Reliability. When MBA students invented 5 survey questions on the board, Dr. SD barred self-made items and directed them to Prof. Ajantha's validated PIM Scale plus DV-first 5 C's synthesis.",
      examUse: "Use when explaining Validity vs. Reliability, defending why quantitative survey items must be Adopted/Adapted (never invented), and replacing stenographer summaries."
    },
    {
      name: "Chief Supervisor Prasad Ganta & Supermarket Morale",
      chapter: "Ch. 06",
      story: "When Dr. Sakunthala's loosely tied scripts spilled inside her MBA exam hall, supervisor Prasad Ganta calmly told her to take her time—never changing her study hours (IV) or clarity (MED), yet deciding whether clarity turned into marks (DV). In class, Supermarket Morale proved Supplemental side income moderates ONLY Pay scales → Morale.",
      examUse: "Use on the guaranteed 20-mark Conceptualisation blueprint to explain why Moderator arrows hit the wire, Mediator H-labels sit on top of the box, and ceteris paribus fails in real life."
    },
    {
      name: "100% Happy Office, Anuradhapura Snowball & PandA Banking",
      chapter: "Ch. 07–08",
      story: "A local office handed RB a unanimous 5/5 Core Q12 survey—echoing Columbia engineer Rodney Rocha's fear-driven silence (Edmondson; local Trust ≈ 3.0)—while taboo Prostinor-2 purchases in Anuradhapura required Snowball referrals off broken electoral lists. Meanwhile, the 2023 Census worker bribed RB outside a DIG's gate, and PandA's 5/10-year age mix broke Interval scales.",
      examUse: "Use for Edmondson's Fearless Toolkit, AC-technician recommendations, Snowball sampling, Saunders' Onion Validity vs. Reliability, and PandA NOIR scale audits."
    },
    {
      name: "NDA Plant SPSS (n=174) & Ahn & Ettner's 13 US CEOs",
      chapter: "Ch. 09–10",
      story: "At NDA Plant (N=360, n=174), 60.9% of bleed hit Porter's revenue core, gender parity (p=0.461) hid painful 2.38/5 (2.379/5) pay dissatisfaction, Evening Shift ANOVA flagged p=0.038, and Job Satisfaction (r=-0.535, β=-0.371) at R²=0.300 left 70% unexplained. Similarly, Ahn & Ettner (2014) tested Virgil's Aeneid on just 13 CEOs vs. 137 MBAs—highlighting Mode 2 Valley needs and 16-point flaws.",
      examUse: "Use for decoding SPSS outputs like a COO, pitching Knaflic's Big Idea (banning 'do more research'), crossing the Valley of Death via Mode 2, and running RB's 16-Point Critique."
    }
  ],

  scholars: [
    {
      name: "Daniel Kahneman",
      whatTheySaid: "System 1 (fast gut instinct, 10¢ trap caught 2/3 of Ivy League students) vs. System 2 (slow critical + analytical math finding 5¢ = $0.05).",
      whenToDrop: "Opening any question on why systematic research beats robotic 20-year tenure and gut feel."
    },
    {
      name: "Uma Sekaran & Roger Bougie (2016/2018)",
      whatTheySaid: "Defined Management Research (Slide 4 blue text), the 8 Scientific Hallmarks (P-R-T-R-P-O-G-P), 13-step inquiry, Variable/Hypothesis rules, and logical data cleaning.",
      whenToDrop: "Establishing scientific rigor, framing IV/DV/MED/MOD hypotheses, or cleaning survey data."
    },
    {
      name: "Kaoru Ishikawa (1960s)",
      whatTheySaid: "Created the Fishbone diagram (4–6 M's manufacturing / 6 P's services) paired with Nominal Group Technique, 5 Whys, and N/3 voting to separate symptoms from root causes.",
      whenToDrop: "Diagnosing messy operational breakdowns after plotting DIP and the 7-part Critical Chart."
    },
    {
      name: "Goffee & Jones",
      whatTheySaid: "Mapped organizational culture across Sociability × Solidarity into four quadrants: Communal, Network (Unilever / SL 'second home'), Mercenary (P&G), and Fragmented.",
      whenToDrop: "Challenging Western commission/pay theories when applied to loyal Sri Lankan teams."
    },
    {
      name: "Straus et al. (2011) & CIHR",
      whatTheySaid: "Built the Two-Loop Knowledge Translation Model linking Academic Inquiry (RQs → Journals) and Practice Action (Contextualize → Act → Impact Feedback) via SLJM and dialogues.",
      whenToDrop: "Showing how MBA research creates both operational KPI wins and rigorous local scholarship."
    },
    {
      name: "Diana Ridley (2012) & Booth et al. (2008)",
      whatTheySaid: "Ridley (p. 2) set the 5 Literature Review functions (map, 4 gaps, model, methods, Ch. 5 discussion); Booth, Colomb & Williams (2008) framed the 3-step Topic-Question-Rationale funnel.",
      whenToDrop: "Structuring a DV-first Literature Review (with Johnson 2008 connectors) or Problem Statement intro."
    },
    {
      name: "Mark Saunders et al. (2015)",
      whatTheySaid: "Built the Research Onion (inverted by RB from data/strategy outward to philosophy), putting Validity in outer design (πr²h) and Reliability in inner execution (h).",
      whenToDrop: "Justifying Quant/Qual strategy selection or separating Validity from Reliability in Q4."
    },
    {
      name: "Amy C. Edmondson (2019)",
      whatTheySaid: "Built The Fearless Organization (on Goffman's 85% silence & Deming) around a 3-step Psychological Safety toolkit: Set the Stage, Invite Participation, Respond Productively.",
      whenToDrop: "Explaining fake 5/5 Likert praise, local Trust ≈ 3.0, Columbia/Dieselgate silence, or lekgotla/Braintrust fixes."
    },
    {
      name: "George Herbert Mead & Robert Putnam",
      whatTheySaid: "Mead split Symbolic Interactionism into 'I' (authentic self) vs. 'Me' (conformity); Putnam proved Social Capital networks build collective trust (alongside Bourdieu's Cultural Capital).",
      whenToDrop: "Testing whether top-down PowerPoint fixes trigger fake 'Me' compliance or genuine sensemaking."
    },
    {
      name: "Cole Nussbaumer Knaflic (2020/2022)",
      whatTheySaid: "Storytelling with Data 6 steps: Understand Context (Duarte's 2010 1-sentence Big Idea + Storyboarding), Choose Visual, Cut Clutter, Focus Attention, Design, Tell a Story.",
      whenToDrop: "Converting NDA Plant SPSS tables into a one-page clutter-free COO action pitch."
    },
    {
      name: "De Frutos-Belizón et al. (2019)",
      whatTheySaid: "Defined the academic-practice 'Valley of Death' (Lost Before vs. Lost In Translation) across Kieser & Leiner silos, Mode 1.5 translation, and Mode 2 Co-Production (Tranfield & Starkey, 1998).",
      whenToDrop: "Explaining how PIM MSRP projects bridge professor rigor and Sri Lankan CEO urgency."
    },
    {
      name: "Mark J. Ahn & Larry W. Ettner (2014)",
      whatTheySaid: "Coded Virgil's The Aeneid into 8 leadership values across 13 US CEOs (card ranks, Kruskal-Wallis) and 137 MBAs (t-tests), placing Integrity first yet exposing n < 30 and Ordinal bias.",
      whenToDrop: "Running Dr. RB's 16-Point Article Critique in Session 10 synthesis and upgrade questions."
    }
  ],

  exclusions: [
    {
      topic: "Formal Research Ethics & Consent Forms (Slide 8, S1)",
      rule: "Explicitly excluded by Dr. RB—skip memorizing ethics checklists and consent templates; just note building warm rapport before asking permission to record FGDs."
    },
    {
      topic: "Ontology, Epistemology, Axiology Definitions & Pragmatism (S8)",
      rule: "Confirmed NOT tested on the MBA 511 final—know Positivism (Quant/Deductive) vs. Constructivism (Qual/Inductive) in practice, and skip philosophical definitions."
    },
    {
      topic: "Manual Mean, Variance (n−1), SD Math & SPSS Syntax (S8 & S9)",
      rule: "ZERO hand arithmetic and ZERO SPSS coding/syntax on the exam—focus 100% on executive table interpretation (α ≥ 0.70, p < 0.05, r vs. β, R² = 0.300) and Monday actions."
    },
    {
      topic: "Rote Definitions in Q4 ('36 → 5') & Theory Recall in SD's 20-Mark Q",
      rule: "Dr. RB awards ZERO marks for defining any of the ~36 terms (show HOW a manager applies 5 of them!), and Dr. SD waives theory-name recall on her Conceptualisation diagram."
    },
    {
      topic: "Dictionaries, Blogs, 'Emerald Journal', Bullets & Self-Made Items (S3–S4)",
      rule: "Dr. SD strictly bans dictionary definitions, blogs/predatory outlets, bullet points in reports, calling Emerald a journal (it is a PUBLISHER!), and inventing quantitative survey items."
    },
    {
      topic: "'Raise Salaries / Hire 10 Staff / Do More Research' & 'Qual Correlation'",
      rule: "Both examiners penalize lazy budget wishes in Skills Projects, ending SPSS answers with 'do more research', and using 'correlation' in qualitative work (write 'pattern/relationship' instead)."
    }
  ]
};
