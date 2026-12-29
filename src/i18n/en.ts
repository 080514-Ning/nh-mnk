import type { TranslationBundle } from './types';

export const EN_TRANSLATION: TranslationBundle = {
    brandTitle: 'NH MNK',
    brandSubtitle: 'Medical Normal Knowledge Atlas',
    langToggle: '中文',
    themeAutoHint: 'Toggle Light / Dark',
    localOnline: 'Local Assistant · SQLite',
    localOffline: 'Static Mode · Browser Storage',
    rebuildModel: 'Rebuild via Blender',
    rebuilding: 'Running Blender...',
    resetDefaults: 'Reset Homeostasis',
    toggleLabels: 'Callouts',
    toggleMotion: 'Pause / Play',
    tabs: {
      mechanism: 'Mechanism',
      sandbox: 'Sandbox',
      clinical: 'Signs & Action',
    },
    alveolusModes: {
      guided: 'Guided Demo',
      causalLab: 'Causal Lab',
    },
    guidedUi: {
      prev: 'Prev',
      next: 'Next',
      autoPlay: 'Auto Tour',
      pausePlay: 'Pause Tour',
      stepOf: 'Step {current} / {total}',
      focusPart: 'Focused Structure',
      compareNormal: 'Normal 0.5 μm',
      compareEdema: 'Edema 2.3 μm',
      tryItHint: 'Open Causal Lab to Experiment →',
      causalTakeawayLabel: 'Everyday Action Takeaway',
    },
    causalSectionLabels: {
      cause: 'Cause · Physiological Input',
      evidence: 'Evidence · Live Telemetry & Curve',
      effectAndAction: 'Effect & Action · Signs to Deductions',
      notesDrawerToggle: 'Study Notes & Snapshots',
    },
    alveolusFlow: {
      stepShortLabels: ['Ventilate', 'Barrier', 'O₂ Load', 'CO₂ Out', 'Outcome'],
      causeTag: 'Cause · Adjust',
      evidenceTag: 'Evidence · Live',
      outcomeTitle: 'Visible Signs & Action Plan',
      outcomeSubtitle: 'Synthesizes your adjusted parameters from Steps 01–04 into outward clinical signs and actionable strategies',
      diffusionRateLabel: 'Relative Diffusion Flux',
      co2ClearanceLabel: 'CO₂ Clearance Rate',
      transitTimeLabel: 'RBC Transit Time',
      viewOutcomeCta: 'Go to Step 05: Signs & Action →',
    },
    nephronFlow: {
      stepShortLabels: ['Pressure', 'Filter', 'Reclaim', 'Threshold', 'Outcome'],
      outcomeSubtitle: 'Synthesizes your pressure, oncotic, and glucose parameters from Steps 01–04 into visible signs and actions',
      filteredLoadLabel: 'Filtered Glucose',
      reabsorbedLabel: 'SGLT2 Reabsorbed',
      formulaHint: 'NFP = PGC − (PBS 15 + πGC)',
      normal55: 'Normal 55',
      high66: 'High BP 66',
      low44: 'Low Perf. 44',
      normalProtein: 'Normal 30',
      lowProtein: 'Low Albumin 21',
      normalGlucose: 'Normal 5.2',
      preGlucose: 'Alert 8.6',
      hypoGlucose: 'Hypo 3.1',
      diabetesGlucose: 'Diabetes 15.8',
    },
    stomachFlow: {
      stepShortLabels: ['Acid', 'Mucus', 'LES Valve', 'Posture', 'Outcome'],
      outcomeSubtitle: 'Synthesizes your acid, mucus, LES tone, and posture settings from Steps 01–04 into signs and actions',
      normalAcid: 'Normal 4.0',
      highAcid: 'High Acid 8.2',
      healthyMucus: 'Intact 92%',
      nsaidMucus: 'Fasted NSAID 32%',
      normalLes: 'Closed 20',
      relaxedLes: 'Relaxed 9',
      nightReflux: 'Night Flat Reflux',
      leftRelief: 'Left-Side Relief',
    },
    heartFlow: {
      stepShortLabels: ['Valves', 'Diastole', 'Plaque', 'Balance', 'Outcome'],
      outcomeSubtitle: 'Synthesizes your heart rate, blood pressure, and coronary stenosis from Steps 01–04 into ischemia signs and actions',
      diastolicWindowLabel: 'Diastolic Window',
      cppLabel: 'Coronary Perfusion CPP',
      supplyLabel: 'Coronary Supply',
      demandLabel: 'Myocardial Demand',
      normalHr: 'Rest 72',
      fastHr: 'Fast 145',
      cleanVessel: 'Clear 0%',
      plaque68: 'Plaque 68%',
      plaque86: 'Critical 86%',
      restBp: 'Normal 118/76',
      highBp: 'High 168/98',
    },
    skinFlow: {
      stepShortLabels: ['Set Point', 'Vessels', 'Evaporation', 'Balance', 'Outcome'],
      outcomeSubtitle: 'Synthesizes hypothalamic set point, core temp, and ambient heat/humidity from Steps 01–04 to contrast Fever vs Heatstroke',
      tempErrorLabel: 'Temp Error (Core − Set)',
      skinTempLabel: 'Skin Surface Temp',
      evapEffLabel: 'Evap Efficiency',
      evapPowerLabel: 'Evap Cooling Power',
      netHeatLabel: 'Net Heat Balance',
      normalTemp: 'Normal 37.0°C',
      feverSet39: 'Fever Chill',
      feverBreak: 'Fever Break',
      dryAir: 'Dry 45% RH',
      muggyAir: 'Muggy 86% RH',
      hotAmbient: 'Hot 38°C',
    },
    earFlow: {
      stepShortLabels: ['Gyroscope', 'Dislodge', 'False Spin', 'Epley', 'Outcome'],
      outcomeSubtitle: 'Synthesizes otolith burden, head pitch, and Epley reset stage from Steps 01–04 to distinguish benign BPPV from central stroke',
      stonePosLabel: 'Canal Stone Pos',
      cupulaLabel: 'Cupula Bend',
      vertigoLabel: 'Vertigo Level',
      durationLabel: 'Attack Duration',
      nystagmusLabel: 'Nystagmus Rate',
      healthySwayLabel: 'Rotation Sense',
      playEpleySequence: 'Play 4-Step Epley',
      clearUtricle: 'Anchored 0%',
      dislodge75: 'Dislodged 75%',
      uprightStill: 'Upright 0°',
      bedRoll108: 'Bed Roll 108°',
      slowTurn: 'Slow Turn',
      fastTurn: 'Sudden Roll',
    },
    autoDemoCaptions: {
      alveolus: [
        'Demo: Lowering ventilation drops alveolar PO₂ at the source',
        'Demo: Blood-gas barrier swells 0.5 → 2.4 μm (pulmonary edema), slashing O₂ flux',
        'Demo: Sweeping capillary blood flow along the live oxyhemoglobin S-curve',
        'Demo: Hypoventilation traps CO₂ and stalls reverse clearance',
        'Demo: Synthesizing pulmonary edema signs, deductions & red flags',
      ],
      nephron: [
        'Demo: Glomerular hydrostatic pressure PGC shifts net filtration & GFR',
        'Demo: Hypoalbuminemia lowers oncotic pull across the Starling balance',
        'Demo: Plasma glucose climbs to 9.4 mmol/L—SGLT2 nears saturation',
        'Demo: Glucose breaches 10 mmol/L threshold—glycosuria & osmotic diuresis begin',
        'Demo: Synthesizing diabetic polyuria-thirst loop & actionable care',
      ],
      stomach: [
        'Demo: Fasting acid surge drives luminal gastric pH toward 1.4',
        'Demo: Fasted NSAIDs erode the mucus-bicarbonate shield, inflaming rugae',
        'Demo: Heavy fatty meals & alcohol relax the LES anti-reflux valve',
        'Demo: Flat/right lying floods the LES → switching to left side traps acid',
        'Demo: Synthesizing nocturnal reflux signs & left-side mechanical relief',
      ],
      heart: [
        'Demo: Heart rate races to 145 bpm, squeezing the diastolic filling window',
        'Demo: Lower diastolic BP weakens coronary perfusion pressure (CPP)',
        'Demo: LAD atherosclerotic plaque grows to 78%, choking Poiseuille flow',
        'Demo: High demand meets severe stenosis—distal myocardium turns ischemic',
        'Demo: Synthesizing exertional angina signs, red flags & emergency rules',
      ],
      skin: [
        'Demo: Infection raises set point to 39.2°C—vessels constrict, chills & goosebumps rise',
        'Demo: Set point drops back—skin capillaries dilate wide & sweating sheds heat',
        'Demo: 37°C heat + 88% humidity traps sweat beads at pores as evaporation fails',
        'Demo: Core temperature surges past 40.3°C with positive net heat—heatstroke zone',
        'Demo: Contrasting Fever vs Heatstroke & rapid physical cooling priorities',
      ],
      ear: [
        'Demo: Healthy gyroscope—fluid lags briefly during turns and stops instantly when you stop',
        'Demo: Loose calcium carbonate otoliths peel off the utricle into the posterior canal',
        'Demo: Bed roll slides stones like a piston, bending the cupula (+30°) into 84% false spin',
        'Demo: 4-step Epley maneuver rolls stones over the common crus back into the utricle (0% vertigo)',
        'Demo: Synthesizing BPPV signs, BE FAST stroke screen & Epley action plan',
      ],
      eye: [
        'Demo: Ciliary body secretes aqueous humor through pupil into anterior chamber & trabecular drain',
        'Demo: Dark room dilates the pupil, bunching iris tissue against a shallow anterior angle',
        'Demo: Closed angle chokes outflow—Goldmann IOP spikes past 50 mmHg',
        'Demo: Sustained high IOP compresses the optic nerve head, sparking halos & nausea',
        'Demo: Synthesizing acute angle-closure emergency flags & ambient-light habits',
      ],
      liver: [
        'Demo: Portal venous blood flows radially through sinusoids toward CYP2E1-rich Zone 3',
        'Demo: ALDH2 deficiency traps toxic acetaldehyde—triggering Asian flush & tachycardia',
        'Demo: Acetaminophen overdose + alcohol + fasting rapidly exhaust the Zone 3 GSH shield',
        'Demo: Depleted GSH lets NAPQI spill onto pericentral hepatocytes, driving Zone 3 necrosis',
        'Demo: Synthesizing alcohol flush truth & hidden cold-medicine stacking dangers',
      ],
      brain: [
        'Demo: Rigid skull enforces Monro-Kellie conservation across brain, blood & CSF',
        'Demo: Early epidural bleed squeezes out CSF—creating a deceptively calm Lucid Interval',
        'Demo: Above ~48 mL, CSF buffer runs dry and ICP surges exponentially with midline shift',
        'Demo: Critical ICP compresses the brainstem—driving vomiting, drowsiness & blown pupil',
        'Demo: Synthesizing 24–48h head-injury watch rules & herniation emergency flags',
      ],
      immune: [
        'Demo: Allergen cross-links IgE on mast cells—detonating rapid histamine degranulation beside laryngeal vessels',
        'Demo: Histamine dilates systemic arterioles & opens capillary gaps—crashing blood pressure into distributive shock',
        'Demo: Leaked plasma swells loose vocal-fold submucosa—crushing glottic patency via 1/r⁴ resistance into stridor',
        'Demo: Outer-thigh IM epinephrine (0.3 mg) restores MAP & decongests the larynx via α₁ while β₂ opens bronchi',
        'Demo: Synthesizing stridor/hoarseness red flags, immediate IM epinephrine & ER monitoring for biphasic rebound',
      ],
      airway: [
        'Demo: Pharyngeal crossroads—epiglottis folds down tightly during swallowing to shield the trachea',
        'Demo: Glottic choking—drinking water or upright back-slapping wedges the bolus deeper',
        'Demo: Crucial triage line—if the person can cough loudly, do not slap; encourage forceful coughing',
        'Demo: Silent complete choking—inward-upward abdominal thrusts lift the diaphragm, turning lungs into a Boyle’s Law air-cannon',
        'Demo: Synthesizing cough vs. silent choking rules, Heimlich landmarks & infant/pregnant/CPR red flags',
      ],
      vein: [
        'Demo: Calf muscle pump squeezes deep veins while one-way bicuspid valves prevent gravity reflux',
        'Demo: Hours of motionless sitting stall the calf pump, creating hypoxic stasis inside valve sinuses',
        'Demo: Fibrin & red cells weave a deep venous clot (DVT), obstructing outflow and swelling one calf',
        'Demo: Heat or massage shears the fragile clot free—sending an embolus straight toward the lungs',
        'Demo: Synthesizing hourly ankle pumps, DVT recognition & zero-massage pulmonary embolism rules',
      ],
      spine: [
        'Demo: Concentric annulus rings wrap the hydrated nucleus, exchanging nutrients via the endplate sponge effect',
        'Demo: Slouching and straight-leg bending wedge L4 anteriorly, spiking disc pressure and stalling sponge flow',
        'Demo: Anterior compression squeezes nucleus gel toward the thinner posterolateral annulus beside the narrow PLL',
        'Demo: Extruded nucleus presses on the exiting nerve root & DRG—triggering electric sciatica down the leg',
        'Demo: Comparing straight-leg lifting vs hip-hinge squatting, daily disc care & cauda equina red flags',
      ],
      tumor: [
        'Demo: Orderly single-layer epithelium renewing calmly under p53 DNA repair & apoptosis checkpoints',
        'Demo: Accumulated mutations disable p53 brakes—enlarged dark nuclei pile upward (Carcinoma in Situ) while the golden basement membrane holds',
        'Demo: Tumor cells secrete MMP enzymes to breach the basement membrane, hijack capillaries via VEGF sprouts, and enter circulation',
        'Demo: Surface PD-L1 masquerades as an immune "self pass", exhausting patrolling CD8+ T cells so tumor expansion accelerates',
        'Demo: Synthesizing the basement membrane divide, 5-year survival cliff, nodule/marker myths & risk-stratified screening standards',
      ],
      tooth: [
        'Demo: Plaque acids drop enamel surface pH below the 5.5 critical threshold, dissolving calcium and phosphate minerals',
        'Demo: All-day sweet sipping locks the Stephan pH curve below 5.5 in a sawtooth acid bath with zero remineralization time',
        'Demo: Brännström hydrodynamic theory—ice water drives rapid fluid flow inside exposed dentin tubules, tugging pulp nerves',
        'Demo: Daily flossing + low-rinse fluoride builds a tough fluorapatite shield, contrasted against high-pressure acute pulpitis',
        'Demo: Synthesizing Stephan acid exposure, tubule fluid sensitivity, and pulpitis red flags into actionable dental habits',
      ],
      thyroid: [
        'Demo: Butterfly thyroid wraps the trachea; magnified follicular cells trap iodine into golden colloid stores',
        'Demo: T3/T4 acts as every cell’s metabolic throttle—driving basal heat, heart rate & sympathetic tone',
        'Demo: Pituitary TSH reverses via log-linear negative feedback—surging high in hypothyroidism and dropping near zero in hyperthyroidism',
        'Demo: Uncontrolled hyperthyroidism plus acute stress triggers thyroid storm; a simple thyroid panel clarifies confusing mood & weight signs',
        'Demo: Synthesizing inverse TSH lab logic, daily symptom clues & thyroid storm emergency red flags',
      ],
      gallbladder: [
        'Demo: The liver produces dilute bile continuously while the pear-shaped gallbladder reabsorbs water to concentrate it 5–10×',
        'Demo: Modest dietary fat in the duodenum triggers CCK—contracting the gallbladder and relaxing the Sphincter of Oddi to emulsify fats',
        'Demo: Skipping breakfast or zero-fat fasting >12–16h over-concentrates stagnant bile past CSI >1.0, precipitating cholesterol gallstones',
        'Demo: A greasy feast drives forceful CCK spasm that impacts a stone in the narrow cystic neck (biliary colic / Murphy sign); fever + chills + jaundice signals ER cholangitis',
        'Demo: Synthesizing breakfast/healthy-fat protection, supersaturation stone formation, colic triage & Charcot triad ER red flags',
      ],
      pancreas: [
        'Demo: Pancreatic head-body-tail cutaway reveals 98% exocrine acini alongside magnified 2% Islet beta cells unlocking GLUT4 doors with insulin',
        'Demo: High-GI refined carbs spike blood sugar vertically and trigger insulin overshoot—causing food coma, reactive dips & chronic insulin resistance',
        'Demo: Potent exocrine digestive enzymes travel locked as inactive zymogens down the Wirsung duct, unlocking only past the Ampulla of Vater',
        'Demo: Binge high-fat meals + alcohol trigger Oddi spasm or gallstone impaction at the Ampulla of Vater—activating trypsin prematurely to digest the gland itself',
        'Demo: Synthesizing veggie-first eating + 15-min post-meal walks and acute pancreatitis ER red flags',
      ],
      pelvis_male: [
        'Demo: High-attachment bell-clapper tunica leaves the testis suspended freely on its sole vascular spermatic cord',
        'Demo: Cremasteric spasm twists the cord—collapsing thin pampiniform veins first and spiking intratesticular pressure',
        'Demo: Rotation past 360° cuts off testicular arterial flow, turning parenchyma cyanotic with absent Doppler signal',
        'Demo: Tracking the 6-hour golden salvage window—early surgical detorsion saves 90–100%, waiting till morning risks necrosis',
        'Demo: Synthesizing torsion vs epididymitis signs, unrelieved pain red flags & urgent color Doppler protocol',
      ],
      pelvis_female: [
        'Demo: Post-ovulatory corpus luteum (Days 18–26) grows a dense network of fragile, thin-walled neo-capillaries',
        'Demo: Late-luteal exertion or pelvic impact tears the tense luteal capsule, sparking active intraperitoneal hemorrhage',
        'Demo: Free blood pools by gravity in the Pouch of Douglas right against the rectum—explaining urgent rectal fullness',
        'Demo: Painkillers mask pain while Shock Index climbs; ER pelvic ultrasound + hCG simultaneously rule out ectopic pregnancy',
        'Demo: Synthesizing tearing unilateral pain, rectal fullness/dizziness red flags & urgent ER ultrasound workflow',
      ],
      knee: [
        "Showing: Smooth femoral/tibial hyaline cartilage, C-shaped wedge menisci & criss-crossing cruciate ligaments in balanced shock absorption",
        "Showing: Repeated deep squats/stair impact spiking contact stress, compressing menisci & thinning hyaline cartilage",
        "Showing: Serum uric acid crossing the 420 μmol/L solubility line into supersaturation, precipitating needle-like MSU crystals along the synovium",
        "Showing: MSU needles triggering acute synovial hyperemia & fluid effusion; quadriceps support, hydration & warmth blunt both triggers",
        "Showing: Joint-protection habits, 420 μmol/L urate threshold, common myths & red flags for septic arthritis or mechanical locking",
      ],
      colon: [
        "Showing: ~1500 mL/day liquid chyme enters the cecum; haustral segments actively absorb Na+ and ~1350 mL water to form soft Bristol-4 stool",
        "Showing: Dietary fiber reaches the colon undigested, feeding commensal microbiota to produce butyrate (SCFA) that fuels crypts and thickens the dual mucus barrier",
        "Showing: Transit time governs water absorption—too slow (>65 h) over-dries stool into hard constipation; too fast (<10 h) causes watery diarrhea & fluid loss",
        "Showing: Chronic mucosal risk & low fiber promote adenomatous polyps, yet progression to cancer typically takes 5–10 years—making age-45+ colonoscopy uniquely high-value",
        "Showing: Summary of high-fiber hydration balance, constipation vs diarrhea mechanics, age-45+ colonoscopy screening window, and hematochezia/bowel-change red flags",
      ],
      sinus: [
        "Showing: Three scrolled turbinates warm & humidify inspired air via venous erectile tissue while anterior septal Kiesselbach vessels sit thinly exposed",
        "Showing: Magnified respiratory mucociliary escalator beating at 12–15 Hz in the watery sol layer to sweep trapped pollen uphill against gravity",
        "Showing: Narrow 2–4 mm Ostiomeatal Complex (OMC) obeying Poiseuille's r⁴ law—modest mucosal edema triggers an abrupt drainage cliff and maxillary fluid stasis",
        "Showing: Posterior nasopharyngeal Eustachian tube opening—why forceful bilateral nose blowing risks middle-ear reflux vs. gentle open-mouth 37°C isotonic saline care",
        "Showing: Synthesis of allergic congestion, dry-air ciliary slowdown, ostium blockage pressure, safe saline technique, and urgent red flags",
      ],
      bladder: [
        "Step 1 inspects baseline bladder storage: interlaced detrusor fibers and 3D mucosal rugae maintain a flat Laplace compliance plateau across 100–380 mL, with the smooth trigone framing both anti-reflux ureteral orifices.",
        "Step 2 reduces daily water intake: urine osmolality rises past 950 mOsm/kg, amber concentration deepens, and polyhedral calcium oxalate micro-crystals nucleate across the floor.",
        "Step 3 combines prolonged holding and bacterial load: volume crosses the 400 mL cystometrogram knee, residual urine accumulates, and washout failure triggers ascending trigone irritation.",
        "Step 4 enters the emergency obstruction state: the spiculated calculus wedges into the internal urethral orifice, driving pressure spikes, retention, and ascending reflux red flags.",
        "Synthesize the current physiological outcome, evidence-based self-care boundaries, common myths, and urgent red flags."
      ],
      bone: [
        "[1/4 Robust Remodeling] Inspect the proximal femur cutaway: Wolff compressive and tensile trabeculae interlock cleanly, osteoclasts and osteoblasts stay balanced, and T-score is normal.",
        "[2/4 Sedentary & Low VitD] Lower mechanical load and calcium/VitD supply: secondary PTH pushes net remodeling negative, pulling T-score into the -1.0..-2.5 osteopenia band.",
        "[3/4 Postmenopausal Osteoporosis] Raise osteoclast imbalance: resorption lacunae expand, fragile transverse struts thin and fade, T-score crosses -2.5 SD, and strength drops quadratically.",
        "[4/4 Severe Fragility] Unloading, mineral depletion, and hyper-resorption hollow the spongy core below 30% compressive strength—highlighting fall protection and timely DXA care.",
        "Synthesize the current physiological outcome, evidence-based self-care boundaries, common myths, and urgent red flags."
      ],
      muscle: [
        "Start with the telescoping architecture: from epimysium and fascicles out to a single myofibril, sculpted dark A-bands and recessed light I-bands reveal the sliding-filament engine.",
        "Raise eccentric load: downhill running or heavy slow lowering shears sarcomere Z-lines into jagged microtears, driving the 24–72 h DOMS curve peak—independent of lactic acid.",
        "Drop hydration and electrolyte reserve: spinal alpha-motor firing surges at the neuromuscular junction (NMJ), locking fascicles into painful neurogenic cramping.",
        "Now increase acute care mistakes: comparing the solid vs. dashed curve shows how early heat or vigorous rubbing multiplies microvascular edema and drags out recovery—demonstrating why PEACE & LOVE bans aggressive early massage.",
        "Synthesize the current physiological outcome, evidence-based self-care boundaries, common myths, and urgent red flags."
      ],
    },
    challengeUi: {
      buttonLabel: 'Clinical Quiz',
      closeLabel: 'Back to 5-Step Flow',
      correctBadge: '✓ Sound Judgment',
      wrongBadge: '✕ Common Pitfall',
      nextQuestion: 'Next Scenario',
      verify3dHint: '3D viewport updated automatically to prove the physiology visually',
    },
    aiUi: {
      askTooltip: '✦ Explain Term',
      panelTitle: 'Instant Term & Formula Explainer',
      settingsTitle: 'AI Explainer Settings',
      askPlaceholder: 'Ask a quick follow-up question...',
      sendBtn: 'Ask',
      offlineBadge: 'Offline Medical Glossary · Configure Gemini in Settings',
      liveBadge: 'Live AI Explainer',
      configBtn: 'AI Settings',
    },
    eyeFlow: {
      stepShortLabels: ['Aqueous', 'Dark Pupil', 'Angle Lock', 'Optic Load', 'Outcome'],
      outcomeSubtitle: 'Synthesizes ambient light, angle width, and aqueous production from Steps 01–04 to evaluate angle-closure glaucoma risk',
      pupilLabel: 'Pupil Diameter',
      angleLabel: 'Effective Angle',
      outflowLabel: 'Trabecular Outflow',
      iopLabel: 'Intraocular IOP',
      opticStressLabel: 'Optic Nerve Stress',
      brightRoom: 'Lit Room 75%',
      darkRoom: 'Pitch Dark 4%',
      wideAngle: 'Wide Angle 34°',
      narrowAngle: 'Narrow Angle 13°',
      normalProd: 'Normal 1.0×',
      highProd: 'High Flow 1.4×',
    },
    liverFlow: {
      stepShortLabels: ['Lobule', 'Flush', 'GSH Shield', 'Zone 3', 'Outcome'],
      outcomeSubtitle: 'Synthesizes alcohol intake, ALDH2 status, acetaminophen dose, and fasting hours from Steps 01–04 into liver toxicity guidance',
      acetaldehydeLabel: 'Acetaldehyde Load',
      gshLabel: 'GSH Reserve',
      napqiLabel: 'NAPQI Overflow',
      necrosisLabel: 'Zone 3 Injury Risk',
      noAlcohol: '0 Drinks',
      heavyDrink: '4 Drinks',
      aldhNormal: 'Normal ALDH2',
      aldhDeficient: 'ALDH2 Deficient (Flush)',
      safeDose: 'Safe 1000 mg',
      overdoseDose: 'Stacked 4800 mg',
      fedState: 'Fed 4h',
      fastedState: 'Fasted 16h',
    },
    brainFlow: {
      stepShortLabels: ['Rigid Box', 'Lucid Trap', 'ICP Cliff', 'Herniation', 'Outcome'],
      outcomeSubtitle: 'Synthesizes hematoma volume, bleed rate, and head elevation from Steps 01–04 into lucid-interval watch & emergency actions',
      csfBufferLabel: 'CSF Buffer Left',
      icpLabel: 'Intracranial ICP',
      cppLabel: 'Perfusion CPP',
      midlineShiftLabel: 'Midline Shift',
      herniationLabel: 'Herniation Risk',
      noBleed: 'No Bleed 0 mL',
      lucidBleed: 'Lucid Trap 34 mL',
      cliffBleed: 'Cliff 84 mL',
      flatHead: 'Flat 0°',
      elevated30: 'Elevated 30°',
    },
    immuneFlow: {
      stepShortLabels: ['Degranulation', 'Vessel Leak', 'Airway Edema', 'IM Epinephrine', 'Outcome'],
      outcomeSubtitle: 'Evaluating shock & airway suffocation risk from your Step 01–04 allergen load, elapsed time & IM epinephrine dose',
      histamineLabel: 'Histamine Burst',
      mapLabel: 'Mean Arterial BP',
      edemaLabel: 'Laryngeal Swelling',
      airwayLabel: 'Glottic Patency',
      resistanceLabel: 'Airway Resistance',
      riskLabel: 'Anaphylaxis Risk',
      noAllergenBtn: 'No Trigger 0%',
      peanutBurstBtn: 'Peanut / Shellfish 88%',
      earlyMinBtn: 'Early 2 min',
      peakMinBtn: 'Rapid Peak 14 min',
      noEpiBtn: 'No Epinephrine 0 mg',
      imEpiBtn: 'Thigh IM 0.3 mg',
    },
    airwayFlow: {
      stepShortLabels: ['Epiglottis', 'Water Trap', 'Loud Cough', 'Air Cannon', 'Outcome'],
      outcomeSubtitle: 'Synthesizes swallow reflex, glottic obstruction, bystander action, and thrust force from Steps 01–04 into safe choking triage',
      epiglottisSealLabel: 'Epiglottis Closure',
      obstructionLabel: 'Effective Blockage',
      airflowLabel: 'Airflow Left',
      pressureLabel: 'Subglottic Pressure',
      diaphragmLiftLabel: 'Diaphragm Lift',
      expulsionLabel: 'Expulsion Odds',
      openBreathing: 'Open Breathing 0%',
      safeSwallow: 'Swallow Sealed 92%',
      partialCough: 'Encourage Coughing',
      waterSlapTrap: 'Drink Water / Slap',
      silentChoking: 'Silent Blockage',
      heimlichBlast: 'Heimlich Thrust',
    },
    veinFlow: {
      stepShortLabels: ['Calf Pump', 'Sit Stasis', 'DVT Clot', 'No Massage', 'Outcome'],
      outcomeSubtitle: 'Synthesizes motionless sitting hours, hourly ankle pumps, and massage/heat shear from Steps 01–04 into DVT & PE guidance',
      velocityLabel: 'Deep Vein Velocity',
      pressureLabel: 'Ankle Venous Press.',
      occlusionLabel: 'Clot Occlusion',
      swellingLabel: 'Calf Swelling Diff',
      peRiskLabel: 'PE Embolism Risk',
      activePumpBtn: '25 Ankle Pumps/hr',
      immobileSitBtn: 'Motionless 0/hr',
      shortSitBtn: 'Brief Sit 1h',
      longFlightBtn: 'Long Flight 8.5h',
      noMassageBtn: 'Rest & Scan 0%',
      massageHeatBtn: 'Massage / Heat 78%',
    },
    spineFlow: {
      stepShortLabels: ['Sponge Disc', 'Slouch Wedge', 'Post. Bulge', 'Nerve Root', 'Outcome'],
      outcomeSubtitle: 'Synthesizes lumbar flexion, handheld load, and hip-hinge protection from Steps 01–04 into disc-pressure & sciatica guidance',
      pressureLabel: 'L4–L5 Disc Pressure',
      spongeLabel: 'Sponge Nutrition',
      bulgeLabel: 'Posterolateral Bulge',
      nerveLabel: 'Nerve Impingement',
      neutralPostureBtn: 'Neutral 0°',
      geyouSlouchBtn: 'Slouch 32°',
      straightBendBtn: 'Straight Bend 52°',
      hipHingeBtn: 'Hip-Hinge 92%',
      lightLoadBtn: '0 kg Load',
      heavyBoxBtn: '20 kg Box',
    },
    tumorFlow: {
      stepShortLabels: ['Order & p53', 'Membrane Line', 'MMP & VEGF', 'PD-L1 Escape', 'Screening'],
      outcomeSubtitle: 'Synthesizes mutation load, basement membrane integrity, and immune escape into survival windows plus an evidence-based screening reference table',
      bmIntegrityLabel: 'Membrane Integrity',
      survivalLabel: '5-Yr Survival Window',
      angioLabel: 'VEGF Angiogenesis',
      immuneLabel: 'T-Cell Clearance',
      metastasisLabel: 'Metastasis Risk',
      orderlyBtn: 'Orderly 12%',
      atypiaBtn: 'p53 Off 60%',
      intactBmBtn: 'CIS · Intact Line',
      breachBmBtn: 'MMP Breach',
      lowVegfBtn: 'Quiescent Vessels',
      highVegfBtn: 'VEGF Hijack & Spread',
      activeTcellBtn: 'Active T-Cell Patrol',
      pdl1EscapeBtn: 'PD-L1 Immune Cloak',
      screeningTitle: 'Risk-Stratified Gold-Standard Screening Table',
      screeningSubtitle: 'Strictly matched to starting age & risk criteria—avoid unindicated over-screening in healthy young adults',
      screeningColCancer: 'Cancer',
      screeningColMethod: 'Gold Standard',
      screeningColWho: 'Starting Age & High-Risk Criteria',
      screeningRows: [
        {
          cancer: 'Lung',
          method: 'Low-Dose Chest CT (LDCT)',
          criteria: 'Age 45–50+ with heavy smoking (≥20 pack-yrs), prolonged secondhand/occupational exposure, or 1st-degree family history',
        },
        {
          cancer: 'Gastric / Colorectal',
          method: 'Gastroscopy / Colonoscopy',
          criteria: 'Average risk starting age 40–45; earlier if family history, rectal bleeding, H. pylori infection, or high-salt pickled diet',
        },
        {
          cancer: 'Cervical',
          method: 'HPV Testing + TCT Cytology',
          criteria: 'Sexually active women starting age 25–30 per guidelines, paired with age-appropriate HPV vaccination',
        },
        {
          cancer: 'Breast',
          method: 'Breast Ultrasound + Mammography',
          criteria: 'Average-risk women starting age 40 (ultrasound helpful in dense breasts); earlier evaluation for BRCA or early family history',
        },
        {
          cancer: 'Liver',
          method: 'Liver Ultrasound + AFP (q6mo)',
          criteria: 'Strictly high-risk groups ONLY (chronic HBV/HCV, cirrhosis, family history of HCC); healthy adults do not need routine AFP',
        },
      ],
      screeningGuardNote:
        'Anti-Over-Screening Principle: Young, asymptomatic adults without the risk factors above should NOT buy whole-body PET-CT or "20-item blood tumor-marker" packages. Smoking cessation, HBV/HPV vaccination, and H. pylori eradication deliver far greater protection.',
    },
    toothFlow: {
      stepShortLabels: ['pH 5.5 Acid', 'Sipping Trap', 'Tubule Fluid', 'Floss & Pulp', 'Outcome'],
      outcomeSubtitle: 'Synthesizes sugar intake frequency, flossing/fluoride care, and thermal load from Steps 01–04 into demineralization & pulpitis risk',
      plaquePhLabel: 'Min Plaque pH',
      criticalPhLabel: 'Critical pH',
      acidBathLabel: 'Daily Acid Bath',
      tubuleFlowLabel: 'Tubule Fluid Vel',
      pulpPressureLabel: 'Pulp Pressure',
      meals3Btn: '3 Meals Only',
      sipping11Btn: 'All-Day Sipping 11×',
      mildColdBtn: 'Resting 14%',
      iceWaterBtn: 'Ice Water 76%',
      noFlossBtn: 'Low Care 18%',
      flossFluorideBtn: 'Floss + Fluoride 84%',
    },
    thyroidFlow: {
      stepShortLabels: ['Follicle', 'Throttle', 'Inverse TSH', 'Storm & Lab', 'Outcome'],
      outcomeSubtitle: 'Synthesizes follicular drive, iodine supply, and sympathetic stress from Steps 01–04 into thyroid lab interpretation & care guidance',
      ft4Label: 'Free T4 (FT4)',
      ft3Label: 'Active Free T3',
      tshLabel: 'Pituitary TSH',
      bmrLabel: 'Basal Metabolic Rate',
      hrLabel: 'Resting Heart Rate',
      normalIodineBtn: 'Balanced Iodine 100%',
      lowIodineBtn: 'Severe Deficiency 30%',
      hypoDriveBtn: 'Hypothyroid (FT4↓ TSH↑)',
      normalDriveBtn: 'Euthyroid 50%',
      hyperDriveBtn: 'Hyperthyroid (FT4↑ TSH↓)',
      calmStressBtn: 'Calm Rest 15%',
      stormStressBtn: 'Infection / Stress 92%',
    },
    pancreasFlow: {
      stepShortLabels: ['Islet Key', 'Sugar Crash', 'Vater Lock', 'Self-Digest', 'Outcome'],
      outcomeSubtitle: 'Synthesizes meal glycemic load, peripheral insulin sensitivity, and binge fat/alcohol duct pressure from Steps 01–04 into metabolic & ER guidance',
      peakGlucoseLabel: 'Peak Post-Meal BG',
      nadirGlucoseLabel: '2.5h Nadir BG',
      insulinPeakLabel: 'Insulin Peak',
      homaIrLabel: 'Resistance HOMA-IR',
      ductPressureLabel: 'Wirsung Duct Press.',
      trypsinLabel: 'Trypsin Auto-Act.',
      lipaseLabel: 'Serum Lipase',
      veggieFirstBtn: 'Veggies First 36',
      highGiCarbBtn: 'High-GI Spike 92',
      walkSensitiveBtn: '15m Walk 95%',
      insulinResistBtn: 'Resistant 28%',
      safeExocrineBtn: 'Clear Duct 8%',
      bingeAlcoholBtn: 'Binge Blocked 94%',
    },
    pelvisMaleFlow: {
      stepShortLabels: ['Cord Stalk', 'Vein Choke', 'Artery Cut', '6h Window', 'Outcome'],
      outcomeSubtitle: 'Synthesizes spermatic cord rotation angle and delay hours from Steps 01–04 into arterial flow, Doppler signal, and testicular salvage rate',
      arterialFlowLabel: 'Arterial Perfusion',
      venousCongestionLabel: 'Venous Congestion',
      salvageRateLabel: 'Salvage Probability',
      dopplerLabel: 'Color Doppler Signal',
      dopplerNormal: 'Normal Flow',
      dopplerReduced: 'Sharply Reduced',
      dopplerAbsent: 'Absent Flow',
      normal0Btn: 'Untwisted 0°',
      twist180Btn: 'Early Twist 180°',
      twist360Btn: 'Full Cutoff 360°',
      twist540Btn: 'Severe 540°',
      golden3hBtn: 'Urgent ER 3.5h',
      delayed14hBtn: 'Waited 14h',
    },
    pelvisFemaleFlow: {
      stepShortLabels: ['Luteal Bed', 'Capsule Tear', 'Douglas Pool', 'ER Ultrasound', 'Outcome'],
      outcomeSubtitle: 'Synthesizes cycle day, intra-abdominal impact, and delay hours from Steps 01–04 into pelvic hemoperitoneum and shock risk',
      vascularityLabel: 'Luteal Vascularity',
      bleedRateLabel: 'Active Bleed Rate',
      hemoperitoneumLabel: 'Pelvic Blood Pool',
      shockIndexLabel: 'Shock Index (SI)',
      follicularBtn: 'Follicular Day 9',
      lutealPeakBtn: 'Luteal Peak Day 23',
      gentleImpactBtn: 'Routine 15%',
      sharpImpactBtn: 'Sharp Impact 78%',
      immediate0hBtn: 'Immediate ER 0.5h',
      maskedDelay6hBtn: 'Masked w/ Pills 6h',
    },
    kneeFlow: {
      stepShortLabels: ["Meniscus Pad", "Shear Load", "420 Crystals", "Effusion & Rehab", "Outcome"],
      outcomeSubtitle: "Synthesizes mechanical joint load, serum uric acid, and quadriceps/hydration/warmth support from Steps 01–04 into cartilage wear, crystal gout, and synovitis risk",
      contactStressLabel: "Contact Stress",
      cartilageLabel: "Cartilage Thickness",
      urateSatLabel: "Urate Saturation",
      effusionLabel: "Synovial Effusion",
      dailyWalkBtn: "Level Walk 32",
      deepSquatBtn: "Deep Squat 88",
      normalUaBtn: "Normal UA 340",
      highUaBtn: "Crystal Surge 580",
      strongRehabBtn: "Strong Quad 80%",
      weakColdBtn: "Weak / Cold 18%",
    },
    colonFlow: {
      stepShortLabels: ["Water Recovery", "SCFA Barrier", "Transit Balance", "Polyp Screen", "Outcomes"],
      outcomeSubtitle: "Based on your Steps 01–04 fiber intake, colonic transit speed, and mucosal risk load, review fluid balance, mucus integrity, and screening priority",
      waterReabsorbedLabel: "Water Reabsorbed",
      bristolLabel: "Bristol Stool Scale",
      butyrateLabel: "Butyrate (SCFA)",
      transitHoursLabel: "Transit Time",
      barrierLabel: "Mucus Barrier",
      polypRiskLabel: "Polyp Risk Score",
      highFiberBtn: "High Fiber 30g",
      lowFiberBtn: "Low Fiber 10g",
      optimalTransitBtn: "Optimal 52%",
      slowConstipBtn: "Sluggish 20%",
      fastDiarrheaBtn: "Rapid Rush 90%",
      lowPolypRiskBtn: "Low Risk 12%",
      highPolypRiskBtn: "High Load 86%",
    },
    sinusFlow: {
      stepShortLabels: ["Turbinates", "Cilia Sweep", "r⁴ OMC Cliff", "Safe Rinse", "Action"],
      outcomeSubtitle: "Evaluating ostium patency, nasal airflow resistance, ciliary beat frequency, and sinus pressure from your Steps 01–04 parameters",
      ostiumPatencyLabel: "OMC Ostium Patency",
      nasalResistanceLabel: "Nasal Resistance",
      ciliaryBeatLabel: "Ciliary Beat Freq",
      sinusPressureLabel: "Sinus Pressure",
      calmAirBtn: "Clear & Humid 15/20",
      pollenBurstBtn: "Pollen Load 78",
      dryColdAirBtn: "Dry Cold Air 86%",
      warmSalineBtn: "Saline Care 85%",
      noRinseBtn: "Low Moisture 10%",
      blockageBtn: "OMC Block 92/78",
    },
    bladderFlow: {
      "stepShortLabels": [
        "Compliance",
        "Crystals",
        "Washout",
        "Impaction",
        "Outcome & Action"
      ],
      "outcomeSubtitle": "Review physiological state, evidence-based self-care boundaries, and urgent red flags",
      "quickButtons": {
        "normal": "Reset Baseline",
        "low_water_crystals": "Low Water",
        "holding_uti": "Long Holding",
        "stone_obstruction": "Neck Impaction"
      }
    },
    boneFlow: {
      "stepShortLabels": [
        "Wolff Load",
        "Ca/VitD Axis",
        "BMU Balance",
        "Strength Cliff",
        "Outcome & Action"
      ],
      "outcomeSubtitle": "Inferred micro-architectural status and practical bone-protection priorities",
      "quickButtons": {
        "normal": "Restore Balanced Turnover",
        "sedentary_low_vitd": "Simulate Low Load & VitD",
        "postmenopausal_osteoporosis": "Simulate Osteoporosis",
        "severe_fragility": "Inspect Severe Fragility"
      }
    },
    muscleFlow: {
      "stepShortLabels": [
        "Sarcomere",
        "DOMS",
        "NMJ Cramp",
        "Edema Care",
        "Action"
      ],
      "outcomeSubtitle": "Adjust parameters or switch scenarios to compare Z-line strain, NMJ firing, and the 0–120 h recovery curve",
      "quickButtons": {
        "normal": "Adaptive Remodeling",
        "heavy_doms": "Downhill DOMS",
        "night_exercise_cramp": "Fatigue Cramp",
        "sprain_wrong_massage": "Wrong Heat & Rub"
      }
    },
    gallbladderFlow: {
      stepShortLabels: ['Concentrate', 'Fat & CCK', 'Fasting Stones', 'Neck Colic', 'Outcome'],
      outcomeSubtitle: 'Synthesizes fasting interval, meal fat load, and stone burden from Steps 01–04 into CSI supersaturation, neck impaction colic, and cholangitis triage',
      concentrationLabel: 'Bile Concentration',
      cckLabel: 'Duodenal CCK Drive',
      csiLabel: 'Cholesterol CSI',
      efLabel: 'Ejection Fraction',
      pressureLabel: 'Wall Pressure',
      stoneSizeLabel: 'Est. Stone Size',
      regularFastBtn: 'Regular Meal 6h',
      skipBreakfastBtn: 'Skipped Breakfast 18h',
      zeroFatBtn: 'Zero-Fat 0g',
      balancedFatBtn: 'Balanced 18g',
      greasyFeastBtn: 'Greasy Feast 64g',
      clearBileBtn: 'Clear Bile CSI<0.9',
      crystalStoneBtn: 'Supersaturated 18h',
      calmEmptyBtn: 'Gentle Emptying',
      colicImpactBtn: 'Greasy Neck Impaction',
      cholangitisFlagBtn: 'Cholangitis Red Flag',
    },
    presetsLabel: 'Clinical / Physiological Scenarios',
    metricsSection: 'Live Telemetry',
    chartTitleAlveolus: 'Oxyhemoglobin Dissociation Curve (Hill)',
    chartTitleNephron: 'Renal Glucose Titration & Threshold (TmG)',
    chartTitleStomach: 'Mucosal Defense vs Attack & Posture Reflux Profile',
    chartTitleHeart: 'Coronary Stenosis vs Myocardial Supply-Demand (Poiseuille)',
    chartTitleSkin: 'Evaporative Cooling Power vs Relative Humidity',
    chartTitleEar: 'Epley Repositioning Canal Progress & Vertigo Decay',
    chartTitleEye: 'Intraocular Pressure vs Ambient Light (Goldmann Model)',
    chartTitleLiver: 'Acetaminophen Dose vs Zone 3 GSH Depletion & Injury',
    chartTitleBrain: 'Monro-Kellie Exponential ICP Compliance Curve',
    chartTitleImmune: 'Histamine Trigger vs MAP Collapse & Glottic Patency (IM Epinephrine)',
    chartTitleAirway: 'Boyle’s Law Air-Cannon Pressure vs. Expulsion Threshold',
    chartTitleVein: 'Sitting Duration vs Valve-Sinus Clot Burden (Ankle-Pump Shield)',
    chartTitleSpine: 'Lumbar Flexion vs Intradiscal Pressure (Straight-Leg vs Hip-Hinge)',
    chartTitleTooth: 'Stephan pH Curve: Enamel Surface pH vs. Critical 5.5 Threshold (Single Meal vs. Sipping)',
    chartTitleThyroid: 'HPT Negative Feedback: FT4 vs Log-Scale Pituitary TSH Curve',
    chartTitleGallbladder: 'Fasting Duration vs. Cholesterol Saturation Index (CSI Threshold = 1.0)',
    chartTitleTumor: 'Histological Progression vs. 5-Year Survival Window (Basement Membrane Line)',
    chartTitlePancreas: '4-Hour Postprandial Glucose Rollercoaster & Insulin Pulse Curve',
    chartTitlePelvisMale: 'Testicular Torsion 6-Hour Golden Salvage Window Curve',
    chartTitlePelvisFemale: 'Luteal Rupture Cumulative Hemoperitoneum (mL) & Shock Index Curve',
    chartTitleKnee: "Serum Uric Acid Supersaturation Curve (420 μmol/L Threshold & Synovitis Flare)",
    chartTitleColon: "Colonic Transit Time (6–96 h) vs Water Reabsorption & Bristol Stool Scale",
    chartTitleSinus: "OMC Mucosal Edema vs. Poiseuille r⁴ Conductance & Clearance Curve (28% Cliff)",
    chartTitleBladder: "Cystometrogram (Bladder Volume vs. Intravesical Pressure)",
    chartTitleBone: "BMD T-Score vs. Bone Compressive Strength Nonlinear Drop-Off",
    chartTitleMuscle: "0–120 h Local Edema & Soreness Course: Current Care (Solid) vs. PEACE & LOVE (Dashed)",
    clinicalSections: {
      symptoms: 'Visible Signs & Subjective Symptoms',
      conditions: 'Associated Conditions / Mechanisms',
      actions: 'Immediate Non-Pharmacologic Actions',
      redFlags: 'Red-Flag Seek-Care Criteria',
      principleToAction: 'Mechanism → Actionable Deduction',
      commonMyths: 'Common Myths vs Physiology',
      principleLabel: 'Because',
      actionLabel: 'You Can Do',
      mythLabel: 'Common Myth',
      realityLabel: 'Physiological Reality',
      disclaimer:
        'Disclaimer: Educational lumped-parameter physiology model grounded in Guyton & Hall Textbook of Medical Physiology. Built for conceptual understanding only—never a substitute for clinical diagnosis or treatment.',
    },
    notes: {
      title: 'Study Notes & Parameter Snapshots',
      storageSqlite: 'Persisted in local SQLite',
      storageBrowser: 'Saved in browser localStorage',
      placeholder: 'Capture observations on this physiological state (saves current parameter snapshot)...',
      saveSnapshot: 'Save Snapshot',
      savedToast: 'Saved',
      empty: 'No notes yet. Perturb parameters into an imbalanced state and bookmark it for later review.',
      delete: 'Delete',
      applyParams: 'Restore',
    },
    alveolusControls: {
      ventilation: {
        label: 'Alveolar Ventilation (V̇A)',
        unit: 'L/min',
        hint: 'Normal rest ~4.2 L/min; hypoventilation traps CO₂ and drops alveolar O₂',
      },
      membraneThickness: {
        label: 'Blood-Gas Barrier (T)',
        unit: 'μm',
        hint: 'Normal ~0.5 μm; edema or fibrosis thickens T, cutting diffusion via Fick’s law',
      },
      bloodFlow: {
        label: 'Capillary Blood Flow (Q̇)',
        unit: 'L/min',
        hint: 'Controls RBC transit time (~0.75 s at rest) and V/Q matching',
      },
      inspiredO2Pct: {
        label: 'Inspired O₂ (FiO₂)',
        unit: '%',
        hint: 'Sea-level air is 21%; high altitude lowers inspired O₂ effectively to ~14–16%',
      },
      presets: {
        normal: 'Resting Normal',
        altitude: 'High Altitude',
        edema: 'Pulmonary Edema',
        hypoventilation: 'Hypoventilation',
      },
      metrics: {
        pao2: 'Arterial PaO₂',
        sao2: 'Saturation SaO₂',
        paco2: 'Alveolar PACO₂',
        vq: 'V/Q Ratio',
      },
    },
    nephronControls: {
      bloodGlucose: {
        label: 'Plasma Glucose',
        unit: 'mmol/L',
        hint: 'Normal fasting 3.9–6.1 mmol/L; >10.0 mmol/L exceeds renal threshold → glycosuria',
      },
      glomerularPressure: {
        label: 'Glomerular Pressure (PGC)',
        unit: 'mmHg',
        hint: 'Normal ~55 mmHg maintained by wider afferent vs narrower efferent arteriole',
      },
      oncoticPressure: {
        label: 'Oncotic Pressure (πGC)',
        unit: 'mmHg',
        hint: 'Sustained by plasma albumin (~30 mmHg); drops sharply in hypoalbuminemia',
      },
      presets: {
        normal: 'Homeostasis',
        prediabetes: 'Hyperglycemia Alert',
        diabetes: 'Diabetes · Glycosuria',
        hypoglycemia: 'Hypoglycemia',
        low_protein: 'Low-Protein Edema',
      },
      metrics: {
        nfp: 'Net Filtration NFP',
        gfr: 'Estimated GFR',
        urineGlucose: 'Urine Glucose',
        dailyUrine: 'Est. Urine / Day',
        sglt2Load: 'SGLT2 Load',
      },
    },
    stomachControls: {
      acidLoad: {
        label: 'Gastric Acid / Fasting Load',
        unit: 'idx',
        hint: 'Normal ~4.0; fasted coffee, heavy spicy meals, or stress elevate HCl and pepsin attack',
      },
      lesTone: {
        label: 'LES Resting Pressure',
        unit: 'mmHg',
        hint: 'Normal ~15–25 mmHg; late heavy fatty meals, alcohol, nicotine, and caffeine relax the valve',
      },
      mucosaBarrier: {
        label: 'Mucus-Bicarbonate Barrier',
        unit: '%',
        hint: 'Normal ~92%; empty-stomach NSAIDs (ibuprofen/aspirin) or H. pylori strip this protective gel',
      },
      posture: {
        label: 'Body Posture & Gravity',
        hint: 'The gastric fundus bulges left: lying on the left side traps acid below the cardia, whereas flat/right lying floods the LES',
        options: {
          upright: 'Upright / Seated',
          left_side: 'Left-Side Lying',
          flat_right: 'Flat / Right-Side',
        },
      },
      presets: {
        normal: 'Homeostasis',
        night_reflux: 'Night Flat Reflux',
        nsaid_empty: 'Fasted NSAID Injury',
        left_side_relief: 'Left-Side Relief',
      },
      metrics: {
        gastricPh: 'Luminal pH',
        refluxRisk: 'Reflux Risk',
        mucosaInjury: 'Mucosa Injury',
        barrierBalance: 'Net Defense',
      },
    },
    heartControls: {
      heartRate: {
        label: 'Heart Rate (HR)',
        unit: 'bpm',
        hint: 'Normal rest 60–100 bpm; rapid heart rate compresses diastole first while spiking O₂ demand',
      },
      plaqueStenosisPct: {
        label: 'LAD Plaque Stenosis',
        unit: '%',
        hint: 'By Poiseuille’s law (R ∝ 1/r⁴), narrowing past 50–70% collapses coronary flow sharply',
      },
      systolicBp: {
        label: 'Systolic BP (SBP)',
        unit: 'mmHg',
        hint: 'Drives left ventricular afterload and oxygen demand (HR × SBP); ideal < 120 mmHg',
      },
      diastolicBp: {
        label: 'Diastolic BP (DBP)',
        unit: 'mmHg',
        hint: 'Drives diastolic coronary perfusion (CPP ≈ DBP − 10 mmHg); overly low DBP starves coronaries',
      },
      presets: {
        normal: 'Homeostasis',
        palpitation: 'Tachycardia Strain',
        stable_angina: 'Exertional Angina',
        acute_mi: 'Acute Ischemia / MI',
      },
      metrics: {
        diastolicFrac: 'Diastole %',
        cpp: 'Coronary CPP',
        supplyDemand: 'Supply / Demand',
        demand: 'O₂ Demand',
      },
    },
    skinControls: {
      setPointC: {
        label: 'Hypothalamic Set Point',
        unit: '°C',
        hint: 'Normal 37.0°C; pyrogens raise set point in fever, whereas heatstroke keeps set point at 37.0°C',
      },
      coreTempC: {
        label: 'Core Body Temp',
        unit: '°C',
        hint: 'Below set point → chills/shivering; above set point → vasodilation & sweating; ≥ 40°C risks organ injury',
      },
      ambientTempC: {
        label: 'Ambient Air Temp',
        unit: '°C',
        hint: 'Comfortable ~22–26°C; once air nears or exceeds skin temp (~35°C), dry cooling fails',
      },
      humidityPct: {
        label: 'Relative Humidity (RH)',
        unit: '%',
        hint: 'Above 70–85% RH, sweat drips instead of evaporating—the physical trigger of muggy heatstroke',
      },
      presets: {
        normal: 'Thermal Balance',
        fever_chill: 'Fever · Rising Chills',
        fever_sweat: 'Fever · Sweating Break',
        heatstroke: 'Hot-Humid Heatstroke',
      },
      metrics: {
        tempError: 'Temp Error',
        vasodilation: 'Skin Vasodilation',
        evapCooling: 'Evap Cooling',
        netHeat: 'Net Balance',
      },
    },
    earControls: {
      otolithBurden: {
        label: 'Posterior Canal Otolith Burden',
        unit: '%',
        hint: 'Normal 0% (crystals stay anchored on utricle macula); detached crystals roll with gravity inside the posterior canal',
      },
      headPitchDeg: {
        label: 'Head Pitch / Recline Angle',
        unit: '°',
        hint: '0° upright; 95–120° lying back or rolling in bed triggers gravity-driven stone sliding',
      },
      headTurnSpeed: {
        label: 'Head Roll / Turn Speed',
        unit: '×',
        hint: 'Sudden bed rolls amplify endolymph drag and spike transient spinning vertigo',
      },
      epleyStage: {
        label: 'Guided Epley Maneuver Stage',
        hint: 'Four sequential gravity-guided head positions (hold ~30s each) guiding otoconia out the common crus into the utricle',
        stages: {
          0: 'Free Posture',
          1: '① Provoke',
          2: '② Turn 90°',
          3: '③ Side Roll',
          4: '④ Sit Cleared',
        },
      },
      presets: {
        normal: 'Homeostasis',
        bed_roll_attack: 'Bed-Roll BPPV Attack',
        epley_step2: 'Epley Stage ② Active',
        epley_cleared: 'Epley Cleared',
      },
      metrics: {
        cupulaDeflection: 'Cupula Bend',
        vertigoIntensity: 'Vertigo',
        nystagmus: 'Nystagmus',
        duration: 'Duration',
      },
    },
    eyeControls: {
      ambientLightPct: {
        label: 'Ambient Room Light',
        unit: '%',
        hint: 'Lit room ~75%; pitch-dark phone scrolling (4–8%) dilates pupil to 7+ mm and bunches peripheral iris',
      },
      angleWidthDeg: {
        label: 'Baseline Anterior Angle',
        unit: '°',
        hint: 'Normal wide angle ~30–40°; shallow/narrow angles (<20°) risk sudden closure when pupils dilate',
      },
      aqueousProduction: {
        label: 'Aqueous Production Rate',
        unit: '×',
        hint: 'Normal 1.0×; sympathetic surge or fluid overload modestly elevates inflow demand',
      },
      presets: {
        normal: 'Lit Normal',
        dark_phone_narrow: 'Dark Phone · Narrow Angle',
        acute_glaucoma: 'Acute Angle-Closure',
        wide_angle_dark: 'Wide Angle · Dark Control',
      },
      metrics: {
        pupil: 'Pupil Size',
        angle: 'Open Angle',
        outflow: 'Outflow',
        iop: 'IOP Pressure',
      },
    },
    liverControls: {
      alcoholUnits: {
        label: 'Alcohol Intake (Drinks)',
        unit: 'drinks',
        hint: '1 standard drink ≈ 14 g ethanol; alcohol induces CYP2E1 and magnifies acetaminophen toxicity',
      },
      aldh2Deficient: {
        label: 'ALDH2 Deficiency ("Asian Flush")',
        hint: 'Carried by ~35–45% of East Asians: toxic acetaldehyde accumulates rapidly instead of building tolerance',
      },
      acetaminophenMg: {
        label: '24h Acetaminophen Total',
        unit: 'mg',
        hint: 'Adult daily ceiling is ≤ 3000–4000 mg; stacking multi-symptom cold remedies easily breaches it unknowingly',
      },
      fastingHours: {
        label: 'Fasting Duration',
        unit: 'h',
        hint: 'Fasting > 12h or poor nutrition depletes baseline hepatic glutathione (GSH) buffering reserve',
      },
      presets: {
        normal: 'Balanced Detox',
        asian_flush: 'ALDH2 Alcohol Flush',
        cold_med_stack: 'Stacked Cold Meds',
        alcohol_plus_tylenol: 'Alcohol + Tylenol + Fast',
      },
      metrics: {
        acetaldehyde: 'Acetaldehyde',
        gsh: 'GSH Shield',
        napqi: 'NAPQI Spill',
        necrosis: 'Zone 3 Risk',
      },
    },
    brainControls: {
      hematomaMl: {
        label: 'Epidural Hematoma Volume',
        unit: 'mL',
        hint: '0–42 mL buffered by CSF displacement (Lucid Interval); past ~48 mL ICP climbs an exponential cliff',
      },
      bleedRateMlPerHr: {
        label: 'Arterial Bleed Rate',
        unit: 'mL/h',
        hint: 'Middle meningeal arterial bleeding expands rapidly—requiring 24–48h monitoring even if initially alert',
      },
      headElevationDeg: {
        label: 'Head-of-Bed Elevation',
        unit: '°',
        hint: 'Once C-spine is safe, elevating head ~30° supports jugular venous drainage and eases ICP modestly',
      },
      presets: {
        normal: 'Normal ICP',
        lucid_interval: 'Deceptive Lucid Interval',
        decompensating: 'Decompensating ICP',
        herniation_emergency: 'Herniation Crisis',
      },
      metrics: {
        csfBuffer: 'CSF Buffer',
        icp: 'ICP Pressure',
        cpp: 'Perfusion CPP',
        shift: 'Midline Shift',
      },
    },
    immuneControls: {
      allergenLoad: {
        label: 'Allergen Exposure / IgE Cross-Link',
        unit: '%',
        hint: 'Peanut, shellfish, penicillin, or venom bridging mast-cell IgE; above ~45% triggers systemic histamine storm',
      },
      minutesElapsed: {
        label: 'Minutes Since Exposure',
        unit: 'min',
        hint: 'Severe anaphylaxis can escalate from hives to lethal laryngeal edema and distributive shock within 5–20 minutes',
      },
      epinephrineDoseMg: {
        label: 'Outer-Thigh IM Epinephrine',
        unit: 'mg',
        hint: 'Adult first-line dose 0.3–0.5 mg IM in outer mid-thigh: α₁ vasoconstricts & shrinks edema, β₂ dilates bronchi & stabilizes mast cells',
      },
      presets: {
        normal: 'Resting Immune Baseline',
        mild_hives: 'Localized Mild Hives',
        laryngeal_shock: 'Laryngeal Edema + Shock',
        epi_rescued: 'IM Epinephrine Rescue',
      },
      metrics: {
        histamine: 'Histamine',
        map: 'Mean BP',
        airway: 'Glottis Open',
        resistance: 'Resistance',
      },
    },
    airwayControls: {
      swallowPhasePct: {
        label: 'Swallow Reflex (Epiglottis Fold)',
        unit: '%',
        hint: '0% stands upright for breathing; 90%+ folds the epiglottis tight over the larynx to route food into the esophagus',
      },
      obstructionPct: {
        label: 'Glottic Foreign-Body Obstruction',
        unit: '%',
        hint: '30–65% partial (effective forceful cough still possible); ≥70% complete silent choking crisis',
      },
      intervention: {
        label: 'On-Scene Bystander Action',
        hint: 'Compare encouraging coughing vs. giving water/upright slapping vs. Heimlich abdominal thrusts',
        options: {
          none: 'No Action Yet',
          encourage_cough: 'Encourage Cough',
          drink_water_slap: 'Water / Back Slap',
          heimlich_thrust: 'Heimlich Thrust',
        },
      },
      thrustForcePct: {
        label: 'Epigastric Thrust Force (Diaphragm Lift)',
        unit: '%',
        hint: 'Inward-upward thrust two fingers above the navel lifts the diaphragm, compressing ~2.3 L residual lung air',
      },
      presets: {
        normal_swallow: 'Safe Swallow · Sealed',
        partial_cough: 'Partial · Loud Cough',
        water_push_trap: 'Pitfall · Water Wedging',
        heimlich_rescue: 'Silent Choke · Heimlich',
      },
      metrics: {
        epiglottisSeal: 'Epiglottis Seal',
        effectiveObstruction: 'Effective Block',
        airwayPressure: 'Subglottic P',
        expulsionProb: 'Expulsion Odds',
      },
    },
    veinControls: {
      sittingHours: {
        label: 'Motionless Sitting Time',
        unit: 'h',
        hint: 'Sitting still past 2–4 hours without calf contractions stalls venous return and triggers valve-sinus stasis',
      },
      anklePumpPerHr: {
        label: 'Hourly Ankle Pumps',
        unit: '/hr',
        hint: '20–30 full ankle pumps/hr fire the calf muscle pump, dropping ankle venous pressure from ~90 to ~25 mmHg',
      },
      calfMassageForce: {
        label: 'Improper Massage / Heat Force',
        unit: '%',
        hint: 'Danger simulator: massaging or heating a DVT-swollen calf shears loose clots straight toward the lungs!',
      },
      presets: {
        normal: 'Active Calf Pump',
        prolonged_sitting: 'Sitting Stasis',
        acute_dvt: 'Acute Calf DVT',
        massage_pe_crisis: 'Massage → PE Crisis',
      },
      metrics: {
        velocity: 'Venous Velocity',
        pressure: 'Ankle Pressure',
        occlusion: 'Clot Occlusion',
        peRisk: 'PE Risk',
      },
    },
    spineControls: {
      lumbarFlexionDeg: {
        label: 'Lumbar Flexion / Slouch Angle',
        unit: '°',
        hint: '0° = neutral lordosis; ~30° = sofa slouching; 50°+ = straight-leg forward bending',
      },
      loadAndHoldKg: {
        label: 'Handheld Load / Static Stress',
        unit: 'kg',
        hint: 'Long spinal lever arms multiply handheld weights into huge L4–L5 compressive pressure',
      },
      hipHingeAndBreakPct: {
        label: 'Hip-Hinge Squat & Unloading Breaks',
        unit: '%',
        hint: 'High = bending hips/knees with load close + standing every 45 min for sponge rehydration; 0% = rigid straight-leg bending or static slouching',
      },
      presets: {
        normal: 'Neutral Sponge Cycle',
        geyou_slouch: 'Sofa Slouch / Slump',
        hip_hinge_lift: 'Hip-Hinge 20 kg Lift',
        straight_leg_herniation: 'Straight-Leg Herniation',
      },
      metrics: {
        pressure: 'Disc Pressure',
        sponge: 'Sponge Flow',
        bulge: 'Post. Bulge',
        nerve: 'Nerve Stress',
      },
    },
    toothControls: {
      sugarExposureFreq: {
        label: 'Daily Sugar / Acid Exposure Events',
        unit: '×/day',
        hint: '3× = consolidated meals; 10–12× = sipping sweet drinks all day so enamel stays locked below pH 5.5 with zero repair time',
      },
      flossFluoridePct: {
        label: 'Daily Flossing & Low-Rinse Fluoride',
        unit: '%',
        hint: 'Disrupts interproximal blind-spot biofilm and retains F⁻ ions to form acid-resistant fluorapatite (critical pH 5.5 → ~4.8)',
      },
      thermalStimulus: {
        label: 'Cold/Hot Stimulus & Deep Lesion Load',
        unit: '%',
        hint: 'Simulates ice-water Brännström fluid rush in exposed dentin tubules; extreme deep load drives closed-chamber pulpitis pressure',
      },
      presets: {
        normal: 'Healthy Remineralization',
        sipping_acid_bath: 'All-Day Sweet Sipping',
        ice_water_sensitivity: 'Ice-Water Sensitivity',
        acute_pulpitis: 'Nocturnal Acute Pulpitis',
      },
      metrics: {
        plaquePh: 'Min Surface pH',
        acidBath: 'Acid Bath / Day',
        tubuleFlow: 'Tubule Fluid',
        pulpPressure: 'Pulp Pressure',
      },
    },
    thyroidControls: {
      follicleDrivePct: {
        label: 'Thyroid Follicular Output Drive',
        unit: '%',
        hint: '50% = euthyroid balance; <32% models Hashimoto/hypothyroidism (FT4↓), >68% models Graves TRAb overstimulation (FT4↑)',
      },
      iodineSupplyPct: {
        label: 'Dietary Iodine Availability',
        unit: '%',
        hint: '100% = adequate daily iodine; <45% starves T4 synthesis, driving high TSH and compensatory goiter hypertrophy',
      },
      sympatheticStressPct: {
        label: 'Sympathetic Stress / Infection Trigger',
        unit: '%',
        hint: '15% = calm baseline; acute infection or severe stress layered onto hyperthyroidism can trigger thyroid storm',
      },
      presets: {
        normal: 'Euthyroid Balance',
        hypothyroidism: 'Hypothyroid (FT4↓ TSH↑)',
        hyperthyroidism: 'Hyperthyroid (FT4↑ TSH↓)',
        thyroid_storm: 'Thyroid Storm Crisis',
      },
      metrics: {
        ft4: 'Free T4 (FT4)',
        tsh: 'Pituitary TSH',
        bmr: 'Metabolic BMR',
        hr: 'Resting HR',
      },
    },
    pancreasControls: {
      mealGlycemicLoad: {
        label: 'Meal Glycemic Load (Carb Surge)',
        unit: '',
        hint: '~36 = vegetables & protein before whole carbs; >85 = sugary drinks/refined starch spiking glucose vertically',
      },
      insulinSensitivityPct: {
        label: 'Peripheral Insulin Sensitivity',
        unit: '%',
        hint: '92% = post-meal 15-min walk keeping GLUT4 locks smooth; <35% = visceral fat & sedentary insulin resistance',
      },
      bingeFatAlcoholPct: {
        label: 'Binge Fat / Alcohol & Vater Obstruction',
        unit: '%',
        hint: '10% = smooth biliary-pancreatic drainage; >70% = Oddi spasm or gallstone impaction causing autodigestion',
      },
      presets: {
        balanced_meal: 'Veggies First + Walk',
        glucose_rollercoaster: 'High-GI Rollercoaster',
        insulin_resistance: 'Insulin Resistance',
        acute_pancreatitis: 'Acute Pancreatitis',
      },
      metrics: {
        peakGlucose: 'Peak Glucose',
        nadirGlucose: '2.5h Nadir BG',
        ductPressure: 'Duct Pressure',
        lipase: 'Serum Lipase',
      },
    },
    pelvisMaleControls: {
      torsionAngleDeg: {
        label: 'Spermatic Cord Rotation',
        unit: '°',
        hint: 'Thin veins choke first at ~180°; >=360° cuts off testicular arterial flow completely',
      },
      elapsedHours: {
        label: 'Hours Since Pain Onset',
        unit: 'h',
        hint: 'Golden salvage window is 6 hours (~90–100% survival); delaying past 12 hours drops salvage below 20%',
      },
      bellClapperLaxity: {
        label: 'Bell-Clapper High Tunica',
        unit: '%',
        hint: 'High tunica vaginalis attachment leaves the testis unanchored posteriorly, allowing easy twisting',
      },
      presets: {
        normal: 'Homeostasis',
        early_twist_180: 'Early 180° Congestion',
        golden_4h_360: '4h Golden Window ER',
        delayed_14h_540: '14h Delayed Necrosis',
      },
      metrics: {
        arterialFlow: 'Arterial Flow',
        venousCongestion: 'Venous Stasis',
        salvageRate: 'Salvage Rate',
        doppler: 'Color Doppler',
      },
    },
    tumorControls: {
      mutationLoadPct: {
        label: 'Mutation Load / p53 Brake Loss',
        unit: '%',
        hint: '12% = orderly renewal; >35% causes enlarged dark nuclei piling upward (dysplasia -> CIS) while still confined above the basement membrane',
      },
      mmpInvasionPct: {
        label: 'MMP Breach & VEGF Angiogenesis',
        unit: '%',
        hint: '0–10% keeps the golden basement membrane intact (CIS window); >20% dissolves the barrier and sprouts feeding neo-vessels, spiking metastasis risk',
      },
      pdl1EscapePct: {
        label: 'PD-L1 Immune Camouflage',
        unit: '%',
        hint: '10% allows CD8+ T cells to clear aberrant cells; >60% cloaks the tumor border in PD-L1, exhausting patrolling T cells',
      },
      presets: {
        normal: 'Orderly Epithelium',
        carcinoma_in_situ: 'Stage 0 CIS (Intact)',
        early_invasive: 'Early MMP Breach',
        metastatic_advanced: 'VEGF + Immune Escape',
      },
      metrics: {
        bmIntegrity: 'Membrane Intact',
        survival5y: '5-Yr Survival',
        angiogenesis: 'VEGF Sprouts',
        immuneClearance: 'T-Cell Patrol',
      },
    },
    pelvisFemaleControls: {
      cycleDay: {
        label: 'Menstrual Cycle Day',
        unit: 'd',
        hint: 'Days 18–26 represent peak post-ovulatory corpus luteum vascularity and capsule fragility',
      },
      intraAbdominalImpact: {
        label: 'Abdominal Pressure / Impact',
        unit: '%',
        hint: 'Strenuous jumping, impact, or straining can acutely tear the fragile hypervascular luteal wall',
      },
      delayHours: {
        label: 'Delay / Painkiller Masking',
        unit: 'h',
        hint: 'Analgesics dull pain without stopping internal bleeding—pooled blood can trigger shock within hours',
      },
      presets: {
        follicular_safe: 'Follicular Calm',
        luteal_peak_intact: 'Luteal Peak Intact',
        acute_rupture_bleed: 'Acute Luteal Rupture',
        delayed_shock_crisis: 'Delayed Shock Crisis',
      },
      metrics: {
        vascularity: 'Vascularity',
        hemoperitoneum: 'Pelvic Blood',
        shockIndex: 'Shock Index',
        hbDrop: 'Hb Drop',
      },
    },
    gallbladderControls: {
      fastingHours: {
        label: 'Fasting Stasis Duration',
        unit: 'h',
        hint: '4–8 h = regular meal rhythm; skipping breakfast (>12–16 h fasting) over-concentrates bile past CSI 1.0, precipitating cholesterol crystals',
      },
      mealFatGrams: {
        label: 'Meal Dietary Fat Load',
        unit: 'g',
        hint: '0 g zero-fat fails to trigger CCK (chronic stasis); 12–25 g triggers gentle emptying; >55 g greasy feast causes forceful contraction & neck impaction',
      },
      stoneBurdenPct: {
        label: 'Gallbladder Sludge / Stone Burden',
        unit: '%',
        hint: 'Reflects accumulated cholesterol crystals & stones; >45% combined with a greasy feast risks tight cystic-neck impaction and biliary colic',
      },
      presets: {
        normal: 'Regular Meal · Smooth Emptying',
        fasting_sludge: 'Skipped Breakfast / Zero-Fat Stasis',
        biliary_colic: 'Greasy Feast · Neck Impaction Colic',
        acute_cholangitis: 'Obstructed Infection · Charcot ER',
      },
      metrics: {
        csi: 'Cholesterol CSI',
        concentration: 'Concentration',
        pressure: 'Intraluminal P',
        stoneSize: 'Stone Diameter',
      },
    },
    kneeControls: {
      jointLoadIndex: {
        label: "Mechanical Compressive & Shear Load",
        unit: "",
        hint: "~32 = level walking; >80 = deep squats, heavy stair impact, or twisting pivots spiking stress past 4.5 MPa",
      },
      serumUricAcidUmolL: {
        label: "Serum Uric Acid Concentration",
        unit: "μmol/L",
        hint: "Physiological solubility ceiling is ~420 μmol/L (~7.0 mg/dL); exceeding it—especially with cooling or dehydration—precipitates MSU needles",
      },
      rehabSupportPct: {
        label: "Quad Support, Warmth & Hydration",
        unit: "%",
        hint: "80% = strong thigh muscles offloading shock + good warmth/hydration; <25% = weak support & cold joint accelerating wear and crystals",
      },
      presets: {
        daily_protection: "Balanced Cushion",
        squat_overload: "Squat Overload",
        acute_gout_flare: "Acute Gout Flare",
        combined_degeneration: "Combined Synovitis",
      },
      metrics: {
        contactStress: "Contact Stress",
        cartilage: "Cartilage",
        urateSat: "Urate Sat.",
        effusion: "Effusion",
      },
    },
    colonControls: {
      dietaryFiberGrams: {
        label: "Daily Dietary Fiber & Prebiotics",
        unit: "g/d",
        hint: "25–35 g/d feeds commensal microbes to generate 15–25 mM butyrate & thick mucin; <12 g starves flora, eroding the inner mucus barrier",
      },
      transitSpeedPct: {
        label: "Colonic Motility / Osmotic Transit Speed",
        unit: "%",
        hint: "45–60% = optimal 24–36 h window (Bristol 4); <30% = sluggish >65 h dry constipation; >78% = <10 h watery diarrhea & fluid loss",
      },
      mucosaRiskLoadPct: {
        label: "Chronic Inflammation / Age Polyp Risk Load",
        unit: "%",
        hint: "Reflects cumulative age >=45, chronic mucosal irritation, processed meat/smoking/alcohol or family risk driving descending colon adenomas",
      },
      presets: {
        high_fiber_balance: "High-Fiber Balance (Bristol 4)",
        sedentary_constipation: "Sedentary Slow Constipation",
        acute_diarrhea: "Acute Osmotic/Rapid Diarrhea",
        adenoma_screening: "Adenoma Screening Warning",
      },
      metrics: {
        waterReabsorbed: "Water Reabsorbed",
        bristolScale: "Bristol Scale",
        butyrateScfa: "Butyrate SCFA",
        polypRisk: "Polyp Risk",
      },
    },
    sinusControls: {
      allergenIrritantLoad: {
        label: "Allergen / Viral Irritant Load",
        unit: "",
        hint: "~15 = calm baseline; >70 = pollen/dust-mite IgE or viral mucosal trigger driving turbinate & OMC swelling",
      },
      mucosalDrynessColdPct: {
        label: "Dry / Cold Air Dehydration Burden",
        unit: "%",
        hint: "20% = comfortable humidity; >75% = dry cold air desiccates the periciliary sol layer and slows cilia below 6 Hz",
      },
      salineIrrigationPct: {
        label: "Warm Isotonic Saline & Humidification Care",
        unit: "%",
        hint: "70% = steady humidification or gentle lukewarm isotonic saline irrigation washing irritants and hydrating cilia",
      },
      presets: {
        clear_airway: "Clear Warm Drainage",
        pollen_allergy: "Pollen Allergy Congestion",
        dry_congestion: "Dry-Air Ciliary Block",
        sinus_ostium_block: "OMC Occlusion & Fluid",
      },
      metrics: {
        ostiumPatency: "OMC Patency",
        nasalResistance: "Airway Resistance",
        ciliaryBeat: "Ciliary Beat",
        sinusPressure: "Sinus Pressure",
      },
    },
    bladderControls: {
      "dailyWaterL": {
        "label": "Daily Water Intake",
        "unit": "L/day",
        "hint": "Typical 1.8–2.4 L/day; below 1.0 L markedly concentrates urine and accelerates crystal nucleation"
      },
      "holdingHours": {
        "label": "Single-Void Holding Time",
        "unit": "h",
        "hint": "Typical 2.0–3.5 h; holding past 5 h over-stretches the detrusor, elevating residual urine and bacterial growth"
      },
      "stoneUtiLoadPct": {
        "label": "Oxalate / Ascending Bacterial Load",
        "unit": "%",
        "hint": "Normal <15%; elevated dietary oxalate/salt or perineal uropathogen load compounds stone and UTI risk"
      },
      "presets": {
        "normal": "Hydrated Regular Voiding",
        "low_water_crystals": "Low-Water Crystalluria",
        "holding_uti": "Holding & Acute Cystitis",
        "stone_obstruction": "Neck Impaction Red Flag"
      },
      "metrics": {
        "urineOsmolalityMosm": "Urine Osmolality",
        "intravesicalPressureCmH2O": "Intravesical Pressure",
        "oxalateSupersatIndex": "Oxalate Supersaturation",
        "utiRiskPct": "Ascending UTI Risk"
      }
    },
    boneControls: {
      "mechanicalLoadPct": {
        "label": "Weight-Bearing Load Stimulus",
        "unit": "%",
        "hint": "Normal 55–80%; represents walking and resistance loading that suppresses sclerostin"
      },
      "calciumVitDSupplyPct": {
        "label": "Calcium & Vitamin D Supply",
        "unit": "%",
        "hint": "Normal 75–100%; deficiency triggers secondary PTH elevation and compensatory resorption"
      },
      "remodelingImbalancePct": {
        "label": "Osteoclast Hyper-Resorption",
        "unit": "%",
        "hint": "Normal 10–25%; reflects postmenopausal estrogen drop, aging, or steroid-driven RANKL/OPG imbalance"
      },
      "presets": {
        "normal": "Robust Remodeling",
        "sedentary_low_vitd": "Sedentary & Low VitD",
        "postmenopausal_osteoporosis": "Postmenopausal Osteoporosis",
        "severe_fragility": "Severe Fragility"
      },
      "metrics": {
        "bmdTScore": "BMD T-Score",
        "compressiveStrengthPct": "Compressive Strength",
        "trabecularPorosityPct": "Trabecular Porosity",
        "fractureRiskPct": "10-Yr Fracture Risk"
      }
    },
    muscleControls: {
      "eccentricLoadPct": {
        "label": "Eccentric Load / Intensity Surge",
        "unit": "%",
        "hint": "Moderate training 35–60%; sudden downhill running or heavy slow eccentrics >75% amplify Z-line shear"
      },
      "hydrationElectrolytePct": {
        "label": "Hydration & Electrolyte Reserve",
        "unit": "%",
        "hint": "Normal 75–100%; heavy sweating, fatigue, or depletion below 45% destabilizes spinal motor thresholds"
      },
      "acuteCareMistakePct": {
        "label": "Acute-Phase Care Mistake Index",
        "unit": "%",
        "hint": "0% = PEACE & LOVE (protect/elevate/compress); 100% = vigorous rubbing, heat packs, alcohol rubs, or forced stretch within 48 h"
      },
      "presets": {
        "normal": "Adaptive Training · Supercomp",
        "heavy_doms": "Eccentric Overload · DOMS",
        "night_exercise_cramp": "Dehydration · Painful Cramp",
        "sprain_wrong_massage": "Acute Sprain + Early Heat/Rub"
      },
      "metrics": {
        "zLineMicrotearPct": "Z-Line Microtear",
        "edemaIndexPct": "Microvascular Edema",
        "crampRiskPct": "NMJ Cramp Risk",
        "recoveryDays": "Est. Recovery",
        "supercompScore": "Supercomp Efficiency"
      }
    },
    bodyAtlas: {
      backToAtlas: 'Body Atlas',
      headerBadge: 'Anatomical Atlas',
      plateTag: 'PLATE 00 · HUMAN ANATOMICAL CHART',
      male: 'Male',
      female: 'Female',
      layerOrgans: 'Organs',
      layerSurface: 'Surface',
      unlockedBadge: 'Ready · 5-Step 3D',
      enterCta: 'Explore 5-Step Mechanism →',
      modulesHeading: 'ANATOMICAL MODULES',
      legendActive: '● Active pulse: click to enter 5-step 3D',
      legendPlanned: '◌ Muted outline: planned (Brain / Liver / Sex-specific)',
      genderNoteMale: 'Male anatomical plate (Male-specific Pelvic Emergency unlocked: Testicular Torsion)',
      genderNoteFemale: 'Female anatomical plate (Female-specific Pelvic Emergency unlocked: Corpus Luteum Rupture)',
      plannedBrain: 'Brain (Planned)',
      plannedLiver: 'Liver (P2)',
      plannedMalePelvis: 'Prostate (Planned)',
      plannedFemalePelvis: 'Uterus & Ovaries (Planned)',
      organCards: {
        alveolus: {
          summary: 'Passive gas diffusion across the 0.5 μm blood-gas barrier and sigmoid hemoglobin loading—clarifying altitude hypoxia, edema, and safe COPD oxygen.',
          triggers: ['Altitude Dyspnea', 'Orthopnea', 'SpO₂ Drop'],
        },
        nephron: {
          summary: 'Starling filtration forces, proximal SGLT2 glucose reclaim limits, and osmotic diuresis—connecting hypertension, edema, and diabetic polyuria.',
          triggers: ['Foamy Urine', 'Renal Threshold', 'Hypoglycemia'],
        },
        stomach: {
          summary: 'Mucus-bicarbonate shielding, the LES one-way valve, and J-shaped fundus gravity—explaining left-side reflux relief and fasted NSAID injury.',
          triggers: ['Night Heartburn', 'Fasted NSAIDs', 'Left-Side Relief'],
        },
        heart: {
          summary: 'Alternating valve ejection, diastolic coronary filling windows, and Poiseuille 1/r⁴ plaque resistance—separating palpitations, angina, and acute MI.',
          triggers: ['Palpitations', 'Chest Tightness', 'Plaque Risk'],
        },
        skin: {
          summary: 'Hypothalamic set-point control, dermal vasomotor valves, and humidity-limited sweat vaporization—contrasting rising fever against heatstroke.',
          triggers: ['Fever Chills', 'Sweat Trap', 'Heatstroke'],
        },
        ear: {
          summary: 'Orthogonal semicircular canal gyroscopes, detached posterior-canal otoconia driving brief <60s vertigo, and gravity-guided Epley repositioning.',
          triggers: ['Bed-Roll Vertigo', 'Brief <60s', 'Epley Reset'],
        },
        eye: {
          summary: 'Aqueous inflow vs trabecular outflow balance, dark-room pupil dilation crowding shallow angles, and acute angle-closure glaucoma red flags.',
          triggers: ['Dark Phone Use', 'Rainbow Halos', 'Eye Pain + Nausea'],
        },
        liver: {
          summary: 'Hexagonal hepatic lobule Zone 3 metabolism, ALDH2 alcohol flush acetaldehyde toxicity, and GSH depletion from stacked cold meds + alcohol.',
          triggers: ['Alcohol Flush', 'Cold Med Stack', 'Alcohol + Tylenol'],
        },
        brain: {
          summary: 'Rigid-skull Monro-Kellie volume balance, CSF buffering behind the deceptive epidural Lucid Interval, and exponential ICP herniation cliffs.',
          triggers: ['Lucid After Bump', 'Projectile Vomiting', 'Unequal Pupils'],
        },
        immune: {
          summary: 'IgE-triggered mast cell histamine degranulation causing simultaneous vasodilatory shock and laryngeal airway closure—highlighting why hoarseness, throat tightness & stridor demand immediate IM epinephrine.',
          triggers: ['Hoarse / Stridor', 'Anaphylactic Shock', 'IM Epinephrine'],
        },
        airway: {
          summary: 'Epiglottis trapdoor sealing during swallowing, why water/slapping wedges food deeper, the loud-cough triage rule, and Boyle’s Law Heimlich thrusts.',
          triggers: ['No Water Choke', 'Cough vs Silent', 'Heimlich Cannon'],
        },
        vein: {
          summary: 'Calf muscle pump and one-way bicuspid valves fighting gravity—explaining sitting DVT clots, hourly ankle pumps, and why swollen calves must never be massaged.',
          triggers: ['One-Sided Swelling', 'No Heat / Massage', 'Hourly Ankle Pump'],
        },
        spine: {
          summary: 'Concentric annulus wrapping the hydrated nucleus and sponge-effect nutrition—revealing how slouching & straight-leg bending drive posterolateral herniation onto nerve roots, and why hip-hinge squatting protects your spine.',
          triggers: ['Sofa Slouching', 'Straight-Leg Lift', 'Hip-Hinge Squat'],
        },
        tumor: {
          summary: 'Cross-organ microscopic special: decode p53 brake failure, the basement membrane boundary between benign/in-situ and invasive cancer, VEGF hijacking, PD-L1 immune escape, and risk-stratified early screening.',
          triggers: ['Basement Membrane', 'Nodule ≠ Cancer', 'Screening Standards'],
        },
        tooth: {
          summary: 'Molar cutaway (pearlescent enamel, dentin tubules, crimson pulp & proximal caries): Stephan pH 5.5 demineralization, all-day sipping trap, Brännström ice-water fluid sensitivity & acute pulpitis red flags.',
          triggers: ['All-Day Sipping', 'Ice-Water Twinge', 'Nocturnal Throbbing'],
        },
        thyroid: {
          summary: 'Butterfly thyroid follicles & amber colloid setting the body’s metabolic throttle—decoding why pituitary TSH moves inversely on lab reports and when to order a thyroid blood panel.',
          triggers: ['Inverse TSH Trap', 'Tremor & Heat', 'Fatigue & Cold'],
        },
        gallbladder: {
          summary: 'Liver makes bile while the gallbladder concentrates it 5–10×—explaining how skipped breakfasts & zero-fat diets drive cholesterol stones, plus greasy-meal biliary colic & Charcot triad ER red flags.',
          triggers: ['Skipped Breakfast', 'Greasy-Meal Colic', 'Charcot Triad ER'],
        },
        pancreas: {
          summary: '2% endocrine Islet beta cells unlocking blood glucose vs 98% exocrine acini holding locked digestive enzymes: decode high-GI crashes, insulin resistance, and binge-triggered acute pancreatitis.',
          triggers: ['Post-Meal Crash', 'Veggies + 15m Walk', 'Band-Like Back Pain'],
        },
        pelvis_male: {
          summary: 'Male-specific time-window emergency: spermatic cord torsion abruptly cuts arterial inflow with only a 6-hour golden salvage window—never wait until morning; get urgent Doppler ultrasound.',
          triggers: ['Woke From Sleep', '6h Golden Window', 'Unrelieved by Lift'],
        },
        pelvis_female: {
          summary: 'Female-specific pelvic vascular emergency: late-luteal hypervascular rupture causes hidden intraperitoneal bleeding—never mask tearing pain & rectal fullness with painkillers; get urgent ultrasound + hCG.',
          triggers: ['Late-Luteal Tear', 'Rectal Fullness', 'ER Ultrasound + hCG'],
        },
        knee: {
          summary: "Hyaline cartilage, C-shaped wedge menisci, and cruciate ligaments distribute weight—while serum uric acid above 420 μmol/L precipitates needle-like gout crystals and synovial effusion.",
          triggers: ["Squat / Stair Clicking", "Uric Acid >420 Crystals", "Hot Swollen Knee + Fever"],
        },
        colon: {
          summary: "Reclaims ~1350 mL of water daily from 1500 mL liquid chyme while hosting trillions of fiber-fermenting microbes that make butyrate; explore constipation vs diarrhea transit physics and the 5–10 year adenoma screening window.",
          triggers: ["Bristol Stool Scale", "Fiber & Butyrate", "Age 45+ Colonoscopy"],
        },
        sinus: {
          summary: "Scrolled turbinates warm & humidify air, 12–15 Hz cilia sweep mucus uphill, and the 2–4 mm Ostiomeatal Complex obeys Poiseuille's r⁴ cliff—explaining safe saline care, Eustachian reflux risk, and urgent red flags.",
          triggers: ["r⁴ OMC Cliff", "37°C Saline Care", "Eustachian Safety"],
        },
        bladder: {
          "summary": "Stores urine at low pressure via Laplace compliance and relies on periodic washout; dehydration and prolonged holding drive crystals and ascending infection.",
          "triggers": [
            "Low daily water intake",
            "Habitual prolonged holding",
            "High-oxalate / high-salt diet"
          ]
        },
        bone: {
          "summary": "Bone is a living mechanical scaffold continually remodeled by weight-bearing load, calcium-vitamin D supply, and coupled osteoclast-osteoblast turnover.",
          "triggers": [
            "Prolonged sedentary unloading",
            "Low sunlight & Ca/VitD deficit",
            "Postmenopausal or steroid bone loss"
          ]
        },
        muscle: {
          "summary": "Telescoping from epimysium and fascicles down to sarcomere Z-lines, explaining eccentric microtear DOMS, neurogenic cramping at the NMJ, and why early heat or vigorous massage worsens acute swelling.",
          "triggers": [
            "Delayed soreness peaking 24–72 h after downhill running or heavy eccentric sets",
            "Sudden painful calf or hamstring cramps during fatigue or dehydration",
            "Vigorous rubbing or heat packs applied within 48 h of an acute sprain or strain"
          ]
        },
      },
    },
    organs: {
      tumor: {
        shortName: 'Carcinogenesis & Screening',
        title: 'Epithelial Carcinogenesis, Basement Membrane & Screening',
        subtitle: 'Microscopic Special · In-Situ Boundary, Angiogenesis, Immune Escape & Screening',
        unitTag: 'SPECIAL · ONCOLOGY & SCREENING',
        calloutLabels: {
          normalEpi: 'Orderly Normal Epithelium',
          atypia: 'Dysplastic / CIS Nest',
          basementMembrane: 'Basement Membrane (Key Divide)',
          invasion: 'MMP Invasive Front',
          angiogenesis: 'VEGF Neo-Vessels',
          capillary: 'Stromal Capillary / Lymphatic',
          tcell: 'Patrolling CD8+ T Cells',
          pdl1: 'PD-L1 Immune Cloak',
        },
        legendItems: [
          { key: 'bm', label: 'Basement Membrane (Divide)', color: '#D49B2A' },
          { key: 'tumor', label: 'Dysplastic / Invasive Tumor', color: '#B54846' },
          { key: 'vegf', label: 'VEGF Neo-Angiogenesis', color: '#C94632' },
          { key: 'tcell', label: 'Patrolling CD8+ T Cells', color: '#266E5E' },
        ],
        steps: [
          {
            step: '01',
            title: 'Order & Brakes: Epithelial Renewal & p53 Quality Control',
            body: 'Epithelial sheets lining our lungs, gut, breast, and skin renew constantly. Copying errors happen daily, but tumor-suppressor genes like p53 act as strict molecular brakes—pausing division to repair DNA or triggering apoptosis if damage is irreparable. Only after years of accumulated hits (smoking, chronic inflammation, viruses, aging) disable brakes while jamming growth signals do cells pile up with enlarged, hyperchromatic nuclei.',
            formula: 'Orderly Renewal = Growth Signals (Oncogenes) ⇌ Brakes (p53 DNA Repair / Apoptosis)',
            takeaway: 'Carcinogenesis builds over years: quitting smoking, HBV/HPV vaccination, and treating chronic inflammation slow mutation buildup at the source.',
          },
          {
            step: '02',
            title: 'The Core Divide: Golden Basement Membrane & Carcinoma in Situ',
            body: 'Beneath the epithelium lies a dense golden collagen-IV basement membrane separating avascular epithelium above from vessel-rich stroma below. As long as abnormal cells stay strictly above this intact barrier (Carcinoma in Situ / Stage 0 or benign adenomatous polyps), they cannot reach blood or lymph highways—complete endoscopic or surgical excision approaches near-100% cure (95–99% 5-year survival).',
            formula: 'Stage 0 (CIS) = Cellular Atypia + 100% Intact Basement Membrane → No Metastatic Highway',
            takeaway: 'An incidental small lung/thyroid nodule or polyp is NOT cancer; smart screening intercepts high-risk lesions before the membrane breaks.',
          },
          {
            step: '03',
            title: 'Why Late Cancer Is Hard to Cure: MMP Breach, VEGF & Spread',
            body: 'Once malignant clones secrete matrix metalloproteinases (MMPs), they chemically dissolve a breach through the basement membrane into the stroma. Beyond ~1–2 mm, hypoxia triggers VEGF release—hijacking host capillaries into tortuous, leaky neo-vessels that both feed rapid growth and open vascular/lymphatic escape routes for distant metastasis.',
            formula: 'Invasive Triad = MMP Membrane Dissolution → VEGF Angiogenesis → Distant Spread',
            takeaway: 'Crossing the basement membrane into circulation drives a steep drop in 5-year survival—turning a local excision problem into systemic disease.',
          },
          {
            step: '04',
            title: 'Immune Evasion: PD-L1 Camouflage Silencing Patrolling T Cells',
            body: 'Patrolling CD8+ cytotoxic T cells in the stroma routinely hunt aberrant cells. Advanced tumors evade destruction by upregulating surface PD-L1, which binds T-cell PD-1 brakes to flash a fake "self / do-not-attack" pass and induce T-cell exhaustion. Modern PD-1/PD-L1 checkpoint immunotherapies work by stripping away this camouflage.',
            formula: 'PD-L1 (Tumor) + PD-1 (T Cell) → Checkpoint Brake Engaged → Immune Exhaustion',
            takeaway: 'Do not trust "one blood tube screens every cancer" packages—use the age- and risk-matched gold-standard table in Step 05 instead.',
          },
        ],
        references: 'Reference: Hanahan & Weinberg (Hallmarks of Cancer), Robbins Pathologic Basis of Disease, USPSTF/NCCN & Chinese National Cancer Center Screening Guidelines.',
        simplificationNote: 'Model assumption: Couples mutation load, MMP/VEGF stromal invasion, and PD-L1 immune escape to illustrate the basement membrane divide and survival windows (individual screening schedules require physician evaluation).',
      },
      alveolus: {
        shortName: 'Alveolus',
        title: 'Alveolar Gas Exchange',
        subtitle: 'Respiration · Blood-Gas Barrier Diffusion & Oxygenation',
        unitTag: 'UNIT 01 · RESPIRATION',
        calloutLabels: {
          sac: 'Alveolar Sac (PAO₂)',
          barrier: 'Blood-Gas Barrier (0.5 μm)',
          venous: 'Pulmonary Arterial (Deoxy)',
          arterial: 'Pulmonary Venous (Oxy)',
        },
        legendItems: [
          { key: 'o2', label: 'O₂ Diffusion', color: '#D49A3A' },
          { key: 'co2', label: 'CO₂ Clearance', color: '#4B8EA3' },
          { key: 'rbc', label: 'RBCs (SaO₂ tint)', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: 'Ventilation Establishes the Gradient',
            body: 'Fresh inspired air keeps alveolar PO₂ near 100 mmHg against arriving mixed venous blood (~40 mmHg), generating the passive partial-pressure drive for oxygen entry.',
            formula: 'PAO₂ = PiO₂ − PACO₂ / R',
            takeaway: 'If dizzy in a stuffy room, open a window and breathe slowly and deeply to restore alveolar PO₂ at the source.',
          },
          {
            step: '02',
            title: 'Crossing a 0.5-Micrometer Membrane',
            body: 'Oxygen diffuses passively across surfactant, alveolar epithelium, and capillary endothelium. Fluid accumulation (edema) or fibrosis thickens T and directly depresses gas flux.',
            formula: 'V̇gas ∝ D · A · (PA − Pc) / T',
            takeaway: 'In pulmonary congestion or edema, lying flat thickens interstitial fluid—sitting upright with legs dangling directly offloads the barrier.',
          },
          {
            step: '03',
            title: 'Sigmoid Hemoglobin Loading',
            body: 'The flat upper plateau of the dissociation curve shields SaO₂ above 95% against minor PO₂ dips, but dropping below ~60 mmHg sends saturation into a steep decline.',
            takeaway: 'Above 95% SpO₂ sits on the safe plateau; slipping below 92% nears the steep drop—stop exerting and seek evaluation.',
          },
          {
            step: '04',
            title: 'Rapid CO₂ Back-Diffusion',
            body: 'CO₂ diffuses roughly 20× faster than O₂ across biological membranes, so CO₂ retention primarily signals inadequate alveolar ventilation rather than barrier thickness alone.',
            takeaway: 'During airway narrowing or COPD flare, slow pursed-lip exhalation clears trapped CO₂ far better than frantic shallow gasping.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 40–41).',
        simplificationNote: 'Model assumption: Single homogeneous alveolar unit, fixed R = 0.8 and resting metabolic rate, focused on transparent cause-and-effect dynamics.',
      },
      nephron: {
        shortName: 'Nephron',
        title: 'Nephron Filtration & Glucose Reabsorption',
        subtitle: 'Renal Unit · Starling Forces, Renal Threshold & Osmotic Diuresis',
        unitTag: 'UNIT 02 · RENAL FILTRATION',
        calloutLabels: {
          afferent: 'Afferent Arteriole (PGC)',
          glomerulus: 'Glomerular Tuft',
          capsule: "Bowman's Capsule",
          tubule: 'Proximal Tubule (SGLT2)',
          peritubular: 'Peritubular Capillary',
        },
        legendItems: [
          { key: 'glucose', label: 'Glucose Molecules', color: '#D99B26' },
          { key: 'water', label: 'Filtrate / Urine Flow', color: '#4B8EA3' },
          { key: 'reabsorb', label: 'SGLT2 Reabsorption', color: '#2B6E5B' },
        ],
        steps: [
          {
            step: '01',
            title: 'High Hydrostatic Pressure via Geometry',
            body: 'A wider afferent arteriole and narrower efferent exit sustain ~55 mmHg hydrostatic pressure inside the tuft, overcoming oncotic (~30) and capsule (~15) forces to yield ~10 mmHg net filtration pressure.',
            formula: 'NFP = PGC − (PBS + πGC)',
            takeaway: 'Chronic high blood pressure silently strains the filtration membrane—logging BP, limiting salt, and checking UACR protect kidneys far earlier than waiting for pain.',
          },
          {
            step: '02',
            title: 'Size-Selective Ultrafiltration',
            body: 'Water, electrolytes, and glucose pass freely into Bowman’s space (~180 L/day filtrate), while cells and plasma albumin remain in blood to preserve oncotic pull.',
            takeaway: 'Plasma albumin holds water inside blood vessels—persistent fine foamy urine or morning eyelid puffiness calls for urinalysis, never self-prescribed diuretics.',
          },
          {
            step: '03',
            title: 'Complete Proximal Glucose Reclaim',
            body: 'Under normal glycemia, SGLT2 cotransporters along the early proximal tubule reclaim 100% of filtered glucose into peritubular capillaries, keeping final urine glucose-free.',
            formula: 'Glucose < 10.0 mmol/L → 100% Reabsorbed',
            takeaway: 'At 7.0–10.0 mmol/L, SGLT2 hides hyperglycemia behind negative urine dipsticks—a brisk 20-minute post-meal walk helps skeletal muscle clear glucose directly.',
          },
          {
            step: '04',
            title: 'Renal Threshold & Osmotic Diuresis',
            body: 'Above ~10.0 mmol/L (180 mg/dL), SGLT2 carriers saturate (TmG). Spilled glucose retains water osmotically along the tubule—explaining polyuria and compensatory thirst in uncontrolled diabetes.',
            takeaway: 'Above 10.0 mmol/L, spilled urine sugar drags water out causing polyuria and thirst—rehydrate only with plain water or sugar-free electrolytes, never sugary drinks.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 27–28).',
        simplificationNote: 'Model assumption: Baseline PBS = 15 mmHg, Kf = 12.5 mL/(min·mmHg), with smooth physiological splay near TmG = 320 mg/min.',
      },
      stomach: {
        shortName: 'Stomach',
        title: 'Gastric Mucosa Barrier & Anti-Reflux LES',
        subtitle: 'GI Unit · Mucus-Bicarbonate Shield, LES Valve & Gravity Physics',
        unitTag: 'UNIT 03 · GASTRIC BARRIER',
        calloutLabels: {
          esophagus: 'Lower Esophagus',
          les: 'Lower Esophageal Sphincter (LES)',
          fundus: 'Gastric Fundus (Left-Side Acid Pocket)',
          mucus: 'Mucus-Bicarbonate Barrier',
          acid: 'Gastric Acid Pool (HCl / Pepsin)',
          pylorus: 'Pylorus & Duodenum',
        },
        legendItems: [
          { key: 'acid', label: 'Gastric Acid & Reflux (HCl)', color: '#D49A3A' },
          { key: 'mucus', label: 'Mucus-Bicarbonate Shield', color: '#2B6E5B' },
          { key: 'les', label: 'LES Anti-Reflux Valve', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: 'Why the Stomach Does Not Digest Itself',
            body: 'Parietal cells secrete HCl down to pH ~1.5 to activate pepsin. The stomach wall survives thanks to a continuous mucus-bicarbonate gel layer that neutralizes surface pH right back near 7.0.',
            formula: 'Luminal pH ~1.5  vs  Mucosal Surface pH ~7.0',
            takeaway: 'Strong coffee, alcohol, or chronic sleep loss on an empty stomach spikes unbuffered HCl—regular meals and avoiding fasted irritants cut acid load directly.',
          },
          {
            step: '02',
            title: 'Prostaglandins Maintain the Shield',
            body: 'COX-1 continuously synthesizes prostaglandin E₂ to sustain mucus thickness and mucosal blood flow. Fasted NSAIDs (ibuprofen, aspirin) block COX-1, stripping the gel while fasting acid burns bare epithelium.',
            takeaway: 'NSAIDs like ibuprofen and aspirin suppress prostaglandins and thin the mucus shield—always take them after food and never stack multiple painkillers.',
          },
          {
            step: '03',
            title: 'Esophagus Relies on the LES One-Way Valve',
            body: 'Unlike the stomach, esophageal mucosa lacks thick mucus protection and depends on the lower esophageal sphincter (normal resting tone ~20 mmHg). High-fat meals, alcohol, nicotine, and caffeine relax this valve.',
            formula: 'LES Tone ~15–25 mmHg → One-Way Acid Lock',
            takeaway: 'Late fatty meals, alcohol, and nicotine relax the LES valve directly—stopping food 2–3 hours before bed is the most reliable mechanical anti-reflux habit.',
          },
          {
            step: '04',
            title: 'J-Shaped Anatomy Powers Left-Side Relief',
            body: 'Because the gastric fundus bulges toward the left side of the body, lying flat or on the right submerges the cardia under acid. Turning onto the left side drops the fundus below the LES so gravity traps the acid pool.',
            takeaway: 'Because the fundus bulges left, turning onto your left side or elevating the upper torso 15–20 cm lets gravity trap acid below the cardia during nighttime heartburn.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 64–66).',
        simplificationNote: 'Model assumption: Integrates luminal acid load, LES tone, mucosal prostaglandin barrier, and hydrostatic posture to separate esophageal reflux from gastric mucosal erosion.',
      },
      heart: {
        shortName: 'Heart',
        title: 'Cardiac Valves & Coronary Supply-Demand',
        subtitle: 'Circulation · Diastolic Perfusion, Poiseuille Resistance & Ischemia',
        unitTag: 'UNIT 04 · CORONARY & VALVES',
        calloutLabels: {
          aorta: 'Aortic Arch (Systemic Exit)',
          aorticValve: 'Aortic Valve (Systolic Open)',
          mitralValve: 'Mitral Valve (Diastolic Fill)',
          coronary: 'LAD Coronary Artery',
          plaque: 'Atherosclerotic Plaque',
          myocardium: 'Anterior LV Myocardium',
        },
        legendItems: [
          { key: 'aortic', label: 'Ejection & Coronary Flow', color: '#B84A39' },
          { key: 'plaque', label: 'Lipid Plaque Stenosis', color: '#D9A438' },
          { key: 'ischemia', label: 'Ischemic Myocardium Zone', color: '#5A5573' },
        ],
        steps: [
          {
            step: '01',
            title: 'One-Way Valves & Thick LV Pumping',
            body: 'The left ventricular wall is ~3× thicker than the right, pairing alternating mitral and aortic valves for unidirectional ejection. Higher heart rate and systolic pressure multiply myocardial oxygen demand (HR × SBP).',
            formula: 'Myocardial O₂ Demand ∝ HR × SBP',
            takeaway: 'Chronic high resting heart rate or uncontrolled blood pressure overworks the left ventricle—routine home BP tracking and sodium restraint cut strain at the root.',
          },
          {
            step: '02',
            title: 'The Heart Feeds Itself During Diastole',
            body: 'Systolic wall tension squeezes intramyocardial vessels shut, so ~75–80% of left ventricular coronary blood flows only during diastole driven by diastolic BP. Racing from 72 to 150 bpm slashes diastole from 67% down to ~35%.',
            formula: 'CPP ≈ DBP − LVEDP',
            takeaway: 'If sudden palpitations or chest tightness strike, stop moving and sit quietly with slow breathing—lowering HR directly widens the coronary filling window.',
          },
          {
            step: '03',
            title: 'Poiseuille’s Law: The 70% Stenosis Cliff',
            body: 'Vascular resistance scales inversely with radius to the fourth power (R ∝ 1/r⁴). Plaques under 50% stay silent via vasodilator reserve, but beyond 70–85% any minor thickening or thrombus collapses flow abruptly.',
            formula: 'Flow Q ∝ ΔP · r⁴',
            takeaway: 'Feeling pain-free does not guarantee clean arteries—managing LDL-C, blood glucose, and avoiding tobacco keeps plaques from ever reaching the 70% cliff.',
          },
          {
            step: '04',
            title: 'Supply-Demand Gap: Angina vs Acute MI',
            body: 'Moderate-severe stenosis copes at rest but triggers chest pressure on stairs or cold wind once demand exceeds the ceiling (relieved by rest). Sudden plaque rupture occluding the vessel causes unremitting rest pain and myocardial infarction.',
            takeaway: 'Stop exertion immediately for pressure-like chest tightness; rest pain lasting > 15 minutes with sweating or radiation requires calling emergency services immediately.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 9 & 21).',
        simplificationNote: 'Model assumption: Single-vessel LAD lumped model combining diastolic time fraction, Poiseuille r⁴ stenosis resistance, and Rate-Pressure Product demand.',
      },
      skin: {
        shortName: 'Skin',
        title: 'Skin Microcirculation & Thermoregulation',
        subtitle: 'Integument · Hypothalamic Set Point, Vasomotor Valve & Evaporation',
        unitTag: 'UNIT 05 · THERMOREGULATION',
        calloutLabels: {
          epidermis: 'Epidermis',
          dermis: 'Dermis',
          capillary: 'Dermal Capillary Loops',
          sweatGland: 'Eccrine Sweat Gland Coil',
          pore: 'Sweat Pore & Evaporation',
          fat: 'Subcutaneous Adipose',
        },
        legendItems: [
          { key: 'vessel', label: 'Cutaneous Vasodilation / Constriction', color: '#B84A39' },
          { key: 'sweat', label: 'Sweat Duct & Evaporation', color: '#3B7A6C' },
          { key: 'heat', label: 'Evaporative Heat Flux', color: '#D49A3A' },
        ],
        steps: [
          {
            step: '01',
            title: 'Set Point: The Core Split Between Fever & Heatstroke',
            body: 'The preoptic hypothalamus acts like a thermostat (default 37.0°C). Infection pyrogens turn the thermostat UP to ~39°C (fever chills), whereas heatstroke keeps the thermostat at 37.0°C while environmental heat overwhelms cooling.',
            formula: 'Error ΔT = Core Temp − Set Point',
            takeaway: 'Fever is a raised thermostat (antipyretics reset it toward 37°C); heatstroke is cooling failure where ibuprofen does nothing and can harm dehydrated kidneys.',
          },
          {
            step: '02',
            title: 'Dermal Capillary Valve & Goosebumps',
            body: 'When core lags below set point (rising fever chills), skin capillaries constrict pale/cold and arrector pili raise hairs to conserve heat. During fever break or heat stress, vessels dilate wide to flush core heat to the surface.',
            takeaway: 'During shivering chills, use light comfort layers rather than heavy blankets; once hands warm and sweating begins, uncover promptly to shed heat.',
          },
          {
            step: '03',
            title: 'The High-Humidity “Dripping Sweat” Trap',
            body: 'Once air temperature approaches skin temperature (~35°C), radiation and convection stop working, leaving sweat evaporation as the sole exit. Above 80% relative humidity, saturated air blocks vaporization so dripping sweat cools poorly.',
            formula: 'Only Evaporated Sweat Cools; Dripping Sweat Does Not',
            takeaway: 'On muggy days, heavy sweating still allows core overheating—move to shade/AC, wet the skin, and run a fan to restore evaporative cooling immediately.',
          },
          {
            step: '04',
            title: 'Thermal Overload: Exhaustion to Heatstroke',
            body: 'When heat gain persistently exceeds dry + evaporative loss, core temperature surges past 40°C, triggering brain dysfunction (confusion, seizures, collapse) and multi-organ injury. Rapid active cooling comes first.',
            takeaway: 'Stop hot work or exercise immediately at the first sign of dizziness or nausea; confusion or collapse demands immediate cold-water cooling and emergency services.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 74).',
        simplificationNote: 'Model assumption: Couples BMR/shivering heat generation, cutaneous blood-flow dry loss, and humidity-attenuated sweat evaporation to contrast fever against heatstroke.',
      },
      ear: {
        shortName: 'Inner Ear',
        title: 'Inner Ear Canals, Otoliths & Epley Reset',
        subtitle: 'Vestibular Unit · 3D Gyroscope, BPPV Canalolithiasis & Repositioning',
        unitTag: 'UNIT 06 · VESTIBULAR SYSTEM',
        calloutLabels: {
          cochlea: 'Cochlea (Hearing Spiral)',
          utricle: 'Utricle & Saccule (Home Basin)',
          posteriorCanal: 'Posterior Semicircular Canal',
          orthoCanals: 'Superior / Lateral Canals',
          cupula: 'Ampulla Cupula (Sensory Sail)',
          otoliths: 'Calcium Carbonate Otoliths',
        },
        legendItems: [
          { key: 'otolith', label: 'Calcium Carbonate Otoliths', color: '#D9A438' },
          { key: 'cupula', label: 'Cupula Deflection (False Spin)', color: '#B84A39' },
          { key: 'endolymph', label: 'Endolymph & Epley Path', color: '#4B8EA3' },
        ],
        steps: [
          {
            step: '01',
            title: 'Normal Gyroscope: Turn, Sense, Stop Cleanly',
            body: 'Three orthogonal semicircular canals detect 3D head turns while a gelatinous "glue" anchors calcium carbonate otoliths inside the utricle to sense gravity. When a healthy head turns, endolymph briefly lags and nudges the cupula—and the instant your head stops, fluid and cupula snap upright with zero dizziness.',
            formula: 'Head Turns → Brief Inertial Bend → Head Stops, 0° Vertigo',
            takeaway: 'Because balance and hearing sit in separate chambers, pure BPPV causes brief spinning without sudden hearing loss or limb weakness.',
          },
          {
            step: '02',
            title: 'Why Otoliths Detach into the Posterior Canal',
            body: 'Natural aging, low calcium/vitamin D, chronic fatigue, minor head bumps, or prolonged bed rest weaken the utricular gel bed. Heavy calcium carbonate crystals peel off and sink by gravity into the lowest-hanging posterior semicircular canal (~85% of BPPV). While the head stays still, settled stones cause no spinning.',
            takeaway: 'BPPV is strictly position-triggered and rest-relieved—when bed-roll spinning hits, hold your head still instead of panicking.',
          },
          {
            step: '03',
            title: 'False Spin: Your Head Stopped, the Stones Did Not',
            body: 'In stark contrast to a healthy turn, once you lie down or roll over, your head has already stopped—yet loose heavy crystals keep tumbling down the curved canal for 20–45 seconds like a syringe plunger, dragging endolymph and bending the cupula continuously so the brain screams "violent spin" until the stones hit bottom.',
            formula: 'Head Still + Rolling Stones → False Spin (< 60s)',
            takeaway: 'Remember the 60-second rule: brief bed-roll vertigo points to BPPV; continuous hours-long vertigo with double vision or slurred speech demands emergency stroke care.',
          },
          {
            step: '04',
            title: 'Epley Reset: Gravity Rolls Physical Stones Home',
            body: 'Detached otoliths are solid inorganic crystals—pills or blood-thinning IV infusions cannot dissolve them. Once a clinician identifies the affected ear, four timed Epley gravity angles guide the crystals up and over the common crus crest back into the spacious utricle to dissolve or re-adhere.',
            takeaway: 'Confirm left vs right ear with an ENT or neurology exam before repositioning—avoid violent random head shaking at home.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 56) & AAO-HNS BPPV Clinical Practice Guideline.',
        simplificationNote: 'Model assumption: Models posterior-canal canalolithiasis (~85% of BPPV), illustrating gravity drag, cupula bend, and 4-stage Epley clearing.',
      },
      eye: {
        shortName: 'Eye',
        title: 'Anterior Chamber Aqueous Flow & Acute Glaucoma',
        subtitle: 'Vision Unit · Pupil Dilation, Angle Closure & Goldmann IOP',
        unitTag: 'UNIT 07 · OCULAR PRESSURE',
        calloutLabels: {
          cornea: 'Cornea Dome (Anterior Roof)',
          iris: 'Iris Curtain (Pupil Control)',
          lens: 'Crystalline Lens',
          drainAngle: "Trabecular Meshwork / Schlemm's Canal",
          ciliary: 'Ciliary Body (Aqueous Source)',
          opticNerve: 'Optic Nerve Head (Pressure Target)',
        },
        legendItems: [
          { key: 'aqueous', label: 'Aqueous Humor Flow', color: '#4B8EA3' },
          { key: 'drain', label: 'Trabecular Drain (Open / Blocked)', color: '#2B6E5B' },
          { key: 'stress', label: 'High-IOP Optic Compression', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: 'Inflow vs Drain: Maintaining 10–21 mmHg IOP',
            body: 'The ciliary body continuously secretes clear aqueous humor that flows around the lens, through the pupil, and drains out via the trabecular meshwork at the iridocorneal angle. Balanced inflow and outflow keep IOP steady at 10–21 mmHg.',
            formula: 'IOP = Pv + F / C (Goldmann Equation)',
            takeaway: 'Glaucoma nerve loss is irreversible—adults over 40 or with family history or farsightedness benefit greatly from annual IOP and optic-disc checks.',
          },
          {
            step: '02',
            title: 'Dark-Room Screen Use Dilates & Crowds the Angle',
            body: 'Scrolling in a pitch-dark room triggers reflex pupil dilation (from ~3 mm to 7+ mm), bunching thick iris folds toward the outer rim. Wide angles (~34°) stay safe, whereas shallow angles (<20°) rapidly narrow toward closure.',
            takeaway: 'Always keep a soft ambient lamp on when using screens at night to prevent maximal pupil dilation in narrow-angle eyes.',
          },
          {
            step: '03',
            title: 'Angle Lock: Sudden IOP Spike & Rainbow Halos',
            body: 'When the bunched iris seals against the trabecular meshwork while fluid keeps secreting, outflow plummets and IOP skyrockets past 45–60 mmHg within hours. High pressure forces water into the cornea, causing foggy vision and rainbow halos around lights.',
            formula: 'Collapsed Outflow C → IOP > 45 mmHg',
            takeaway: 'If dark-room eye ache, fogging, or rainbow halos around lights appear, turn on bright lights immediately and seek urgent ophthalmology care if unresolved.',
          },
          {
            step: '04',
            title: 'Optic Nerve Stress & Misleading Nausea/Headache',
            body: 'Because the sclera is tough, extreme pressure crushes the posterior optic nerve head—threatening permanent blindness within hours. Intense trigeminal-vagal reflexes trigger severe unilateral headache and vomiting often mistaken for migraine or gastritis.',
            takeaway: 'Rock-hard aching eye plus headache and vomiting is an urgent ophthalmic emergency—never take painkillers and wait until morning.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 50) & AAO Primary Angle-Closure PPP.',
        simplificationNote: 'Model assumption: Uses Goldmann steady-state outflow mechanics to contrast narrow-angle closure against wide-angle safety in low light.',
      },
      liver: {
        shortName: 'Liver',
        title: 'Hepatic Lobule Detox & Drug-Alcohol Injury',
        subtitle: 'Metabolic Unit · Zone 3 Enzymes, ALDH2 Flush & GSH Depletion',
        unitTag: 'UNIT 08 · HEPATIC LOBULE',
        calloutLabels: {
          portalTriad: 'Portal Triad (Vein / Artery / Bile)',
          sinusoid: 'Hepatic Sinusoids (Radial Flow)',
          hepatocytes: 'Hepatocyte Plates',
          centralVein: 'Central Vein',
          zone3: 'Zone 3 Pericentral Ring (High-Risk)',
          gshShield: 'Glutathione (GSH) Antioxidant Shield',
        },
        legendItems: [
          { key: 'gsh', label: 'Glutathione (GSH) Shield', color: '#2B6E5B' },
          { key: 'acetaldehyde', label: 'Acetaldehyde Load (ALDH2)', color: '#D99B26' },
          { key: 'napqi', label: 'NAPQI Overflow (Zone 3 Injury)', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: 'Hexagonal Lobule: Radial Chemical Processing',
            body: 'Nutrient- and drug-rich portal venous blood enters outer portal triads and flows inward through sinusoids to the central vein. Inner Zone 3 hepatocytes receive the lowest oxygen yet carry the highest CYP2E1 enzyme load—making them ground zero for drug toxins.',
            formula: 'Portal Triad (Zone 1) → Sinusoids → Central Vein (Zone 3)',
            takeaway: 'Liver parenchyma lacks pain nerves; early alcohol or drug injury feels silent, so preventing dose stacking matters far more than waiting for pain.',
          },
          {
            step: '02',
            title: 'Alcohol Flush Truth: Toxic Acetaldehyde, Not Tolerance',
            body: 'Ethanol first converts into carcinogenic acetaldehyde, then clears via ALDH2. Roughly 35–45% of East Asians carry deficient ALDH2 variants, causing rapid acetaldehyde buildup, facial flushing, and palpitations—drinking more never repairs the missing enzyme.',
            formula: 'Ethanol → [Toxic Acetaldehyde] ✕ ALDH2 Deficiency',
            takeaway: 'Flushing after one drink is a genetic toxicity alarm—skipping alcohol protects against esophageal cancer and liver strain.',
          },
          {
            step: '03',
            title: 'Acetaminophen Ceiling & the Glutathione (GSH) Shield',
            body: 'At normal doses, acetaminophen (paracetamol/Tylenol) clears safely while small amounts of toxic NAPQI from CYP2E1 are instantly neutralized by glutathione (GSH). Stacking multiple combination cold/flu remedies silently pushes 24h intake past 3000–4000 mg.',
            formula: 'Safe Pathways Saturate → NAPQI Spikes → GSH Drains',
            takeaway: 'Always check active-ingredient labels for acetaminophen/paracetamol and never combine two multi-symptom cold remedies containing it.',
          },
          {
            step: '04',
            title: 'Alcohol + Tylenol + Fasting: Zone 3 Necrosis',
            body: 'Alcohol induces CYP2E1 to generate extra NAPQI while prolonged fasting lowers baseline GSH. Once GSH drops below ~25%, unneutralized NAPQI destroys Zone 3 mitochondria—causing fulminant liver failure that often feels deceptively mild during the first 24 hours.',
            takeaway: 'Avoid alcohol completely while taking acetaminophen; for any suspected overdose, go to the ER immediately with all pill boxes for timely NAC antidote evaluation.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 71) & Goodman & Gilman.',
        simplificationNote: 'Model assumption: Single-lobule Zone 3 model illustrating ALDH2 acetaldehyde buildup, CYP2E1 induction, and GSH depletion thresholds.',
      },
      brain: {
        shortName: 'Brain',
        title: 'Monro-Kellie Rigid Vault & ICP Crisis',
        subtitle: 'Neuro Unit · CSF Buffering, Lucid Interval & Herniation Cliff',
        unitTag: 'UNIT 09 · INTRACRANIAL PRESSURE',
        calloutLabels: {
          skull: 'Rigid Cranial Vault (Fixed Bone)',
          hematoma: 'Epidural Hematoma (Biconvex Lens)',
          csf: 'CSF Ventricular Buffer',
          cortex: 'Cerebral Hemispheres (Midline Shift)',
          artery: 'Middle Meningeal Artery',
          brainstem: 'Brainstem & Foramen Magnum',
        },
        legendItems: [
          { key: 'csf', label: 'CSF Compensatory Buffer', color: '#4B8EA3' },
          { key: 'hematoma', label: 'Epidural Arterial Hematoma', color: '#B84A39' },
          { key: 'brainstem', label: 'Brainstem Compression / Herniation', color: '#5A5573' },
        ],
        steps: [
          {
            step: '01',
            title: 'Monro-Kellie Doctrine: Zero-Sum Rigid Box',
            body: 'The adult skull is an unyielding rigid container holding brain (~80%), blood (~10%), and cerebrospinal fluid (~10%). Because total volume is fixed, any expanding blood clot must displace an equal volume of CSF or venous blood—or pressure spikes.',
            formula: 'V_brain + V_blood + V_CSF + V_mass = Constant',
            takeaway: 'Because the skull cannot expand outward, delayed deterioration after any head impact always warrants serious attention.',
          },
          {
            step: '02',
            title: 'The Deceptive "Lucid Interval" Trap',
            body: 'After a temporal head bump tears the middle meningeal artery, the first 0–42 mL of bleeding is masked as CSF squeezes down into the spinal canal, keeping ICP near 10–17 mmHg. The injured person talks and feels fine while the hematoma silently expands.',
            takeaway: 'Never let someone sleep alone behind a locked door for 24–48h after a head blow; check alertness regularly and get an urgent head CT for any worsening headache or vomiting.',
          },
          {
            step: '03',
            title: 'Exponential Compliance Cliff & Midline Shift',
            body: 'Once hematoma volume passes ~48 mL, the CSF buffer runs dry and the pressure-volume curve turns sharply vertical. Each extra few milliliters shoots ICP past 30–60 mmHg, collapsing cerebral perfusion pressure (CPP = MAP − ICP) and pushing brain midline across.',
            formula: 'CPP = MAP − ICP (Exponential Cliff > 25 mmHg)',
            takeaway: 'Protect the cervical spine after trauma; where C-spine injury is ruled out, gentle 30° head elevation helps jugular venous drainage while awaiting emergency care.',
          },
          {
            step: '04',
            title: 'Brainstem Herniation: Vomiting, Stupor & Blown Pupil',
            body: 'Trapped brain tissue is forced downward through the tentorial notch or foramen magnum, crushing oculomotor nerves and respiratory centers—producing projectile vomiting, deepening coma, and a dilated unreactive pupil on the bleed side.',
            takeaway: 'Repeated vomiting, deepening drowsiness, confusion, seizures, or unequal pupils after a head bump is a top-priority emergency—call EMS immediately for CT and neurosurgery.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 62) & ATLS Head Trauma Guidelines.',
        simplificationNote: 'Model assumption: Exponential Monro-Kellie compliance curve capturing CSF displacement plateau and acute epidural hematoma herniation.',
      },
      immune: {
        shortName: 'Anaphylaxis',
        title: 'Anaphylaxis · Mast Cell Storm & Laryngeal Edema',
        subtitle: 'Immune Emergency · Histamine Shock, Airway Closure & IM Epinephrine',
        unitTag: 'UNIT 10 · ANAPHYLAXIS & AIRWAY',
        calloutLabels: {
          mastCell: 'Mast Cells (IgE Degranulation)',
          capillary: 'Submucosal Capillaries (Dilation & Leak)',
          vocalCords: 'Vocal & False Folds (Angioedema)',
          glottis: 'Glottic Airway Slit (1/r⁴ Resistance)',
          epiglottis: 'Epiglottis (Supraglottic Inlet)',
          smoothMuscle: 'Tracheal Smooth Muscle (Spasm / β₂)',
        },
        legendItems: [
          { key: 'histamine', label: 'Mast Cell Histamine Granules', color: '#D68F22' },
          { key: 'capillary', label: 'Dilated Leaky Microvessels', color: '#C44234' },
          { key: 'airway', label: 'Glottic Inspiratory Airflow', color: '#3E8DA0' },
        ],
        steps: [
          {
            step: '01',
            title: 'The Trigger: IgE Cross-Linking Detonates Mast Cells',
            body: 'Stationed right beside laryngeal mucosa and microvessels sit mast cells armed with Y-shaped IgE antibodies. When a sensitized person encounters peanuts, shellfish, penicillin, or venom again, the allergen bridges adjacent IgE receptors—triggering calcium influx within seconds and blasting preformed histamine and leukotrienes into tissue.',
            formula: 'Allergen + Dual IgE Cross-Link (FcεRI) → Explosive Degranulation',
            takeaway: 'Anyone with prior severe allergies should double-check food labels for hidden triggers and carry prescribed epinephrine auto-injectors at all times.',
          },
          {
            step: '02',
            title: 'Vasodilation & Plasma Leak: Distributive Shock in Minutes',
            body: 'Surging histamine fires endothelial H1 receptors: nitric oxide rapidly dilates systemic arterioles (crashing vascular resistance SVR) while endothelial gaps tear open so up to 35% of plasma leaks out of the bloodstream. Wider vessels plus depleted volume plunge Mean Arterial Pressure below 65 mmHg, starving brain perfusion.',
            formula: 'MAP ≈ CO × SVR (Histamine → SVR Collapse + Capillary Leak → Shock)',
            takeaway: 'Sudden pallor, dizziness, or fainting during an allergy means blood pressure is crashing: call EMS immediately and lay the person flat with legs elevated if breathing permits—never stand them upright.',
          },
          {
            step: '03',
            title: 'Laryngeal Edema: Loose Glottic Tissue Seals via 1/r⁴',
            body: 'Submucosal tissue around the epiglottis and vocal cords (Reinke’s space) is extraordinarily loose. Leaked plasma balloons the folds inward like water-logged pillows across the narrow glottis. By Poiseuille’s Law, halving airway radius multiplies airflow resistance 16-fold—creating high-pitched inspiratory stridor just minutes before total suffocation.',
            formula: 'Airway Resistance R ∝ 1 / r⁴ (Half Radius → 16× Resistance → Stridor)',
            takeaway: 'Even subtle hoarseness, throat tightness, trouble swallowing saliva, or noisy high-pitched inhalation during an allergy is a top-tier airway emergency—act immediately!',
          },
          {
            step: '04',
            title: 'The One Lifesaver: Outer-Thigh IM Epinephrine (Not Antihistamine Pills)',
            body: 'Oral antihistamines take 30–60 minutes and only calm skin itching—they cannot lift blood pressure or shrink a swollen throat. Immediate intramuscular epinephrine in the outer mid-thigh (0.3–0.5 mg adult) acts on both fronts: α₁ vasoconstriction restores MAP and decongests laryngeal swelling, while β₂ activation opens bronchi and elevates cAMP to halt further mast-cell degranulation.',
            formula: 'IM Epinephrine: α₁ Vasoconstriction/Decongestion + β₂ Bronchodilation',
            takeaway: 'At the first sign of hoarseness, throat tightness, stridor, or faintness, inject outer-thigh IM epinephrine and call EMS—and always go to the ER for 4–6+ hours to guard against biphasic rebound.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 35); World Allergy Organization (WAO) 2020 Anaphylaxis Guidance.',
        simplificationNote: 'Model assumption: Lumped anaphylaxis model coupling IgE degranulation kinetics, SVR/plasma-leak hypotension, Poiseuille 1/r⁴ glottic resistance, and α₁/β₂ IM epinephrine pharmacodynamics.',
      },
      airway: {
        shortName: 'Airway',
        title: 'Airway Epiglottis & Heimlich Physics',
        subtitle: 'Rescue Unit · Epiglottis Valve, Cough Rule & Lung Air-Cannon',
        unitTag: 'UNIT 10 · AIRWAY & HEIMLICH',
        calloutLabels: {
          epiglottis: 'Epiglottis (Swallow Lid)',
          glottis: 'Glottis (Impaction Narrowing)',
          trachea: 'Anterior Trachea (C-Rings)',
          esophagus: 'Posterior Esophagus',
          lungBellows: 'Lung Bellows (~2.3 L FRC)',
          diaphragm: 'Diaphragm Dome (Piston)',
        },
        legendItems: [
          { key: 'epiglottis', label: 'Elastic Epiglottis Flap', color: '#C8922E' },
          { key: 'bolus', label: 'Food Bolus / Obstruction', color: '#B84A39' },
          { key: 'airjet', label: 'Boyle’s Law Expulsive Jet', color: '#2F6E60' },
        ],
        steps: [
          {
            step: '01',
            title: 'Pharyngeal Crossroads: Epiglottis Seals the Windpipe',
            body: 'Air and food share the pharynx—the C-ringed trachea sits directly in front while the muscular esophagus lies behind. During breathing the epiglottis stands open; the instant swallowing fires, the larynx rises and the leaf-shaped epiglottis folds down tightly to guide food safely into the esophagus.',
            formula: 'Swallow Reflex (< 1 s): Larynx Lift + Epiglottis Seal + Vocal Cord Closure',
            takeaway: 'Avoid laughing, talking sharply, or gasping with chewy food in your mouth so the split-second epiglottic seal is never mistimed.',
          },
          {
            step: '02',
            title: 'Why Water, Swallowing Bread, or Upright Slaps Wedge It Deeper',
            body: 'Once a bolus slips past the epiglottis and catches at the narrow glottis, the windpipe sits right in front of the esophagus. Drinking water, swallowing rice, or slapping an upright back adds downward hydrostatic and gravity force—wedging the object tighter and filling the last air gap!',
            formula: 'Downward Push / Gravity → Deeper Impaction → Higher Expulsion Threshold',
            takeaway: 'Never offer water, bread, or blind finger sweeps to someone choking—and never slap an upright back casually.',
          },
          {
            step: '03',
            title: 'The Golden Line: If They Can Cough Loudly, Do Not Interfere',
            body: 'An effective forceful cough is the decisive triage line. As long as the person can cough loudly and pull air in (partial obstruction), their own respiratory muscles generate 65–95 cmH₂O bursts—stronger than manual maneuvers. Slapping their back disrupts coughing rhythm and risks lodging the bolus deeper.',
            formula: 'Forceful Cough Peak: 65–95 cmH₂O > Manual Back Slap',
            takeaway: 'Loud cough or speech = NO water, NO back slaps, NO abdominal thrusts—stay close and encourage strong coughing while leaning slightly forward.',
          },
          {
            step: '04',
            title: 'Heimlich Physics: Lifting the Diaphragm Turns Lungs into an Air-Cannon',
            body: 'When coughing falls silent, speech vanishes, and the person clutches their throat (complete obstruction, ~4-min hypoxia window), stand behind them and deliver brisk inward-upward thrusts two fingers above the navel. Elevating the diaphragm compresses ~2.3 L of residual lung air via Boyle’s Law into a sharp upward pressure jet that pops the bolus out.',
            formula: 'P₁·V₁ = P₂·V₂ (Diaphragm Lift ΔV → 50–100 cmH₂O Upward Jet)',
            takeaway: 'Silent conscious adult choking = inward-upward Heimlich thrusts; infants <1 yr = 5 head-down back blows + 5 chest thrusts (NO abdominal thrusts); pregnant/obese = chest thrusts; unconscious = immediate CPR + EMS.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 38, 64) & AHA/ERC FBAO First-Aid Guidelines.',
        simplificationNote: 'Model assumption: Ideal-gas Boyle’s Law compression of 2.3 L FRC scaled for chest-wall compliance to contrast effective cough, water wedging, and Heimlich air-cannon expulsion.',
      },
      vein: {
        shortName: 'Deep Vein',
        title: 'Lower-Limb Deep Vein Valves & Calf Pump',
        subtitle: 'Peripheral Circulation · One-Way Valves, Sitting DVT & PE Prevention',
        unitTag: 'UNIT 10 · VENOUS RETURN & DVT',
        calloutLabels: {
          muscle: 'Calf Muscle Pump (Soleus / Gastrocnemius)',
          valve: 'Bicuspid Venous Valve (One-Way Check)',
          thrombus: 'Valve Sinus Stasis & DVT Clot',
          embolus: 'Detached Embolus (To Right Heart → Lung)',
          wall: '3-Layer Deep Vein Wall & Hydrostatic Column',
        },
        legendItems: [
          { key: 'muscle', label: 'Calf Muscle Pump ("Second Heart")', color: '#B35B52' },
          { key: 'valve', label: 'Bicuspid One-Way Venous Valves', color: '#3A6B7C' },
          { key: 'thrombus', label: 'Valve-Sinus DVT Clot / Embolus', color: '#962328' },
        ],
        steps: [
          {
            step: '01',
            title: 'The "Second Heart": Calf Muscle Pump & One-Way Valves',
            body: 'When seated or standing, deep leg veins must lift blood against a ~1.2 m, ~90 mmHg gravity column. Deep veins sit inside the soleus and gastrocnemius muscles with stacked bicuspid valves: muscle contraction squeezes blood upward, and relaxation snaps valves shut to block reflux—cutting ankle pressure to ~25 mmHg.',
            formula: 'Ankle Pump → Flow ×3–5, Ankle Venous Press. 90 → 25 mmHg',
            takeaway: 'During desk work or long flights, perform 20–30 full ankle pumps (flex up, point down) every hour to fire your calf muscle pump in place.',
          },
          {
            step: '02',
            title: 'Motionless Sitting: Hypoxic Stasis Inside Valve Sinuses',
            body: 'Sitting still for hours shuts down the calf pump. Hydrostatic pressure stays near 85–90 mmHg and venous velocity crawls, turning the cupped pockets behind each valve leaflet into hypoxic low-shear eddies where clotting factors accumulate—igniting the stasis arm of Virchow’s triad.',
            formula: 'Virchow’s Triad = Venous Stasis + Endothelial Injury + Hypercoagulability',
            takeaway: 'Uncross your legs (crossing compresses the popliteal vein behind the knee), hydrate steadily, and pump your ankles or walk briefly every hour.',
          },
          {
            step: '03',
            title: 'Deep Vein Thrombosis (DVT): Clot Growth & One-Sided Swelling',
            body: 'After 6–8+ hours of sustained stasis, fibrin strands and red cells weave a dark-red thrombus propagating up out of the valve sinus. Blocked outflow drives fluid into calf tissues, producing sudden unilateral calf swelling (often ≥3 cm thicker), tightness, deep ache, and mild warmth.',
            takeaway: 'Sudden swelling and deep pain in ONE calf after prolonged sitting, travel, or surgery is a DVT red flag—never brush it off as a routine cramp.',
          },
          {
            step: '04',
            title: 'Fatal Pitfall: Never Massage or Heat — Prevent Pulmonary Embolism',
            body: 'Fresh deep venous clots are fragile and loosely anchored. Applying hot packs dilates the vein while massaging or kneading applies mechanical shear—breaking the clot loose into an unobstructed highway (IVC → right heart → pulmonary artery) to cause lethal acute pulmonary embolism (PE).',
            formula: 'Deep Leg Vein → IVC → Right Heart → Pulmonary Artery (Fatal PE)',
            takeaway: 'Golden rule for sudden one-sided calf swelling: ZERO massage, ZERO heat, minimize walking, and get a venous Doppler ultrasound promptly; call EMS for any chest pain or shortness of breath.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 15: Venous Valves & Muscle Pump) & ACCP/ESC DVT/PE Guidelines.',
        simplificationNote: 'Model assumption: Lumped deep calf venous segment linking sitting hours, hourly ankle-pump unloading, valve-sinus thrombus growth, and shear-induced PE risk.',
      },
      spine: {
        shortName: 'Lumbar Disc',
        title: 'Lumbar Intervertebral Disc & Nerve Root',
        subtitle: 'Spine Biomechanics · Sponge Nutrition, Herniation & Hip-Hinge Lifting',
        unitTag: 'UNIT 11 · LUMBAR DISC & NERVE ROOT',
        calloutLabels: {
          vertebra: 'L4–L5 Vertebral Cutaway (Cortical + Trabecular)',
          annulus: 'Concentric Annulus Fibrosus (±30° Lamellae)',
          nucleus: 'Hydrated Nucleus Pulposus (Sponge Gel Core)',
          herniation: 'Posterolateral Extrusion (Beside Narrow PLL)',
          nerve: 'Exiting Lumbar Nerve Root & DRG',
        },
        legendItems: [
          { key: 'annulus', label: 'Annulus Fibrosus / Endplates', color: '#D8C6A8' },
          { key: 'nucleus', label: 'Nucleus Pulposus (Sponge Core)', color: '#4CA2B6' },
          { key: 'nerve', label: 'Extrusion & Nerve Root Stress', color: '#D4684B' },
        ],
        steps: [
          {
            step: '01',
            title: 'Annulus Wraps Nucleus: The Avascular "Sponge Effect"',
            body: 'Each lumbar disc is a hydraulic shock absorber: braided ±30° concentric collagen rings (annulus fibrosus) tightly contain an ~80%-water proteoglycan gel core (nucleus pulposus). Adult discs have virtually no blood vessels—they depend on cyclic loading and unloading to squeeze waste out and draw water and glucose back in through porous cartilaginous endplates.',
            formula: 'Disc Nutrition ∝ Cyclic Load–Unload Osmotic Pumping Across Endplates',
            takeaway: 'Motionless sitting starves discs faster than gentle walking: stand and stroll 2 minutes every 45 minutes to re-hydrate the sponge.',
          },
          {
            step: '02',
            title: 'Slouching & Straight-Leg Bending: Anterior Wedge & Lever Spike',
            body: 'Slouching on a sofa or bending with straight legs flattens lumbar lordosis, tipping L4 forward into an anterior wedge. Worse, straight-leg bending lengthens the spinal moment arm so L4–L5 pressure rockets from ~0.5 MPa upright to ~1.1 MPa slouched and >2.2 MPa lifting 20 kg—while sustained pressure locks down sponge fluid exchange.',
            formula: 'L4–L5 Pressure: Stand ~0.5 MPa → Slouch ~1.1 MPa → Straight-Leg 20 kg ~2.3 MPa',
            takeaway: 'Slouching only rests your muscles while doubling disc load—support your lower back in neutral lordosis and never bend straight-legged to lift.',
          },
          {
            step: '03',
            title: 'Posterolateral Weak Zone: Nucleus Extrudes Past the Annulus',
            body: 'Squeezed from the front like a jelly donut, the hydrated nucleus shifts posteriorly. Because the Posterior Longitudinal Ligament (PLL) reinforces the midline but narrows laterally, the thinner posterolateral annular rings take the brunt—forming radial fissures, annular bulging, or frank herniation.',
            formula: 'Anterior Wedge + Narrow Lateral PLL → Posterolateral Disc Herniation',
            takeaway: 'Bending plus twisting is the #1 tear mechanism for posterior annular fibers—always pivot your feet instead of twisting your loaded spine.',
          },
          {
            step: '04',
            title: 'Nerve Root Impingement & The Hip-Hinge Lifting Cure',
            body: 'Right behind the posterolateral disc sits the intervertebral foramen where the lumbar nerve root and Dorsal Root Ganglion (DRG) exit toward the sciatic nerve. Direct nuclear contact plus inflammation fires electric pain down the leg. Switching to a close-load hip-hinge squat with a braced neutral spine cuts the lever arm and slashes disc pressure ~45–50%, keeping the nerve root completely free!',
            formula: 'Hip-Hinge Squat + Load Close → Moment Arm Halved, Disc Pressure −45–50%',
            takeaway: 'Lift safe: load tight to your body, hinge hips & bend knees, brace neutral spine, drive with legs. Seek emergency care for saddle numbness, bladder/bowel loss, or foot drop.',
          },
        ],
        references: 'Reference: Nachemson (1976) & Wilke et al. (1999) In Vivo Intradiscal Pressure Studies; Urban & Roberts (2003) Disc Nutrition & Endplate Diffusion.',
        simplificationNote: 'Model assumption: Lumped L4–L5 biomechanical model coupling flexion wedge angle, load lever arm, and hip-hinge offloading to intradiscal pressure, sponge nutrition, and nerve root compression.',
      },
      tooth: {
        shortName: 'Tooth',
        title: 'Molar Enamel, Dentin Tubules & Caries Prevention',
        subtitle: 'Dental Hard Tissue · Stephan pH 5.5 Curve, Brännström Fluid Theory & Pulpitis',
        unitTag: 'UNIT 17 · DENTAL CARIES',
        calloutLabels: {
          enamel: 'Pearlescent Enamel Crown (pH 5.5 Barrier)',
          cariesPit: 'Proximal Plaque Biofilm & Caries Pit (+X)',
          dentinTubules: 'Golden Dentin Tubules (Brännström Channels)',
          pulpNerve: 'Crimson Pulp Chamber & Trigeminal Nerves',
        },
        legendItems: [
          { key: 'enamel', label: 'Pearlescent Enamel / Fluorapatite Shield', color: '#4BA38E' },
          { key: 'caries', label: 'Interproximal Plaque & Acid Caries Pit', color: '#9A6E1E' },
          { key: 'tubules', label: 'Hydrodynamic Dentin Tubule Fluid Flow', color: '#3C92B8' },
          { key: 'pulp', label: 'Crimson Pulp Nerves & Pressure Chamber', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: 'How Cavities Start: Plaque Acids Breach Critical pH 5.5',
            body: 'Sugar does not corrode teeth directly—plaque bacteria hiding on tooth surfaces (especially tight proximal contacts) ferment sugar within minutes into organic acids that plunge surface pH below 5.5. Hydroxyapatite crystals then lose calcium and phosphate ions (demineralization) until salivary bicarbonate slowly buffers pH back up over 30–40 minutes.',
            formula: 'Enamel Critical Demin pH = 5.5  |  Ca₁₀(PO₄)₆(OH)₂ + 8H⁺ ⇌ 10Ca²⁺ + 6HPO₄²⁻ + 2H₂O',
            takeaway: 'Cavities grow when daily demineralization outpaces repair; rinsing with plain water after eating speeds salivary buffering.',
          },
          {
            step: '02',
            title: 'Why All-Day Sweet Sipping Destroys Enamel Faster Than One Meal',
            body: 'Caries severity tracks total minutes spent below pH 5.5 far more closely than total sugar grams. On the Stephan curve below, drinking a sweet beverage with lunch causes one 30-minute dip followed by hours of remineralization—whereas sipping the exact same drink every 20 minutes repeatedly resets pH into an all-day acid bath with zero recovery window!',
            formula: 'Net Enamel Loss ∝ Cumulative Minutes at (pH < Critical pH)  [Frequency >> Single Dose]',
            takeaway: 'Enjoy sweets or sweet drinks consolidated with a meal—never sip them slowly across the whole workday.',
          },
          {
            step: '03',
            title: 'Why Ice Water Triggers Sharp Twinges: Brännström Hydrodynamic Theory',
            body: 'Once acid erosion, caries, or harsh horizontal scrubbing breaches enamel, underlying golden dentin is exposed—packed with 20,000–50,000 fluid-filled micron tubules per mm² reaching straight to the pulp. Cold water or sweets cause abrupt thermal/osmotic fluid shifts inside these tubules, mechanically tugging A-delta nerve endings at the pulp horn for a sharp twinge that stops seconds after the trigger leaves.',
            formula: 'Brännström Effect: ΔT / ΔΠ → Rapid Tubule Fluid Shift (>1200 μm/s) → A-δ Mechanoreceptor Firing',
            takeaway: 'Brief sharp pain that stops as soon as cold leaves signals dentin sensitivity or shallow caries—switch to gentle brushing, fluoride care, and early fillings.',
          },
          {
            step: '04',
            title: 'Daily Flossing, Low-Rinse Fluoride & Acute Pulpitis Red Flags',
            body: 'Toothbrush bristles miss ~40% of tooth surfaces between tight contacts—requiring daily flossing to disrupt interproximal plaque. Brushing with fluoride toothpaste and spitting without heavy rinsing leaves F⁻ ions to form tighter fluorapatite (lowering critical pH to ~4.8). Once deep decay reaches the rigid enclosed pulp chamber, swelling spikes intrapulpal pressure—causing lingering pain after cold/hot contact and severe nocturnal throbbing when lying flat: a clear sign for prompt dental care.',
            formula: 'Fluorapatite Shield: Critical pH 5.5 → ~4.8  |  Pulpitis: Lingering Pain + Nocturnal Supine Throbbing',
            takeaway: 'Prevent decay with daily flossing + “spit, don’t rinse” fluoride toothpaste; lingering thermal pain or nocturnal lying-flat throbbing requires prompt dental treatment.',
          },
        ],
        references: 'Reference: Fejerskov & Kidd (Dental Caries), Stephan (1940) Plaque pH Curve, Brännström Hydrodynamic Theory & ADA Caries Prevention Guidelines.',
        simplificationNote: 'Model assumption: Couples 120-min Stephan pH kinetics, fluoride critical-pH shift, tubule fluid velocity, and closed-chamber pulp pressure to illustrate demineralization, sensitivity, and pulpitis.',
      },
      thyroid: {
        shortName: 'Thyroid',
        title: 'Thyroid Follicle & Pituitary TSH Axis',
        subtitle: 'Endocrine · T3/T4 Metabolic Throttle, Colloid Store & HPT Feedback',
        unitTag: 'UNIT 12 · ENDOCRINE & HPT AXIS',
        calloutLabels: {
          pituitary: 'Hypothalamus–Anterior Pituitary (TSH Hub)',
          gland: 'Butterfly Thyroid Gland (Anterior Trachea)',
          follicle: 'Magnified Follicular Epithelium (Iodine Factory)',
          colloid: 'Amber Colloid Lumen (Thyroglobulin Reserve)',
          tshAxis: 'Descending TSH Command Signal (Pituitary → Thyroid)',
          t4Axis: 'Ascending T3/T4 Negative Feedback (Thyroid → Pituitary)',
        },
        legendItems: [
          { key: 'colloid', label: 'Follicle Colloid / T3·T4 Hormone', color: '#E2A83B' },
          { key: 'tsh', label: 'Inverse Pituitary TSH Signal', color: '#2F6E60' },
          { key: 'gland', label: 'Thyroid Parenchyma & Vessels', color: '#C46350' },
        ],
        steps: [
          {
            step: '01',
            title: 'Butterfly Gland & Follicle Factory: Trapping Iodine into Colloid',
            body: 'Wrapping the front of the trachea just below the Adam’s apple, the butterfly-shaped thyroid consists of millions of microscopic spheres called follicles. Single-layer cuboidal thyrocytes actively pump iodide from blood to synthesize thyroglobulin and store 2–3 months of ready hormone inside the glowing amber colloid lumen.',
            formula: 'Dietary I⁻ + Tyrosine → Thyroglobulin in Colloid Lumen → T4 / T3',
            takeaway: 'Chronic iodine deficiency starves hormone production and triggers high-TSH gland enlargement (goiter); normal iodized salt easily covers the ~150 μg/day adult need.',
          },
          {
            step: '02',
            title: 'T3/T4 Metabolic Throttle: Heat, Heart Rate & Sympathetic Tone',
            body: 'Released T4 converts in target tissues into potent T3, entering cell nuclei to accelerate mitochondrial oxidation and Na⁺/K⁺-ATPase energy burn (BMR). Simultaneously, T3 upregulates cardiac β₁ adrenergic receptors—too much hormone sparks heat intolerance, hand tremors, palpitations, irritability, and weight loss; too little causes cold intolerance, sluggishness, puffiness, and depressed mood.',
            formula: 'Nuclear T3 Binding → Mitochondrial Heat↑ + Cardiac β₁ Receptors↑ → BMR & HR Surge',
            takeaway: 'Unexplained persistent irritability, tremor, and weight loss—or chronic fatigue, low mood, coldness, and swelling—should not simply be blamed on willpower or personality; a routine thyroid blood panel checks the physiology directly.',
          },
          {
            step: '03',
            title: 'The #1 Lab Report Trap: Pituitary TSH Moves in the OPPOSITE Direction',
            body: 'The hypothalamus (TRH) and anterior pituitary (TSH) act as a precision negative-feedback thermostat governed by a log-linear inverse curve. When the thyroid underperforms and blood FT4 dips (hypothyroidism), the pituitary shouts louder—driving TSH sky-high. When the thyroid races ahead and FT4 spikes (hyperthyroidism), strong negative feedback silences the pituitary—suppressing TSH near zero (<0.01 mIU/L)!',
            formula: 'log₁₀(TSH) ≈ 0.27 − 0.145 × (FT4 − 16.5)  ⇒  Hypo: FT4↓ TSH↑↑  |  Hyper: FT4↑ TSH→0',
            takeaway: 'Remember the golden rule of lab reports: TSH is the pituitary’s urging voice, moving inversely to thyroid output—HIGH TSH usually means hypothyroidism, while SUPPRESSED (~0) TSH means hyperthyroidism.',
          },
          {
            step: '04',
            title: 'Decompensation Crisis & When to Order a Thyroid Panel',
            body: 'Because TSH amplifies small FT4 shifts logarithmically, TSH is the earliest screening sentinel. If severe uncontrolled hyperthyroidism collides with acute infection, surgery, or intense stress, surging T3 and catecholamines ignite life-threatening Thyroid Storm (fever >39°C, HR >140 bpm/AFib, delirium); extreme untreated hypothyroidism risks hypothermic myxedema coma.',
            formula: 'Core Screen: Thyroid Panel (TSH, FT3, FT4, TT3, TT4) ± Antibodies (TPOAb / TRAb)',
            takeaway: 'Both hypothyroidism and hyperthyroidism respond remarkably well to proper medical care; however, high fever, racing heart >140 bpm, or confusion in a hyperthyroid patient is a true emergency.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 77, Thyroid Metabolic Hormones) & ATA Clinical Practice Guidelines.',
        simplificationNote: 'Model assumption: Log-linear HPT negative-feedback curve coupling follicular drive, iodine availability, and sympathetic stress to FT4/FT3, TSH, BMR, and resting heart rate.',
      },
      pancreas: {
        shortName: 'Pancreas',
        title: 'Pancreatic Islets, Insulin Resistance & Acute Pancreatitis',
        subtitle: 'Dual Gland · Glucose Rollercoaster & Exocrine Autodigestion Trap',
        unitTag: 'UNIT 15 · ENDOCRINE & EXOCRINE PANCREAS',
        calloutLabels: {
          islet: 'Magnified Islet of Langerhans (Beta-Cell Insulin Hub)',
          parenchyma: 'Head-Body-Tail Exocrine Acini (98% Enzyme Factory)',
          duct: 'Main Pancreatic Duct (Wirsung, Locked Zymogens)',
          vater: 'Ampulla of Vater / Sphincter of Oddi (Shared Outlet)',
          bile: 'Common Bile Duct & Gallbladder Neck',
          duodenum: 'Duodenal C-Loop (Safe Duodenal Activation)',
        },
        legendItems: [
          { key: 'insulin', label: 'Islet Beta Cells / Insulin Key', color: '#E2A83B' },
          { key: 'zymogen', label: 'Inactive Exocrine Zymogens', color: '#6AA7AF' },
          { key: 'autodigest', label: 'Vater Impaction / Autodigestion', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: '2% Islet Beta Cells: Insulin as the Cellular "Unlock Key"',
            body: 'Tucked across the upper-left abdomen behind the stomach, the pancreas runs two distinct factories: 98% exocrine digestive acini and 2% scattered Islets of Langerhans. When meal glucose enters the bloodstream, central beta cells pulse insulin into islet capillaries—acting as molecular keys that open GLUT4 doors on muscle and liver cells so glucose safely clears out of blood.',
            formula: 'Blood Glucose↑ → Beta-Cell Insulin (Key) → Muscle/Liver GLUT4 Opens → Stable Clearance',
            takeaway: 'Skeletal muscle is your largest glucose sponge—eating in smart order and moving gently after meals takes massive strain off beta cells.',
          },
          {
            step: '02',
            title: 'High-GI Rollercoaster & Insulin Resistance: Crash to Burnout',
            body: 'Sugary drinks or pure refined white starches shoot glucose straight past 10 mmol/L within 45 minutes, forcing beta cells to overshoot insulin. Lingering excess insulin then crashes blood sugar below 3.9 mmol/L 2–3 hours later—causing post-meal food coma followed by shaky sugar cravings. Years of spikes plus sitting and visceral fat "rust" peripheral receptors into insulin resistance until beta cells exhaust.',
            formula: 'High-GI Surge → Vertical Glucose Spike → Insulin Overshoot → Reactive Dip & Resistance',
            takeaway: 'Flatten spikes without extreme dieting: eat vegetables & protein first, carbs last, and take a 15-minute walk after meals.',
          },
          {
            step: '03',
            title: 'Exocrine Safety Lock: 98% Digestive Enzymes Stay Inactive Until the Gut',
            body: 'The other 98% of the pancreas produces ~1.5 L/day of powerful proteases and lipases capable of dissolving meat and fat. To prevent digesting itself, the gland ships proteases locked as inactive zymogens along the herringbone Main Pancreatic Duct (Wirsung) through the shared Ampulla of Vater / Sphincter of Oddi, unlocking them safely only inside the duodenum.',
            formula: 'Acinar Inactive Zymogens (Locked) → Wirsung Duct → Ampulla of Vater → Duodenal Unlock',
            takeaway: 'Because the bile duct and main pancreatic duct share the narrow Ampulla of Vater outlet, unobstructed flow is the gland’s primary safeguard.',
          },
          {
            step: '04',
            title: 'Binge Fat + Alcohol Obstruction: Premature Autodigestion & ER Red Flags',
            body: 'Heavy greasy feasts combined with binge alcohol strike twice: fat surges enzyme secretion and gallbladder contraction while alcohol triggers Sphincter of Oddi spasm or impacts gallstones/sludge squarely in the Ampulla of Vater. Intraductal pressure surges past 45–65 mmHg, breaking the zymogen lock so trypsin activates inside the pancreas and digests the organ itself into necrotizing acute pancreatitis!',
            formula: 'Binge Fat + Alcohol → Vater Blockage → Duct Pressure↑↑ → Trypsin Auto-Activation → Autodigestion',
            takeaway: 'Sudden severe knife-like epigastric pain radiating like a band to the back after heavy fat/alcohol (eased slightly by leaning forward): zero food/water/painkillers—go straight to the ER for lipase/amylase and CT!',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 65 & Ch. 79) & Revised Atlanta Classification of Acute Pancreatitis.',
        simplificationNote: 'Model assumption: Couples 4-hour postprandial glucose-insulin excursion (overshoot & HOMA-IR) with Wirsung intraductal pressure and premature trypsin auto-activation.',
      },
      knee: {
        shortName: "Knee Joint",
        title: "Knee Joint: Meniscus Cushioning & Gout Crystals",
        subtitle: "Weight-Bearing Hinge · Cartilage Shear & 420 μmol/L Crystal Threshold",
        unitTag: "UNIT 16 · KNEE JOINT, MENISCUS & GOUT",
        calloutLabels: {
          cartilage: "Hyaline Articular Cartilage (Ultra-Low-Friction Cap)",
          meniscus: "C-Shaped Wedge Meniscus (Hoop-Stress Shock Pad)",
          cruciate: "ACL & PCL Cruciate Ligaments (Stability Cross-Lock)",
          synovium: "Fibrous Capsule & Synovium (Lubrication / Effusion)",
          urateTophi: "Needle-Like MSU Urate Crystals (>420 μmol/L)",
          patellaRef: "Retracted Patella & Quad Tendon (Extensor Lever)",
        },
        legendItems: [
          {
            key: "cartilage",
            label: "Hyaline Cartilage / Synovial Lubrication",
            color: "#3A6B7C",
          },
          {
            key: "load",
            label: "Mechanical Load & Meniscus Offload",
            color: "#1E3A34",
          },
          {
            key: "urate",
            label: "MSU Needle Crystals / Gout Synovitis",
            color: "#B88220",
          },
        ],
        steps: [
          {
            step: "01",
            title: "Precision Cushioning: Hyaline Cartilage, C-Menisci & Cruciates",
            body: "The knee is the body's largest synovial weight-bearing joint. Smooth 3.2–3.6 mm hyaline cartilage coats the femoral condyles and tibial plateau, cushioned by two wedge-profile C-shaped fibrocartilage menisci that convert vertical body weight into circumferential hoop stress—broadening contact area and nearly halving peak pressure. Inside the notch, criss-crossing ACL and PCL ligaments lock the bones against shearing shifts.",
            formula: "Contact Stress σ = Load F / Contact Area A; Menisci expand A → halving peak cartilage stress",
            takeaway: "Hyaline cartilage has almost no blood vessels—it relies on gentle cyclical loading and unloading to soak up synovial nutrients.",
          },
          {
            step: "02",
            title: "Mechanical Overload & Meniscus Shear: Why Deep Pivots Wear Cartilage",
            body: "Level walking applies ~1.5–2× body weight across the knee, whereas stairs, deep squats, or twisting pivots surge tibiofemoral contact stress past 4.5–7 MPa. When quadriceps and hip stabilizers are too weak to absorb impact, force slams directly into the posterior meniscus and medial cartilage—thinning cartilage from 3.5 mm toward 1.5 mm and triggering stair pain, clicking, or locking.",
            formula: "Deep Squat / Twist + Weak Quads → Stress >4.5 MPa → Meniscus Shear & Cartilage Thinning",
            takeaway: "Protecting your knees does not mean total bed rest—reduce deep loaded twists and strengthen your quadriceps so muscle absorbs shock instead of cartilage.",
          },
          {
            step: "03",
            title: "The 420 μmol/L Urate Solubility Threshold: Needle-Like MSU Crystals",
            body: "At core body temperature (37°C), monosodium urate (MSU) reaches physical saturation in plasma and joint fluid near 420 μmol/L (~7.0 mg/dL). When purine-heavy meals, fructose drinks, alcohol, or dehydration push uric acid above 420 μmol/L—especially in a cooled knee or on micro-fissured cartilage—supersaturated urate precipitates into sharp, needle-like MSU crystal clusters along the synovial margin.",
            formula: "Serum Urate >420 μmol/L + Local Cooling / Dehydration → Supersaturation → MSU Needles",
            takeaway: "Keeping serum urate below the 420 μmol/L solubility ceiling, staying well hydrated, and keeping knees warm prevent crystals from nucleating in the first place.",
          },
          {
            step: "04",
            title: "Acute Gout Synovitis & Smart Protection: Effusion & Offloading",
            body: "When sharp MSU crystals or cartilage wear debris irritate synovial macrophages, NLRP3 inflammasomes unleash IL-1β—driving intense capillary leak that swells joint fluid from 2–4 mL up to 30–60 mL with throbbing heat and stiffness. Daily quadriceps conditioning, appropriate proprioceptive knee sleeves during activity, hydration, and warmth address both mechanical and crystal triggers.",
            formula: "MSU Needles / Wear Debris → Synovial Effusion (2→50 mL) → Hot Swollen Joint",
            takeaway: "Knee sleeves assist stability and warmth—they never replace thigh strength; sudden hot swelling with fever requires urgent medical evaluation, never hot compresses or massage.",
          },
        ],
        references: "Reference: Guyton & Hall Textbook of Medical Physiology (purine/urate homeostasis), orthopedic knee biomechanics, and clinical hyperuricemia/gout educational guidelines.",
        simplificationNote: "Model assumption: Educational lumped-parameter coupling of tibiofemoral contact stress, quadriceps offload, 420 μmol/L MSU solubility saturation, and synovial effusion response. Not for clinical diagnosis or prescribing.",
      },
      colon: {
        shortName: "Colon",
        title: "Colon Water Recovery, Microbiota & Polyp Screening",
        subtitle: "Final Fluid Reclamation · Butyrate Mucus Shield & 5–10 Year Adenoma Window",
        unitTag: "UNIT 18 · COLON, MICROBIOTA & POLYPS",
        calloutLabels: {
          haustra: "Muscular Haustra & Taenia Coli (Segmental Mixing)",
          mucosa: "Semilunar Mucosal Plicae (Active Na+/Water Uptake)",
          vessels: "Mesenteric Marginal Vascular Arcade (Fluid Return)",
          mucus: "Dual Mucus Layer & Probiotic Colonies (SCFA)",
          bolus: "Luminal Bolus Column (Hydrated Chyme -> Formed Stool)",
          polyp: "Pedunculated & Sessile Adenomatous Polyps",
          crypt: "Magnified Crypts of Lieberkuhn (Goblet Cells & Mucin)",
        },
        legendItems: [
          {
            key: "water",
            label: "Water reabsorption into mesenteric veins",
            color: "#3A6B7C",
          },
          {
            key: "scfa",
            label: "Microbial fiber fermentation -> Butyrate (SCFA)",
            color: "#E2AB3A",
          },
          {
            key: "polyp",
            label: "Adenomatous polyp growth / screening alert",
            color: "#B84A39",
          },
        ],
        steps: [
          {
            step: "01",
            title: "1500 mL -> 150 mL Daily: Precision Water & Electrolyte Recovery",
            body: "After small-intestinal nutrient absorption, ~1500 mL/day of liquid chyme crosses the ileocecal valve into the ascending colon. Haustral pouches gently churn chyme against semilunar mucosal folds where colonocytes actively pump Na+ into blood—drawing Cl- and ~1350 mL of water osmotically back into the mesenteric venous arcade across an optimal 24–36 hour transit window, leaving ~150 mL water in soft, smooth Bristol Type 4 stool.",
            formula: "1500 mL Chyme -> Active Na+/Cl- & ~1350 mL Water Uptake -> 150 mL Soft Formed Stool (Bristol 4)",
            takeaway: "Stool consistency hinges on net water reclamation—pair steady hydration with regular bathroom timing to stay near Bristol 3.5–4.5.",
          },
          {
            step: "02",
            title: "Fiber Feeds Trillions of Microbes: Butyrate (SCFA) & Dual Mucus Wall",
            body: "Zooming into the upper-right Crypts of Lieberkuhn reveals a thriving symbiosis: dietary fiber from vegetables, whole grains, and legumes escapes small-bowel digestion to feed colonic anaerobes, which ferment it into short-chain fatty acids—especially butyrate. Butyrate supplies ~70% of colonocyte fuel and signals goblet cells to maintain a thick dual mucus barrier (sterile inner shield + outer microbial habitat). Starve microbes of fiber and they forage the host's own mucin layer, exposing mucosa to chronic inflammation.",
            formula: "Dietary Fiber (25–35 g/d) + Commensals -> Butyrate (15–25 mM) -> Crypt Fuel + Dual Mucus Shield",
            takeaway: "Vegetables, whole grains, and legumes do far more than add bulk—they supply the butyrate bricks that keep your colonic mucus shield intact.",
          },
          {
            step: "03",
            title: "Transit-Time Mechanics: Over-Dried Constipation vs Rapid Diarrhea",
            body: "Because water uptake depends on mucosal contact time, sluggish motility (<30% speed, transit >65 h) from low fiber, sitting, or stool holding lets the colon extract >1460 mL water—compacting stool into hard Bristol 1–2 pellets that strain the pelvic floor. Conversely, infectious toxins, osmotic loads, or hypermotility (>78% speed, transit <10 h) flush chyme out before absorption can occur (<850 mL reclaimed), triggering Bristol 6–7 watery diarrhea and rapid fluid/electrolyte loss.",
            formula: "Transit >65 h -> >1460 mL Extracted -> Hard Constipation; Transit <10 h -> <850 mL -> Watery Diarrhea",
            takeaway: "Ease sluggish transit with water, gradual fiber, and morning gastrocolic reflexes; prioritize oral rehydration salts (ORS) during acute diarrhea.",
          },
          {
            step: "04",
            title: "5–10 Year Adenoma Sequence: Why Age-45+ Colonoscopy Is High-Value",
            body: "Under chronic low-fiber barrier erosion, inflammatory load, and aging, crypt stem cells can accumulate mutations and grow into stalked (pedunculated) or broad-based (sessile) adenomatous polyps protruding into the lumen. Crucially, most colorectal cancers evolve slowly over 5–10+ years from benign adenomas—silent and painless early on. Routine screening colonoscopy lets clinicians spot and remove adenomas in a single procedure, breaking the pathway before invasive cancer ever forms.",
            formula: "Normal Crypt -> Silent Adenoma (5–10 yr window) -> Screening Colonoscopy Removal -> Cancer Pathway Broken",
            takeaway: "Do not wait for pain or bleeding: starting routine colorectal screening at age 45 (earlier with family history) is one of medicine's highest-value preventive steps.",
          },
        ],
        references: "References: Guyton & Hall Textbook of Medical Physiology (Ch. 64 & 66: Colonic Motility & Water Absorption), Renwei Physiology (Digestion & Absorption), USPSTF & Chinese Colorectal Cancer Screening Guidelines (start age 45 for average risk).",
        simplificationNote: "Educational lumped-parameter model coupling ileocecal 1500 mL/d exponential water absorption, Bristol scale mapping, fiber-butyrate-mucin dynamics, and polyp risk load. Strictly for mechanism education—not individualized clinical diagnosis or prescriptions.",
      },
      sinus: {
        shortName: "Nasal & Sinuses",
        title: "Nasal Turbinates, Ostiomeatal Complex & Mucociliary Clearance",
        subtitle: "Airway Conditioning Station · Poiseuille r⁴ Ostium Cliff & Safe Saline Care",
        unitTag: "UNIT 21 · NASAL CAVITY & PARANASAL SINUSES",
        calloutLabels: {
          frontal: "Frontal Sinuses (Supraorbital Air Cavities)",
          ethmoid: "Ethmoid Air Cells (Interorbital Honeycomb)",
          maxillary: "Maxillary Sinus (High Ostium — Needs Cilia Against Gravity)",
          omc: "Ostiomeatal Complex / OMC (2–4 mm Bottleneck)",
          turbinates: "Superior, Middle & Inferior Turbinates (Air Conditioning)",
          kiesselbach: "Kiesselbach Arterial Plexus (Anterior Epistaxis Zone)",
          eustachian: "Eustachian Tube Opening (Middle-Ear Reflux Risk)",
          ciliaInset: "Magnified Mucociliary Escalator (12–15 Hz)",
        },
        legendItems: [
          {
            key: "airway",
            label: "Inspired Airway Conditioning Path",
            color: "#5A99A1",
          },
          {
            key: "mucus",
            label: "Maxillary Mucus Pool / OMC Drainage",
            color: "#C99636",
          },
          {
            key: "vascular",
            label: "Kiesselbach Arteries / Venous Erectile Plexus",
            color: "#B84A39",
          },
        ],
        steps: [
          {
            step: "01",
            title: "Three Scrolled Turbinates: Warming & Humidifying Air to 37°C",
            body: "The nasal cavity is not a plain hollow pipe. Three scrolled shelves—superior, middle, and inferior turbinates (conchae)—project inward from each lateral wall to multiply mucosal surface area and create gentle turbulence. Rich venous erectile plexuses inside the inferior turbinates subtly adjust caliber with temperature and the normal alternating nasal cycle, warming cold dry air near body temperature and saturating it with moisture before it reaches the lungs. Along the thin anterior septum sits Kiesselbach's arterial plexus, vulnerable to dry air and nose picking.",
            formula: "Scrolled Turbinate Surface↑ + Venous Plexus Heat/Moisture → 37°C Saturated Air",
            takeaway: "Keep indoor humidity around 45%–55% in dry winter or AC rooms and avoid picking the anterior septum to protect both turbinates and Kiesselbach's fragile vessels.",
          },
          {
            step: "02",
            title: "Mucociliary Escalator: 12–15 Hz Beating Cilia Working Against Gravity",
            body: "Look closely at the maxillary sinus: its natural drainage opening does NOT sit at the floor—it sits high on the medial wall! Because gravity cannot empty it, respiratory epithelium operates a dual-layer mucociliary escalator. Billions of cilia beat at 12–15 Hz inside a watery periciliary sol layer, pushing an overlying sticky mucus gel blanket (trapping pollen, dust, and microbes) uphill out through the ostium into the nasopharynx. When dry cold air desiccates the watery sol layer, thick mucus pins the cilia below 6 Hz and clearance stalls.",
            formula: "Watery Sol Layer + 12–15 Hz Cilia Beat → Uphill Mucus Gel Clearance Out of Sinuses",
            takeaway: "Healthy sinus care is about preserving the watery sol layer under your cilia—hydration, gentle steam, and warm isotonic saline wake sluggish cilia far better than harsh blowing.",
          },
          {
            step: "03",
            title: "Ostiomeatal Complex (OMC): The Poiseuille r⁴ Blockage Cliff",
            body: "Drainage pathways from the frontal, anterior ethmoid, and maxillary sinuses converge into a narrow 2–4 mm crossroads tucked beneath the middle turbinate—the Ostiomeatal Complex (OMC). Because Poiseuille conductance scales with radius to the fourth power (r⁴), even modest IgE-histamine or viral mucosal thickening collapses ostium conductance steeply below 28%. Once sealed, trapped air is absorbed creating negative vacuum pressure (-6 to -11 mmHg), and persistent stasis builds positive fluid pressure (+10 to +18 mmHg) that throbs worse when leaning forward.",
            formula: "Conductance G ∝ r⁴ → Modest OMC Edema → Abrupt Drainage Collapse → Vacuum / Fluid Pressure",
            takeaway: "Early in allergy season or mild congestion, rinsing away surface irritants with warm isotonic saline helps keep OMC swelling well above the r⁴ collapse cliff.",
          },
          {
            step: "04",
            title: "Safe Saline Irrigation vs. Forceful Blowing: Protecting the Eustachian Tube",
            body: "At the back of the nasal cavity in the nasopharynx open the paired Eustachian tubes leading straight to the middle ears. Pinching both nostrils shut and blowing forcefully generates high nasopharyngeal pressure that fails to clear swollen OMC passages while driving secretions backward into the Eustachian tubes! Instead, lean forward with your mouth gently open and use lukewarm (~37°C) sterile or previously boiled isotonic saline for low-pressure rinsing—or gently clear one nostril at a time.",
            formula: "Forceful Bilateral Blowing → Nasopharyngeal Pressure → Middle-Ear Reflux; Open-Mouth 37°C Isotonic Rinse → Safe Clearance",
            takeaway: "Safe nasal hygiene: lean forward with mouth open, use lukewarm (~37°C) isotonic saline made with sterile or boiled-cooled water (never raw tap water), and blow gently one side at a time.",
          },
        ],
        references: "Grounded in Guyton & Hall Textbook of Medical Physiology (Ch. 38 Upper Airway Conditioning & Nasal Resistance) and standard ENT mucociliary & ostiomeatal complex physiology.",
        simplificationNote: "Educational lumped-parameter model coupling Poiseuille r⁴ conductance, ciliary beat frequency (Hz), and enclosed sinus pressure dynamics. For physiology education only—never for clinical diagnosis or prescribing.",
      },
      bladder: {
        "shortName": "Bladder",
        "title": "Bladder Compliance, Urinary Calculi & Ascending UTI",
        "subtitle": "From Laplace low-pressure urine storage to oxalate supersaturation, bacterial washout failure, and bladder-neck stone impaction",
        "unitTag": "UNIT 24 · URINARY BLADDER & LUTS",
        "calloutLabels": {
          "detrusorRugae": "Detrusor Wall & Mucosal Rugae",
          "ureteralOrificeRight": "Right Ureteral Orifice Papilla",
          "ureteralOrificeLeft": "Left Ureteral Orifice Papilla",
          "trigonePlate": "Smooth Bladder Trigone",
          "urineMeniscus": "Intraluminal Urine Meniscus",
          "oxalateCrystals": "Calcium Oxalate Micro-Crystals",
          "bladderNeckCalculus": "Spiculated Bladder-Neck Calculus",
          "internalSphincter": "Internal Urethral Sphincter (Smooth)",
          "externalSphincter": "External Urethral Sphincter (Skeletal)"
        },
        "legendItems": [
          {
            "key": "detrusor",
            "label": "Detrusor Wall & Rugae",
            "color": "#C2766A"
          },
          {
            "key": "trigone",
            "label": "Smooth Bladder Trigone",
            "color": "#E6B09E"
          },
          {
            "key": "urine",
            "label": "Urine Pool & Concentration",
            "color": "#D9B85B"
          },
          {
            "key": "calculus",
            "label": "Oxalate Crystals / Neck Stone",
            "color": "#B87A24"
          },
          {
            "key": "vessels",
            "label": "Vesical Vascular Plexus",
            "color": "#3A6B7C"
          }
        ],
        "steps": [
          {
            "step": "01",
            "title": "Detrusor Compliance & Laplace Low-Pressure Storage",
            "body": "Interlaced smooth muscle layers (detrusor) and deeply folded mucosal rugae allow the bladder to expand across 100–380 mL while keeping intravesical pressure flat at 8–15 cmH2O via Laplace wall-tension matching.",
            "formula": "P = 2T / r (flat compliance plateau across 100–380 mL)",
            "takeaway": "First urge appears around 150–250 mL; beyond 400–500 mL, wall stiffness drives intravesical pressure steeply upward."
          },
          {
            "step": "02",
            "title": "Dehydration Concentration & Oxalate Supersaturation",
            "body": "When daily fluid intake drops, ADH drives renal medullary water reabsorption, pushing urine osmolality toward 950–1180 mOsm/kg. Once calcium oxalate relative supersaturation crosses 1.0, polyhedral micro-crystals nucleate on the dependent floor and aggregate into stones.",
            "formula": "RS(CaOx) > 1.0 -> nucleation; RS > 1.65 -> stone aggregation",
            "takeaway": "Persistently dark amber urine signals solute supersaturation; steady hydration is the primary lever to prevent nucleation."
          },
          {
            "step": "03",
            "title": "Trigone, Washout Kinetics & Ascending Infection",
            "body": "The smooth posterior trigone connects both oblique intramural ureteral orifices (anti-reflux valve) to the internal urethral orifice. Regular voiding mechanically flushes ascending uropathogens; prolonged holding leaves stagnant residual urine that fuels mucosal inflammation and ascending reflux.",
            "formula": "Colonization risk scales with bacterial load x holding interval x residual urine",
            "takeaway": "Chronic holding erodes two defenses simultaneously: it halts mechanical washout and stresses the intramural anti-reflux junction."
          },
          {
            "step": "04",
            "title": "Bladder-Neck Impaction & Outlet Obstruction",
            "body": "When a spiculated oxalate calculus descends and wedges into the funnel-shaped bladder neck, outflow abruptly halts. Isometric detrusor spasm drives pressure to 45–58 cmH2O with post-void residual above 100 mL, creating acute retention and pyelonephritis reflux red flags.",
            "formula": "Outlet impaction -> residual urine surge + pressure spike + reflux danger",
            "takeaway": "Sudden urinary stream cutoff with suprapubic distension, gross hematuria, or fever with flank pain warrants urgent emergency evaluation."
          }
        ],
        "references": "References: Guyton & Hall Textbook of Medical Physiology (Ch. 26 Micturition & Ch. 31 Urine Concentration); EAU Urolithiasis & Urological Infections educational frameworks.",
        "simplificationNote": "This lumped-parameter educational simulator links ADH concentration, cystometrogram compliance, oxalate supersaturation, and washout kinetics into an interactive causal model; it does not replace urinalysis, imaging, or clinical care."
      },
      bone: {
        "shortName": "Bone Remodeling",
        "title": "Bone Remodeling & Osteoporosis",
        "subtitle": "From Wolff's mechanical trajectories and the Ca/VitD-PTH axis to trabecular thinning and fragility",
        "unitTag": "UNIT 25 · BONE REMODELING & OSTEOPOROSIS",
        "calloutLabels": {
          "femoralHeadArc": "Principal Compressive Arcade",
          "trabecularCore": "3D Cancellous Trabecular Lattice",
          "corticalCalcar": "Compact Cortex & Calcar Femorale",
          "osteoclastSite": "Osteoclasts & Howship Lacunae",
          "osteoblastRim": "Osteoblast Repair & Osteoid Rim",
          "marrowSinusoids": "Medullary Vessels & Sinusoids"
        },
        "legendItems": [
          {
            "key": "cortical",
            "label": "Compact Cortical Shell",
            "color": "#E6DEC8"
          },
          {
            "key": "trabecular",
            "label": "3D Trabecular Lattice",
            "color": "#EFE7D3"
          },
          {
            "key": "osteoclast",
            "label": "Osteoclast Lacunae",
            "color": "#B85A4A"
          },
          {
            "key": "osteoblast",
            "label": "Osteoblast & Osteoid Rim",
            "color": "#4A8B7A"
          },
          {
            "key": "vessels",
            "label": "Medullary Artery/Sinusoids",
            "color": "#3A6B7C"
          }
        ],
        "steps": [
          {
            "step": "01",
            "title": "Wolff's Law: Mechanical Load Sculpts Trabeculae",
            "body": "The proximal femur combines a dense cortical shell with a hollow 3D spongy trabecular lattice. Weight-bearing movement generates canalicular fluid shear that signals osteocytes to suppress sclerostin and reinforce principal compressive and tensile arcades.",
            "formula": "Mechanical Load ↑ → Osteocyte Sclerostin ↓ → Wnt/β-catenin ↑ → Osteogenesis",
            "takeaway": "Bone adapts to mechanical demand: without weight-bearing strain, dietary calcium alone cannot efficiently reinforce load-bearing struts."
          },
          {
            "step": "02",
            "title": "Ca/VitD-PTH Axis: Serum Calcium Takes Priority",
            "body": "Neuromuscular and cardiac excitability require tight serum calcium control. When dietary calcium or vitamin D falls short, intestinal absorption drops and parathyroid hormone (PTH) rises compensatorily, mobilizing osteoclasts to strip mineral from bone.",
            "formula": "Ca/VitD ↓ → Gut Absorption ↓ → Secondary PTH ↑ → Bone Resorption",
            "takeaway": "A normal blood calcium test does not rule out bone loss—the body quietly dismantles trabeculae to defend serum calcium."
          },
          {
            "step": "03",
            "title": "BMU Uncoupling: Resorption Outpaces Repair",
            "body": "Healthy remodeling couples osteoclast excavation (Howship lacunae) with osteoblast osteoid deposition inside basic multicellular units (BMUs). Postmenopausal estrogen loss or glucocorticoids raise the RANKL/OPG ratio, digging deeper pits than osteoblasts can refill.",
            "formula": "Net Balance = Osteoblast Rate − Osteoclast Rate (< 0 → Progressive Loss)",
            "takeaway": "Sustained negative balance selectively thins, perforates, and disconnects secondary transverse tie-struts first."
          },
          {
            "step": "04",
            "title": "Quadratic Strength Cliff & Fragility Fractures",
            "body": "Cancellous bone behaves as a cellular solid whose compressive strength scales roughly with the square of apparent density (Gibson-Ashby law). Once porosity exceeds 78% and BMD T-score crosses -2.5 SD, strength collapses and minor falls trigger hip or vertebral fractures.",
            "formula": "Strength ∝ ρ_app² ; WHO: T ≥ -1.0 Normal | -1.0..-2.5 Osteopenia | ≤ -2.5 Osteoporosis",
            "takeaway": "Losing 25% of bone density can slash compressive strength nearly in half—preserving 3D trabecular connectivity is decisive."
          }
        ],
        "references": "Guyton & Hall Textbook of Medical Physiology Ch. 80 (PTH, Calcitonin, Calcium/Phosphate Metabolism, Vitamin D & Bone); WHO DXA BMD T-Score Criteria; Wolff's Law & Gibson-Ashby Cellular Solid Mechanics.",
        "simplificationNote": "This educational lumped-parameter model maps chronic remodeling balance onto steady-state BMD T-score and trabecular mechanics to clarify causal couplings; it does not replace clinical DXA densitometry or specialist care."
      },
      muscle: {
        "shortName": "Muscle",
        "title": "Skeletal Muscle Microtear, Cramp & Acute Sprain",
        "subtitle": "Sarcomere Z-Line Shear, NMJ Hyperexcitability & PEACE & LOVE Soft-Tissue Recovery",
        "unitTag": "UNIT 26 · SKELETAL MUSCLE & RECOVERY",
        "calloutLabels": {
          "tendonAttachment": "Collagen Tendon Attachment",
          "fascicleBelly": "Epimysium & Muscle Fascicles",
          "myofibrilCore": "Extracted Myofibril (A / I Bands)",
          "zLineMicrotear": "Sarcomere Z-Line Microtear Zone",
          "edemaZone": "Interstitial Edema & Exudate",
          "motorNerveNmj": "Motor Axon & Endplate (NMJ)",
          "capillaryArcade": "Arteriole / Venule Capillary Net"
        },
        "legendItems": [
          {
            "key": "fascicle",
            "label": "Muscle Fascicle Bundle",
            "color": "#B85A4D"
          },
          {
            "key": "zline",
            "label": "Sarcomere Z-Line Microtear",
            "color": "#D49E3A"
          },
          {
            "key": "nmj",
            "label": "Motor Endplate (NMJ)",
            "color": "#D9AE4E"
          },
          {
            "key": "edema",
            "label": "Interstitial Edema Halo",
            "color": "#C85A48"
          },
          {
            "key": "vessels",
            "label": "Capillary Arcade",
            "color": "#3A6B7C"
          }
        ],
        "steps": [
          {
            "step": "01",
            "title": "Telescoping Architecture & Sliding Filaments",
            "body": "Skeletal muscle nests hierarchically from epimysium and fascicles down to single myofibrils and sarcomeres. During contraction, thick myosin filaments (A-band) pull thin actin filaments (I-band) inward, drawing Z-lines closer together.",
            "formula": "F_muscle ∝ N_crossbridge × ATP_cycling",
            "takeaway": "Muscle is not a uniform rubber band—it is thousands of micrometer-scale sarcomeres wired in series."
          },
          {
            "step": "02",
            "title": "Eccentric Overload & 24–72 h DOMS",
            "body": "During eccentric lengthening (downhill running, slow heavy lowering), high mechanical shear disrupts weaker sarcomere Z-lines ('Z-line streaming'). Immune cleanup and inflammatory mediators peak at 24–72 h to produce DOMS—not leftover lactate, which clears within ~1 hour.",
            "formula": "Eccentric Shear > Concentric Force → Z-Line Streaming → 24–72 h DOMS Peak",
            "takeaway": "Delayed soreness stems from Z-line micro-disruption and repair inflammation, not trapped lactic acid."
          },
          {
            "step": "03",
            "title": "Fatigue, Dehydration & NMJ Cramp Firing",
            "body": "When dehydration, electrolyte imbalance, and local fatigue converge, muscle spindle (Ia) excitatory drive spikes while Golgi tendon organ (Ib) inhibitory braking falters. Unchecked spinal alpha-motor firing triggers sustained tetanic spasm at the neuromuscular junction (NMJ).",
            "formula": "Spindle Ia ↑ + GTO Ib ↓ → Alpha-Motor Hyperexcitability → Painful Cramp",
            "takeaway": "Gentle, sustained passive stretching reloads the Golgi tendon organ and restores spinal inhibition."
          },
          {
            "step": "04",
            "title": "Acute Edema: PEACE & LOVE vs. Early Heat/Massage",
            "body": "In the first 24–48 h after an acute sprain or strain, torn capillaries rely on fragile hemostatic plugs. Early heat packs, alcohol rubs, vigorous massage, or forced stretching dilate vessels and dislodge clots, multiplying swelling. BJSM 2020 recommends acute PEACE (Protection, Elevation, Avoid excessive early anti-inflammatories, Compression, Education) followed by subacute LOVE (Load, Optimism, Vascularisation, Exercise).",
            "formula": "Early Heat / Vigorous Rub → Vasodilation + Clot Disruption → Edema ↑↑ & Delayed Clearance",
            "takeaway": "Protect, elevate, and control swelling for the first 48 h; save heat and deep massage until swelling stabilizes."
          }
        ],
        "references": "Guyton & Hall Textbook of Medical Physiology Ch. 6 & 7; Dubois & Esculier, Br J Sports Med (2020) Soft-tissue injuries simply need PEACE and LOVE.",
        "simplificationNote": "Educational lumped-parameter simulation coupling sarcomere shear, interstitial exudate dynamics, and spinal motor excitability to illustrate causal physiology—not a substitute for clinical imaging or injury grading."
      },
      pelvis_male: {
        shortName: 'Testicular Torsion',
        title: 'Spermatic Cord & Testicular Torsion (Male)',
        subtitle: 'Male Pelvic Time-Window Emergency · 6-Hour Golden Salvage & Doppler',
        unitTag: 'MALE PELVIS · 6-HOUR EMERGENCY',
        calloutLabels: {
          cord: 'Spermatic Cord & Cremaster',
          artery: 'Testicular Artery (Sole Supply)',
          vein: 'Pampiniform Venous Plexus',
          torsionAxis: 'Cord Torsion Twist Axis',
          testis: 'Testis & Tunica Albuginea',
          epididymis: 'Epididymis & High Tunica',
        },
        legendItems: [
          { key: 'art', label: 'Testicular Arterial Inflow', color: '#B84A39' },
          { key: 'vein', label: 'Pampiniform Venous Return', color: '#3A6B7C' },
          { key: 'twist', label: 'Axial Torsion Zone', color: '#B88220' },
        ],
        steps: [
          {
            step: '01',
            title: 'Sole Vascular Lifeline & the Bell-Clapper Anatomy',
            body: 'The entire arterial supply and venous drainage of the testis travel inside the slender spermatic cord. Normally the testis anchors firmly posteriorly; in a congenital high-attachment "bell-clapper" deformity, it hangs freely inside the tunica vaginalis so sudden nocturnal or exertion-triggered cremasteric spasm can twist the cord around its axis.',
            formula: 'Bell-Clapper Unanchored Testis + Cremaster Spasm  ⇒  180°–720° Axial Rotation',
            takeaway: 'Testicular torsion peaks in adolescents and young men (ages 12–25) and frequently strikes abruptly out of deep sleep.',
          },
          {
            step: '02',
            title: 'Venous-First Occlusion & Rigid Capsule Swelling (180°)',
            body: 'At just 180°–270° of rotation, thin-walled, low-pressure pampiniform veins collapse first while arterial blood briefly keeps pumping in with nowhere to exit. Trapped fluid spikes pressure inside the rigid tunica albuginea, causing intense one-sided scrotal pain, rapid swelling, lower-abdominal referral, and nausea.',
            formula: '180° Twist ⇒ Venous Collapse First ⇒ Rigid Capsule Pressure Surge ⇒ Severe Pain & Nausea',
            takeaway: 'Early torsion often radiates to the lower abdomen with nausea—never dismiss sudden scrotal pain as a mild stomach upset or infection.',
          },
          {
            step: '03',
            title: 'Arterial Cutoff (>=360°): Unrelieved by Lift & Urgent Doppler',
            body: 'By 360°–540°, mechanical strangulation seals off the testicular artery completely. Unlike epididymitis, elevating the scrotum gives NO pain relief (negative Prehn sign), and the shortened cord pulls the testis high or horizontal. Bedside Color Doppler ultrasound confirms absent or drastically reduced intratesticular blood flow within minutes.',
            formula: 'θ ≥ 360°  ⇒  Arterial Flow → 0%  |  Scrotal Color Doppler = Rapid Emergency Confirm',
            takeaway: 'Sudden unilateral scrotal pain unrelieved by lifting is a surgical red flag—never apply heat or self-massage; get urgent Doppler ultrasound now.',
          },
          {
            step: '04',
            title: 'The 6-Hour Golden Salvage Window: Never Wait Till Morning',
            body: 'Seminiferous tubules are exquisitely sensitive to ischemia: surgical detorsion within 6 hours salvages 90–100% of testes, drops sharply between 6 and 12 hours, and falls below 10–20% past 12–24 hours. Worse still, dying sensory nerves past 12 hours can dull the sharp pain—creating a fatal illusion of recovery.',
            formula: '< 6 h Detorsion: ~90–100% Salvage  |  6–12 h: Steep Drop  |  > 12–24 h: High Necrosis',
            takeaway: 'Time equals testis: even at 2:00 AM, skip embarrassment, stay nil-by-mouth for possible anesthesia, and go straight to the ER.',
          },
        ],
        references: 'Reference: Campbell-Walsh-Wein Urology (Acute Scrotum & Testicular Torsion) & EAU Pediatric/Adult Urology Emergency Guidelines.',
        simplificationNote: 'Model assumption: Couples nonlinear venous-first and arterial cord constriction angles with a classic 6-hour sigmoid ischemic salvage curve.',
      },
      pelvis_female: {
        shortName: 'Corpus Luteum',
        title: 'Ovarian Corpus Luteum Rupture & Pelvic Bleed (Female)',
        subtitle: 'Female Pelvic Vascular Emergency · Hemoperitoneum & ER Ultrasound',
        unitTag: 'FEMALE PELVIS · INTERNAL BLEED ALERT',
        calloutLabels: {
          uterus: 'Uterus & Ovarian Ligament',
          tube: 'Fallopian Tube & Fimbriae',
          ovary: 'Ovarian Cortex Cutaway',
          corpusLuteum: 'Vascular Corpus Luteum',
          ruptureSite: 'Luteal Rupture Fissure',
          douglasPouch: 'Pouch of Douglas Blood Pool',
        },
        legendItems: [
          { key: 'lut', label: 'Mature Corpus Luteum', color: '#D89A2E' },
          { key: 'cap', label: 'Fragile Neo-Capillaries', color: '#B84A39' },
          { key: 'pool', label: 'Pouch of Douglas Hemoperitoneum', color: '#9E251D' },
        ],
        steps: [
          {
            step: '01',
            title: 'Peak Luteal Vascularity (Days 18–26): Fragile Thin-Walled Vessels',
            body: 'After ovulation, the follicle transforms into a 2–3 cm golden corpus luteum packed with dense, newly sprouted capillaries to pump progesterone. Because these fresh vessels lack sturdy smooth-muscle walls, the 7–10 days before menstruation represent peak capsule tension and fragility.',
            formula: 'Cycle Days 18–26 (Luteal Peak)  ⇒  Dense Neo-Capillaries & Thin Capsule Wall',
            takeaway: 'The week before your period is the peak window for corpus luteum rupture—never brush off sudden severe one-sided tearing pain as early cramps.',
          },
          {
            step: '02',
            title: 'Pressure Surge or Impact Tears the Capsule Into Open Cavity',
            body: 'Strenuous jumping, abdominal impact, heavy straining, or pelvic pressure during peak luteal engorgement can split the thin capsule. Because the ovary faces the open peritoneal cavity without tight surrounding tissue to tamponade it, torn capillaries bleed continuously—sparking sudden tearing lower-abdominal pain.',
            formula: 'Luteal Tension × Pressure/Impact  ⇒  Capsule Tear  ⇒  Continuous Intraperitoneal Bleed',
            takeaway: 'If sharp one-sided tearing pain strikes during exercise or impact before your period, stop immediately, lie flat, and NEVER massage or heat the belly.',
          },
          {
            step: '03',
            title: 'Pouch of Douglas Pooling: Why Rectal Fullness Is a Key Clue',
            body: 'Because the bleeding stays hidden inside the abdomen, gravity becomes your vital diagnostic clue: free blood drains to the lowest pelvic pocket—the rectouterine Pouch of Douglas—pressing directly against the anterior rectal wall and creating an unmistakable urgent feeling of rectal fullness (tenesmus). ER ultrasound spots this free fluid immediately.',
            formula: 'Free Blood → Pouch of Douglas  ⇒  Rectal Pressure (Tenesmus) + Ultrasound Free Fluid',
            takeaway: 'Sudden one-sided lower-belly tearing pain PLUS rectal fullness/pressure strongly indicates pelvic internal bleeding—go straight for ER ultrasound.',
          },
          {
            step: '04',
            title: 'Never Mask With Painkillers: Shock Index & Ectopic Rule-Out',
            body: 'Young adults compensate for 500–800 mL of hidden blood loss by accelerating heart rate before blood pressure collapses (Shock Index HR/SBP > 0.9–1.0), triggering dizziness and cold sweats. Taking ibuprofen masks the alarm without stopping bleeding. Crucially, ruptured ectopic pregnancy looks identical—so ER ultrasound + blood/urine hCG is mandatory.',
            formula: 'Shock Index SI = HR / SBP (>0.9 Occult Loss, ≥1.0 Shock)  |  ER Rule: Ultrasound + hCG',
            takeaway: 'Sudden tearing pelvic pain + rectal fullness or dizziness: zero painkillers, zero heating pads—go straight to the ER for ultrasound & hCG.',
          },
        ],
        references: 'Reference: Williams Gynecology (Acute Pelvic Pain & Hemorrhagic Corpus Luteum) & ACOG Emergency Ectopic Pregnancy Guidelines.',
        simplificationNote: 'Model assumption: Couples menstrual-cycle luteal angiogenesis, impact rupture threshold, and delay time to simulate Pouch of Douglas hemoperitoneum and Shock Index.',
      },
      gallbladder: {
        shortName: 'Gallbladder',
        title: 'Gallbladder Bile Concentration, Gallstones & Biliary Colic',
        subtitle: 'Hepatobiliary Digestion · Concentration, CCK Emptying & Colic Red Flags',
        unitTag: 'UNIT 16 · BILIARY SYSTEM',
        calloutLabels: {
          liverBed: 'Inferior Liver Border (Bile Source)',
          mucosa: 'Honeycomb Mucosa (5–10× Water Reabsorption)',
          fundusStones: 'Fundus Cholesterol Stones',
          cysticNeck: 'Cystic Neck & Heister Spiral Valves',
          cbd: 'Common Bile Duct (CBD)',
          oddi: 'Duodenum & Sphincter of Oddi (CCK Gate)',
        },
        legendItems: [
          { key: 'bile', label: 'Concentrated Bile (Darkens w/ CSI)', color: '#7FA338' },
          { key: 'stone', label: 'Cholesterol Stones / Neck Impaction', color: '#D69A32' },
          { key: 'cck', label: 'Duodenal CCK Emptying Signal', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: 'The Liver Makes Bile; the Gallbladder Concentrates It 5–10×',
            body: 'Contrary to myth, liver hepatocytes continuously synthesize 600–1000 mL of dilute hepatic bile around the clock. Between meals, the closed Sphincter of Oddi diverts bile into the pear-shaped gallbladder nestled under the liver. Its honeycomb mucosal folds actively pump out Na⁺ and water, concentrating bile 5–10× into dense emerald-amber reserve.',
            formula: 'Hepatic Secretion  ⇒  Mucosal Na⁺/H₂O Reabsorption  ⇒  5–10× Concentration (30–50 mL)',
            takeaway: 'The gallbladder is a concentrating reservoir, not a factory—when fasting stretches too long, continuous water removal turns stored bile dangerously dense.',
          },
          {
            step: '02',
            title: 'Modest Meal Fat Triggers CCK for Rhythmic Emptying',
            body: 'When chyme containing dietary fat and protein enters the duodenum, mucosal I-cells release Cholecystokinin (CCK). CCK performs a synchronized double action: contracting the muscular gallbladder wall while relaxing the Sphincter of Oddi, squirting concentrated bile down the common bile duct to emulsify fats into absorbable micelles.',
            formula: 'Duodenal Fat  ⇒  CCK Release  ⇒  Gallbladder Contraction + Oddi Relaxation',
            takeaway: 'Never adopt an extreme zero-fat diet: modest healthy fat at breakfast (such as an egg, nuts, or olive oil) gently activates CCK to refresh stored bile.',
          },
          {
            step: '03',
            title: 'Fasting >12–16 h & Zero-Fat Stasis: Cholesterol Supersaturation',
            body: 'Insoluble cholesterol stays dissolved only inside bile salt–lecithin mixed micelles. Skipping breakfast or strict zero-fat dieting leaves bile stagnant past 12–16 hours; over-concentration pushes the Cholesterol Saturation Index (CSI) above 1.0, precipitating cholesterol monohydrate crystals that aggregate with mucin and snowball into gallstones.',
            formula: 'Fasting >12–16 h / Zero Fat  ⇒  CSI > 1.0 Supersaturation  ⇒  Cholesterol Crystal Stones',
            takeaway: 'Regular breakfasts and gradual weight loss keep CSI safely below 1.0—preventing stagnant bile from crystallizing into gallstones.',
          },
          {
            step: '04',
            title: 'Greasy-Meal Neck Impaction (Murphy Sign) & Charcot ER Triad',
            body: 'If stones are already present, a heavy greasy feast triggers surging CCK that rams a stone tightly into the narrow cystic duct neck (Hartmann’s pouch & spiral valves). Contraction against a plugged outlet spikes intraluminal pressure, igniting intense RUQ biliary colic radiating to the right shoulder/back (positive Murphy’s sign on deep inspiration). If high fever/chills and yellow eyes/skin (Charcot’s triad) appear, suspect life-threatening acute suppurative cholangitis!',
            formula: 'Greasy Feast → CCK Spasm → Neck Impaction (>50 mmHg)  |  Pain + Fever + Jaundice = Charcot Triad',
            takeaway: 'Never flush colic with oil or mask prolonged pain: RUQ pain >6 h or Charcot’s triad (pain + high fever/chills + jaundice) requires immediate ER care!',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 65, Biliary Secretion) & Tokyo Guidelines (TG18) for Acute Cholecystitis & Cholangitis.',
        simplificationNote: 'Model assumption: Couples fasting duration to mucosal bile concentration and Admirand–Small CSI supersaturation alongside fat-driven CCK contraction and neck impaction pressure.',
      },
    },
    tumorStates: {
      normal_epithelium: {
        badge: 'Balanced · Orderly Epithelium',
        title: 'Orderly Renewal · Intact p53 Brakes · Solid Basement Membrane',
        mechanismBrief: 'Epithelial cells maintain crisp polarity and small uniform nuclei under p53 repair/apoptosis surveillance, resting atop a continuous golden basement membrane patrolled by CD8+ T cells.',
        symptoms: ['Healthy tissue homeostasis with no invasive burden', 'Routine imaging commonly spots tiny benign lung/thyroid nodules or simple polyps—these do NOT equal cancer'],
        possibleConditions: ['Normal healthy epithelial turnover', 'Benign inflammatory scar, lymph node, or simple nodule'],
        temporaryActions: [
          'Primary prevention beats wasteful testing: avoid tobacco & secondhand smoke, moderate alcohol, stay active',
          'Get age-appropriate HBV and HPV vaccinations and evaluate H. pylori when clinically indicated',
          'Young healthy adults without risk factors should skip whole-body PET-CT and broad tumor-marker blood packages',
        ],
        redFlags: [
          'Unexplained weight loss (>5–10% over 6 months), persistent blood in sputum/stool/urine, progressive swallowing difficulty, or a firm growing lump merits prompt specialist evaluation.',
        ],
        principleToAction: [
          {
            principle: 'Cancer emerges from years of accumulated DNA damage and brake failure rather than overnight.',
            action: 'Eliminating tobacco, chronic infections, and preventable carcinogens cuts risk directly at the root.',
          },
          {
            principle: 'Over 90% of tiny incidental CT lung nodules or ultrasound thyroid nodules are benign.',
            action: 'Review actual images with a specialist for guideline-based follow-up instead of panicking or taking unproven supplements.',
          },
        ],
        commonMyths: [
          {
            myth: '"A lung nodule, thyroid nodule, or polyp on my checkup automatically means cancer."',
            reality: 'False! Those words describe small physical spots—over 90% are benign scars, cysts, or hyperplasia managed via calm risk-stratified surveillance.',
          },
          {
            myth: '"One blood draw for 20 tumor markers or a whole-body PET-CT catches every early cancer."',
            reality: 'Misleading! Serum tumor markers miss most early cancers while giving frequent false alarms from minor inflammation; PET-CT carries high radiation and is not for healthy screening.',
          },
        ],
      },
      carcinoma_in_situ: {
        badge: 'Golden Intercept Window · Stage 0 (CIS)',
        title: 'Cellular Atypia Piling Up · Basement Membrane Still 100% Intact',
        mechanismBrief: 'Disabled p53 brakes allow hyperchromatic, disorganized cells to pile upward—yet the golden basement membrane beneath remains unbroken, keeping cells cut off from stromal blood vessels.',
        symptoms: ['Pre-invasive polyps and Stage 0 carcinoma in situ almost always cause ZERO pain or warning symptoms', 'Detected almost exclusively through appropriate guideline-based screening (colonoscopy, HPV+TCT, eligible LDCT)'],
        possibleConditions: ['High-grade dysplasia / adenomatous polyp', 'Carcinoma in Situ (Stage 0 CIS — cervical, mucosal GI, lung AIS)'],
        temporaryActions: [
          'Follow specialist advice promptly for endoscopic resection (EMR/ESD) or local excision—complete removal approaches clinical cure',
          'Do not postpone recommended excision for years simply because nothing hurts',
          'Ensure eligible family members (e.g., parents 40–45+) prioritize proven endoscopy over broad blood marker packages',
        ],
        redFlags: [
          'Pathology showing high-grade dysplasia or carcinoma in situ requires timely specialist treatment and structured follow-up—never rely on unproven folk remedies.',
        ],
        principleToAction: [
          {
            principle: 'Because epithelium lacks blood vessels, an intact basement membrane blocks metastatic escape almost completely.',
            action: 'Removing adenomatous polyps during routine 40–45+ colonoscopy breaks the colorectal cancer chain before invasion starts.',
          },
        ],
        commonMyths: [
          {
            myth: '"I feel completely fine with zero pain, so I can wait until symptoms appear to get screened."',
            reality: 'Dangerous misconception! Early pre-invasive lesions are silent; waiting for pain, obstruction, or weight loss often means crossing into advanced invasive stages.',
          },
        ],
      },
      early_invasive: {
        badge: 'Warning · Basement Membrane Breach (Stage I–II)',
        title: 'MMP Breach Into Stroma · Early Invasion & Initial VEGF Sprouting',
        mechanismBrief: 'MMP proteases dissolve an opening in the basement membrane as invasive cords push downward and VEGF begins recruiting fragile neo-vessels. Still a highly treatable curative window, but delay steadily elevates spread risk.',
        symptoms: ['Early invasive tumors may still be subtle or asymptomatic', 'Localized clues can include persistent rectal bleeding/bowel change, post-coital bleeding, persistent cough with blood streaks, or a firm painless breast lump'],
        possibleConditions: ['Early invasive epithelial carcinoma (Stage I–II)'],
        temporaryActions: [
          'Obtain definitive tissue biopsy and guideline staging at an accredited specialty center (histopathology is the gold standard)',
          'Work with a multidisciplinary team (MDT) on timely surgery or targeted multimodal care rather than losing months to unproven remedies',
        ],
        redFlags: [
          'Persistent (>2–4 weeks) rectal bleeding, hoarseness, painless hematuria, postmenopausal bleeding, or unexplained weight loss requires prompt specialist workup—never self-diagnose as minor hemorrhoids.',
        ],
        principleToAction: [
          {
            principle: 'Once the basement membrane is breached, invasive cells sit millimeters from stromal capillaries and lymphatics.',
            action: 'Timely biopsy and evidence-based surgical resection maximize cure probability before systemic dissemination.',
          },
        ],
        commonMyths: [
          {
            myth: '"A needle biopsy will puncture the tumor and spread cancer everywhere."',
            reality: 'False! Modern biopsy needle-tract seeding is exceedingly rare, whereas skipping pathology prevents accurate diagnosis and life-saving targeted or surgical treatment.',
          },
        ],
      },
      metastatic_advanced: {
        badge: 'High Risk · Angiogenesis & Immune Escape (Stage III–IV)',
        title: 'Deep Invasion + VEGF Vascular Highway + PD-L1 Immune Cloak',
        mechanismBrief: 'Widespread basement membrane loss, leaky VEGF neo-vessels fueling distant vascular/lymphatic spread, and PD-L1 immune exhaustion turn a local epithelial lesion into a systemic challenge.',
        symptoms: ['Systemic constitutional signs: progressive weight loss, fatigue, anemia, or persistent localized/bone pain', 'Organ-specific symptoms from regional nodal or distant spread'],
        possibleConditions: ['Locally advanced or metastatic epithelial malignancy (Stage III–IV)'],
        temporaryActions: [
          'Seek comprehensive multidisciplinary oncology care (pathology + molecular/biomarker profiling for targeted, immunotherapy, or systemic regimens)',
          'Maintain balanced protein/calorie nutrition and symptom relief—never attempt extreme starvation diets that weaken immunity',
        ],
        redFlags: [
          'Sudden severe chest pain/dyspnea, heavy hemoptysis, GI hemorrhage, severe headache/vomiting, or high fever during chemotherapy (febrile neutropenia) are oncology emergencies requiring immediate ER care.',
        ],
        principleToAction: [
          {
            principle: 'Once vascular metastasis and PD-L1 escape occur, systemic therapy replaces simple local cure.',
            action: 'This stark contrast underscores why primary prevention and age-appropriate early screening before membrane breach hold the greatest leverage.',
          },
        ],
        commonMyths: [
          {
            myth: '"Starving yourself on water and vegetables will starve cancer cells to death."',
            reality: 'Harmful! Tumors aggressively strip host muscle reserves; malnutrition weakens normal immune defenses and reduces tolerance for effective therapy.',
          },
        ],
      },
    },
    alveolusStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Gas Exchange & Oxygenation Balanced',
        mechanismBrief: 'Ventilation and capillary flow are well matched across an intact 0.5 μm barrier; blood reaches full oxygenation within the first third of capillary transit.',
        symptoms: ['Effortless resting breathing (12–20 breaths/min)', 'Pink lips and nail beds; SpO₂ steady at 95–99%'],
        possibleConditions: ['Healthy resting physiology'],
        temporaryActions: [
          'Maintain regular aerobic activity to preserve alveolar surface reserve',
          'Minimize chronic smoke and particulate exposure to protect barrier integrity',
        ],
        redFlags: ['Seek prompt medical review if resting SpO₂ unexpectedly drops below 93% or sudden chest pain/dyspnea occurs.'],
        principleToAction: [
          {
            principle: 'RBCs fully oxygenate within the first 0.25 s of their 0.75 s capillary transit—leaving a 3× reserve.',
            action: 'Regular aerobic conditioning maintains open capillary surface area so fast exercise blood flow still saturates cleanly.',
          },
          {
            principle: 'The blood-gas barrier is only 0.5 μm thick, making it directly vulnerable to chronic smoke and fine particulates.',
            action: 'Avoid secondhand smoke and wear particulate protection on heavy-pollution days to preserve diffusion efficiency.',
          },
        ],
        commonMyths: [
          {
            myth: '"Breathing canned pure oxygen while healthy boosts energy and brain power."',
            reality: 'Normal hemoglobin is already 97–99% saturated on room air; extra oxygen barely increases carriage and unnecessary high-FiO₂ exposure promotes oxidative lung irritation.',
          },
        ],
      },
      mild_hypoxia: {
        badge: 'Compensating · Caution',
        title: 'Mild Hypoxia / Early Compensation',
        mechanismBrief: 'Alveolar PO₂ has dipped or barrier resistance is rising; peripheral chemoreceptors respond by elevating ventilation depth and heart rate.',
        symptoms: ['Mild exertional breathlessness on stairs or brisk walks', 'Slight resting tachycardia or lightheadedness; SpO₂ 90–94%'],
        possibleConditions: ['Acute high-altitude exposure', 'Early respiratory infection, mild bronchospasm, or poorly ventilated space'],
        temporaryActions: [
          'Stop exertion, sit upright, and loosen tight collar or clothing',
          'Move to fresh air and practice slow pursed-lip breathing (2s inhale, 4s exhale)',
          'Recheck SpO₂ every 10–15 minutes to confirm recovery above 95%',
        ],
        redFlags: ['If SpO₂ fails to rebound after 15 minutes of rest or slips below 92%, seek prompt clinical assessment.'],
        principleToAction: [
          {
            principle: 'SpO₂ ~90% (PaO₂ ~60 mmHg) sits right on the steep cliff edge of the Hill curve.',
            action: 'Stop exerting immediately when SpO₂ falls to 91–93% so capillary transit time lengthens and oxygen demand drops.',
          },
          {
            principle: 'Rapid shallow panting mostly recycles dead-space air without refreshing alveoli.',
            action: 'Use slow pursed-lip breathing (2s nasal inhale, 4s gentle exhale) to deliver fresh air deep into alveoli.',
          },
        ],
        commonMyths: [
          {
            myth: '"91% SpO₂ is only 5 points below 96%—walking around will clear my head."',
            reality: 'Because the dissociation curve bends sharply near 90%, 91% is already near the steep drop; walking speeds up blood flow, shortens diffusion time, and worsens desaturation.',
          },
        ],
      },
      diffusion_impairment: {
        badge: 'Warning · Diffusion Barrier',
        title: 'Thickened Blood-Gas Barrier',
        mechanismBrief: 'Interstitial fluid or fibrosis lengthens the diffusion path; red blood cells leave the capillary before full O₂ equilibration.',
        symptoms: ['Marked breathlessness that worsens when lying flat (orthopnea)', 'Dry cough, nighttime breathlessness, or frothy sputum in severe pulmonary edema'],
        possibleConditions: ['Cardiogenic or high-altitude pulmonary edema', 'Severe pneumonia or interstitial lung fibrosis'],
        temporaryActions: [
          'Sit upright with legs dangling down to reduce pulmonary venous congestion (avoid lying flat)',
          'Stay calm and minimize oxygen demand; use prescribed supplemental oxygen if available',
          'Arrange immediate assisted transport to emergency care',
        ],
        redFlags: ['Orthopnea, frothy sputum, SpO₂ < 92%, or diaphoresis with chest pain require urgent emergency services.'],
        principleToAction: [
          {
            principle: 'By Fick’s law, diffusion drops inversely with thickness T; lying flat returns venous fluid into the lungs and thickens interstitial edema.',
            action: 'Sit upright with legs hanging off the bed edge so gravity pools blood peripherally and relieves pulmonary capillary pressure.',
          },
          {
            principle: 'Raising alveolar PAO₂ enlarges the driving gradient (PA − Pc) across a thickened membrane.',
            action: 'Eliminate talking or walking to conserve O₂ and use prescribed supplemental oxygen while arranging urgent care.',
          },
        ],
        commonMyths: [
          {
            myth: '"If you feel short of breath, lie flat and rest quietly until it passes."',
            reality: 'In pulmonary edema or heart failure, lying flat acutely increases pulmonary congestion and worsens suffocation—needing to sit upright (orthopnea) is an urgent fluid-overload signal.',
          },
        ],
      },
      hypercapnia: {
        badge: 'Warning · Hypoventilation',
        title: 'Alveolar Hypoventilation & CO₂ Retention',
        mechanismBrief: 'Insufficient fresh airflow traps metabolic CO₂ in alveoli and blood, displacing oxygen and risking respiratory acidosis.',
        symptoms: ['Shallow, labored, or abnormally slow breathing', 'Drowsiness, morning throbbing headache, flushed warm skin'],
        possibleConditions: ['COPD exacerbation', 'Severe bronchospasm, respiratory muscle fatigue, or sedative overdose'],
        temporaryActions: [
          'Keep airway clear; adopt a tripod seated posture (leaning slightly forward on knees)',
          'Use slow pursed-lip exhalation to reduce air trapping',
          'Caution: In known COPD, avoid unmonitored high-flow oxygen which can worsen CO₂ retention',
        ],
        redFlags: ['Increasing drowsiness, confusion, or weakening respiratory effort warrants immediate emergency care.'],
        principleToAction: [
          {
            principle: 'CO₂ elimination depends directly on alveolar ventilation V̇A; air trapping keeps stale CO₂ displacing alveolar O₂.',
            action: 'Lean forward in a tripod seated stance with slow pursed-lip exhalation to stent small airways open and vent trapped CO₂.',
          },
          {
            principle: 'Chronic CO₂ retainers rely heavily on mild hypoxic drive and delicate V/Q balance.',
            action: 'In known COPD, stick strictly to clinician-prescribed low-flow O₂ targets (often 88–92%) instead of cranking oxygen to maximum.',
          },
        ],
        commonMyths: [
          {
            myth: '"When a COPD patient feels breathless, max-flow 100% oxygen is always safest."',
            reality: 'Blind high-flow oxygen in chronic CO₂ retainers worsens V/Q mismatch and blunts hypoxic drive, accelerating CO₂ narcosis and drowsiness.',
          },
        ],
      },
      severe_hypoxia: {
        badge: 'Urgent · Hypoxemia',
        title: 'Significant Hypoxemia (Steep Curve Zone)',
        mechanismBrief: 'Arterial PO₂ has fallen onto the steep drop of the dissociation curve, rapidly compromising oxygen delivery to brain and myocardium.',
        symptoms: ['Bluish tint to lips or nail beds (cyanosis)', 'Severe air hunger, inability to speak full sentences, rapid pulse, agitation or confusion'],
        possibleConditions: ['Acute respiratory failure, pulmonary embolism, severe pneumonia, or status asthmaticus'],
        temporaryActions: [
          'Call emergency medical services immediately and report cyanosis / severe dyspnea',
          'Support the person in a comfortable upright seated position with unobstructed airflow',
          'Do not give food or liquids by mouth due to aspiration risk',
        ],
        redFlags: ['Persistent SpO₂ < 90% with cyanosis or altered mental status is an immediate life-threatening emergency.'],
        principleToAction: [
          {
            principle: 'Inside the steep curve drop, brain and myocardium face acute hypoxia within minutes; any exertion drains remaining reserve.',
            action: 'Call emergency services immediately, keep the person still and semi-upright, and never attempt to walk to a clinic.',
          },
          {
            principle: 'Severe dyspnea or confusion impairs airway protection, making oral fluids an aspiration hazard.',
            action: 'Withhold water, food, and pills while keeping the upper airway unobstructed until EMS arrives.',
          },
        ],
        commonMyths: [
          {
            myth: '"Try walking outside for fresh air and sipping warm water to shake off chest tightness and bluish lips."',
            reality: 'Cyanosis and broken speech signal life-threatening hypoxemia; exertion can trigger cardiac arrhythmia or arrest—stay seated and summon emergency care immediately.',
          },
        ],
      },
    },
    nephronStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Filtration & Glucose Reclaim Balanced',
        mechanismBrief: 'Net filtration pressure stays near 10 mmHg; proximal SGLT2 cotransporters reclaim 100% of filtered glucose, leaving final urine sugar-free.',
        symptoms: ['Steady urine volume (1.2–2.0 L/day), pale straw color, minimal transient foam', 'No unexplained thirst, ankle pitting edema, or sudden fatigue'],
        possibleConditions: ['Healthy renal filtration and glycemic homeostasis'],
        temporaryActions: [
          'Maintain even daily hydration (~1.5–1.8 L) and moderate sodium/free-sugar intake',
          'Track three core checkup markers annually: fasting glucose, serum creatinine (eGFR), and urinalysis',
        ],
        redFlags: ['Any first-time positive urine glucose, persistent fine foamy urine, or fasting glucose ≥ 7.0 mmol/L warrants medical follow-up.'],
        principleToAction: [
          {
            principle: 'Nephrons filter ~180 L/day and rely on stable hydrostatic pressure—damaged by chronic hypertension and by dehydration alike.',
            action: 'Hydrate evenly throughout the day and keep dietary salt under 5 g/day to protect glomerular microvasculature.',
          },
        ],
        commonMyths: [
          {
            myth: '"No flank or lower-back pain means my kidneys are completely fine."',
            reality: 'Glomeruli and tubules lack pain fibers; early diabetic or hypertensive kidney injury is silent and only caught via routine urinalysis and blood panels.',
          },
        ],
      },
      hypoglycemia: {
        badge: 'Urgent · Hypoglycemia',
        title: 'Low Plasma Glucose · Adrenergic & Neuroglycopenic Alert',
        mechanismBrief: 'Below 3.9 mmol/L, cerebral glucose supply drops sharply, triggering an immediate adrenaline alarm while filtered glucose nears depletion.',
        symptoms: ['Adrenergic phase: tremor, palpitations, cold sweats, sudden intense hunger', 'Neuroglycopenic phase: dizziness, slurred speech, confusion, or loss of consciousness'],
        possibleConditions: ['Excess insulin/sulfonylurea dose or delayed meal', 'Fasted vigorous exercise or alcohol intake on an empty stomach'],
        temporaryActions: [
          'If awake and able to swallow, follow the "15-15 Rule": take 15 g fast-acting carbs (3–4 glucose tablets, half cup juice, or 1 tbsp sugar water; avoid fatty chocolate which absorbs slowly)',
          'Rest seated for 15 minutes and recheck glucose; repeat 15 g if still < 3.9 mmol/L',
          'Once recovered, follow with a small complex-carb snack if the next meal is > 1 hour away',
        ],
        redFlags: ['If confused, seizing, or unconscious, NEVER force liquids or food by mouth (choking hazard)—place in recovery position and call emergency services immediately.'],
        principleToAction: [
          {
            principle: 'The brain stores negligible glycogen and cannot burn fatty acids rapidly—glucose must enter the bloodstream within 10–15 minutes.',
            action: 'Follow the 15-15 Rule with 15 g fat-free simple sugar (glucose tabs, sugar water, or juice), rest 15 minutes, and retest.',
          },
          {
            principle: 'Alcohol inhibits hepatic gluconeogenesis, removing the liver’s emergency glucose safety net.',
            action: 'Never drink alcohol on an empty stomach, especially when using insulin or sulfonylureas.',
          },
        ],
        commonMyths: [
          {
            myth: '"Eat chocolate, nuts, or drink whole milk to treat sudden hypoglycemia."',
            reality: 'Dietary fat slows gastric emptying and delays sugar absorption; use pure fast-acting carbs first for acute rescue, then follow with complex carbs once stabilized.',
          },
        ],
      },
      prediabetes_alert: {
        badge: 'Caution · Silent Compensation',
        title: 'Hyperglycemia Alert · SGLT2 Working Near Limit',
        mechanismBrief: 'Between 7.0 and 10.0 mmol/L, urine glucose may still read negative because SGLT2 reclaims the extra load—creating a deceptive silent warning phase.',
        symptoms: ['Often completely asymptomatic early on', 'Occasional post-meal drowsiness, subtle dry mouth, or mild fatigue'],
        possibleConditions: ['Impaired fasting glucose / prediabetes', 'Early type 2 diabetes or postprandial high-glycemic spike'],
        temporaryActions: [
          'Take a 15–20 minute brisk walk 20–30 minutes after meals to stimulate muscle glucose uptake',
          'Eat fiber/vegetables and protein before refined starches; cut sugar-sweetened drinks',
          'Schedule a lab fasting venous glucose and HbA1c test to evaluate 3-month glycemic control',
        ],
        redFlags: ['Repeated fasting glucose ≥ 7.0 mmol/L or random glucose ≥ 11.1 mmol/L with thirst/polyuria requires endocrinology evaluation.'],
        principleToAction: [
          {
            principle: 'Contracting skeletal muscle recruits insulin-independent GLUT4 transporters that clear post-meal glucose directly.',
            action: 'Walk 15–20 minutes after meals and eat vegetables/protein before refined starches to flatten glucose spikes.',
          },
          {
            principle: 'Below ~10.0 mmol/L, SGLT2 hides hyperglycemia from routine urine dipsticks.',
            action: 'Check fasting venous glucose and HbA1c directly rather than relying on negative urine sugar.',
          },
        ],
        commonMyths: [
          {
            myth: '"My urine dipstick showed zero sugar, so my blood glucose must be normal."',
            reality: 'Glycosuria only appears once plasma glucose breaches the ~10.0 mmol/L renal threshold; quiet microvascular stress can already be underway between 7.0 and 9.9 mmol/L.',
          },
        ],
      },
      diabetic_glycosuria: {
        badge: 'Warning · Threshold Exceeded',
        title: 'Glycosuria & Osmotic Diuresis (Classic Diabetes Loop)',
        mechanismBrief: 'Exceeding ~10.0 mmol/L saturates SGLT2 carriers; unabsorbed glucose spills into urine and drags water osmotically, driving polyuria and dehydration.',
        symptoms: ['Classic triad: frequent high-volume urination (including nocturia) → intense thirst → fatigue, hunger, or unexplained weight loss', 'Temporary blurred vision from lens osmotic shifts; recurrent skin or urinary infections'],
        possibleConditions: ['Uncontrolled type 1 or type 2 diabetes', 'Stress hyperglycemia or corticosteroid-induced hyperglycemia'],
        temporaryActions: [
          'Rehydrate promptly with plain water or sugar-free electrolyte water—never sweetened drinks',
          'Pause refined sugars; avoid strenuous exercise when glucose > 13.9 mmol/L if ketones are unchecked',
          'Never self-double insulin or oral hypoglycemics without clinical guidance (risk of severe rebound hypoglycemia)',
        ],
        redFlags: ['Watch for Diabetic Ketoacidosis (DKA): nausea/vomiting, abdominal pain, deep rapid breathing (fruity breath), or lethargy requires IMMEDIATE emergency care.'],
        principleToAction: [
          {
            principle: 'Spilled luminal glucose pulls water osmotically—polyuria drives dehydration and compensatory intense thirst.',
            action: 'Rehydrate generously with plain water or sugar-free electrolytes and seek medical guidance to check ketones.',
          },
          {
            principle: 'Without adequate insulin, intense workouts release counter-regulatory hormones that accelerate ketogenesis.',
            action: 'Pause vigorous exercise when glucose exceeds 13.9 mmol/L until ketones are ruled out.',
          },
        ],
        commonMyths: [
          {
            myth: '"Drink less water to stop peeing so much, or go for a hard run to burn off very high blood sugar."',
            reality: 'Restricting fluids accelerates hyperosmolar dehydration, and hard exercise during insulin deficiency can precipitate life-threatening DKA.',
          },
        ],
      },
      hyperfiltration: {
        badge: 'Caution · Glomerular Hypertension',
        title: 'Elevated Glomerular Pressure & Hyperfiltration',
        mechanismBrief: 'Sustained high PGC elevates NFP and GFR initially, but chronic mechanical stress injures podocytes and basement membrane, risking albuminuria.',
        symptoms: ['Typically painless in early stages', 'Occasional head fullness; persistent fine foamy urine once barrier damage begins'],
        possibleConditions: ['Uncontrolled hypertension renal strain', 'Early hyperfiltration stage of diabetic kidney disease'],
        temporaryActions: [
          'Measure seated upper-arm blood pressure after 5 minutes of quiet rest and keep a log',
          'Restrict sodium intake (< 5 g salt/day) and prioritize consistent sleep',
          'Request a urine albumin-to-creatinine ratio (UACR) at your next checkup',
        ],
        redFlags: ['Blood pressure ≥ 180/120 mmHg with severe headache, visual changes, chest pain, or oliguria needs urgent care.'],
        principleToAction: [
          {
            principle: 'Sustained glomerular hypertension stretches podocyte slit diaphragms, leaking trace albumin long before serum creatinine rises.',
            action: 'Log home blood pressure, cut dietary sodium, and ask for a UACR test to detect barrier stress early.',
          },
        ],
        commonMyths: [
          {
            myth: '"An unusually high estimated GFR on a lab report means extra-strong kidneys."',
            reality: 'Early hypertensive or diabetic nephropathy often starts with hyperfiltration—overworked glomeruli under high pressure that need early BP/glycemic protection.',
          },
        ],
      },
      low_oncotic_edema: {
        badge: 'Warning · Low Oncotic Pull',
        title: 'Low Plasma Oncotic Pressure & Edema Tendency',
        mechanismBrief: 'Depleted plasma albumin weakens intravascular water retention, inflating filtration pressure while leaking fluid into subcutaneous tissues.',
        symptoms: ['Puffy eyelids upon waking; pitting edema around ankles and shins by evening', 'Dense, slow-clearing foamy urine if driven by renal protein loss'],
        possibleConditions: ['Nephrotic syndrome / heavy proteinuria', 'Advanced hepatic hypoalbuminemia or severe malnutrition'],
        temporaryActions: [
          'Moderately limit dietary salt and elevate legs during rest to ease swelling',
          'Do not self-medicate with over-the-counter diuretics (risk of electrolyte imbalance or clots)',
          'Obtain prompt urinalysis, 24-hour urine protein, and serum albumin / liver-kidney panels',
        ],
        redFlags: ['Rapidly worsening body swelling, shortness of breath lying flat, sharp drop in urine, or unilateral painful calf swelling requires prompt medical evaluation.'],
        principleToAction: [
          {
            principle: 'Albumin holds water inside blood vessels; when low, extra sodium and fluid rapidly leak into eyelids and ankles.',
            action: 'Limit salt, elevate legs when resting, and get urine protein + serum albumin tested promptly to identify the root cause.',
          },
        ],
        commonMyths: [
          {
            myth: '"Buy over-the-counter water pills (diuretics) to flush away swollen ankles."',
            reality: 'In hypoalbuminemic edema, effective intravascular blood volume is already low—unsupervised diuretics can trigger hypotension, acute kidney injury, and blood clots.',
          },
        ],
      },
      hypoperfusion: {
        badge: 'Urgent · Hypoperfusion',
        title: 'Collapsed Filtration Pressure · Low Renal Perfusion',
        mechanismBrief: 'Low glomerular capillary pressure drops NFP toward zero, cutting filtrate formation and impairing clearance of creatinine, urea, and potassium.',
        symptoms: ['Markedly reduced urine output (< 400 mL/day) with dark concentrated urine', 'Dizziness upon standing, dry mucous membranes, marked weakness, rapid pulse'],
        possibleConditions: ['Severe dehydration (vomiting, diarrhea, heat loss)', 'Hemorrhage, sepsis, or prerenal acute kidney injury'],
        temporaryActions: [
          'For mild-to-moderate fluid loss while awake, sip oral rehydration solution (ORS) steadily',
          'Hold potentially nephrotoxic over-the-counter NSAIDs (e.g., ibuprofen) and contact a clinician',
          'Lie flat with legs slightly elevated if lightheaded while monitoring urine output',
        ],
        redFlags: ['Minimal/no urine for > 8–12 hours, persistent dizziness/cold sweats, hypotension, or inability to keep fluids down demands immediate emergency IV assessment.'],
        principleToAction: [
          {
            principle: 'During dehydration, renal prostaglandins dilate the afferent arteriole to preserve filtration; NSAIDs abruptly shut that lifeline off.',
            action: 'Pause ibuprofen/naproxen during severe vomiting, diarrhea, or dehydration and rehydrate steadily with ORS.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take ibuprofen for fever aches during severe diarrhea and chug plain water quickly."',
            reality: 'Combining dehydration with NSAIDs is a classic trigger for acute kidney injury, while chugging large amounts of electrolyte-free water risks hyponatremia—use steady ORS sips or seek IV fluids.',
          },
        ],
      },
    },
    stomachStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Mucosal Shield & LES Anti-Reflux Balanced',
        mechanismBrief: 'The mucus-bicarbonate gel keeps the gastric surface near neutral pH while ~20 mmHg LES resting pressure locks acid inside the stomach.',
        symptoms: ['Comfortable digestion without heartburn, sour regurgitation, or epigastric burning', 'Restful supine sleep free of nighttime throat irritation'],
        possibleConditions: ['Healthy upper gastrointestinal homeostasis'],
        temporaryActions: [
          'Leave at least 2–3 hours between dinner and lying flat so gastric emptying lowers acid volume',
          'Take NSAIDs (ibuprofen/aspirin) after food rather than on an empty stomach whenever possible',
        ],
        redFlags: ['Persistent black tarry stools, vomiting blood, progressive swallowing difficulty, or unexplained weight loss warrants prompt GI endoscopy evaluation.'],
        principleToAction: [
          {
            principle: 'Normal gastric emptying takes 2–4 hours; lying down early raises intragastric pressure right against the cardia.',
            action: 'Finish meals 3 hours before bedtime and stay upright after eating for zero-cost reflux prevention.',
          },
        ],
        commonMyths: [
          {
            myth: '"Less stomach acid is always better—taking daily antacids prophylactically protects the stomach."',
            reality: 'Normal gastric acid kills ingested pathogens and aids iron, calcium, and B₁₂ absorption; protecting the stomach comes from meal timing and avoiding fasted NSAIDs, not needless chronic suppression.',
          },
        ],
      },
      mild_dyspepsia: {
        badge: 'Caution · Mild Imbalance',
        title: 'Mild Acid Irritation or Posture-Mitigated Reflux',
        mechanismBrief: 'Luminal acidity is elevated or LES tone is reduced, yet upright or left-lateral gravity keeps esophageal acid contact modest and mucosal defenses intact.',
        symptoms: ['Occasional belching, mild epigastric fullness, or faint sour taste', 'Noticeably relieved when sitting upright or resting on the left side'],
        possibleConditions: ['Mild functional dyspepsia / transient hyperacidity', 'Reflux-prone LES partially relieved by left-lateral posture'],
        temporaryActions: [
          'Stay upright or rest on your left side; avoid tight waistbands or bending forward after meals',
          'Pause strong coffee, strong tea, fizzy drinks, and greasy meals; sip warm water to rinse the lower esophagus',
          'Switch the next 1–2 meals to smaller, bland portions to give mucosa recovery margin',
        ],
        redFlags: ['Heartburn occurring more than twice weekly or waking you repeatedly at night warrants GI evaluation for GERD or H. pylori.'],
        principleToAction: [
          {
            principle: 'Left-lateral lying drops the gastric fundus below the cardia, cutting hydrostatic reflux exposure by over half without changing anything else.',
            action: 'If you must lie down soon after eating or feel mild sourness, turn onto your left side with upper torso slightly elevated.',
          },
          {
            principle: 'Small sips of warm water and saliva bicarbonate mechanically wash acid back down from the lower esophagus.',
            action: 'Sip plain water or chew sugar-free gum briefly rather than gulping milk or strong tea.',
          },
        ],
        commonMyths: [
          {
            myth: '"Drink a large mug of milk or strong tea to soothe mild sour stomach."',
            reality: 'Caffeine relaxes the LES, while milk protein and calcium briefly buffer acid only to trigger gastrin-mediated rebound acid hypersecretion.',
          },
        ],
      },
      acid_reflux: {
        badge: 'Warning · Acid Reflux',
        title: 'Relaxed LES + Flat/Right Posture · Esophageal Reflux',
        mechanismBrief: 'Low LES tone from heavy fatty meals, alcohol, or caffeine combines with flat/right-side gravity, flooding the unprotected lower esophagus with HCl and pepsin.',
        symptoms: ['Burning behind the breastbone (heartburn) or sour-bitter fluid rising into the throat', 'Immediately worsens when lying flat or on the right side; nighttime coughing or throat clearing'],
        possibleConditions: ['Gastroesophageal reflux disease (GERD) / reflux esophagitis', 'Acute nocturnal reflux after late heavy meals or alcohol'],
        temporaryActions: [
          'Sit upright right away; when returning to sleep, switch to LEFT-side lying and elevate the entire upper torso 15–20 cm with a wedge (not just stacking neck pillows)',
          'Loosen tight belts/waistbands, sip plain water to clear esophageal acid, and optionally chew sugar-free gum to boost alkaline saliva',
          'Avoid late snacks, alcohol, peppermint, chocolate, and coffee; recurrent episodes warrant discussing antacids/alginates or acid suppression with a clinician',
        ],
        redFlags: ['Critical check: Chest burning or pressure in older adults or anyone with cardiovascular risk—especially with jaw/arm radiation, sweating, or dyspnea—must be evaluated for cardiac ischemia first, never assumed to be simple heartburn.'],
        principleToAction: [
          {
            principle: 'Lying flat or on the right submerges the cardia beneath the acid pool; switching to the left drops the fundus below the LES.',
            action: 'Turn onto your left side immediately during nighttime heartburn, elevate the upper body slope, and stop eating 3 hours before bed.',
          },
          {
            principle: 'High-fat meals delay gastric emptying and trigger CCK release that relaxes the LES; tight waistbands raise intra-abdominal pressure.',
            action: 'Keep evening meals lighter and lower-fat, skip bedtime alcohol/chocolate, and relieve abdominal compression.',
          },
        ],
        commonMyths: [
          {
            myth: '"Drink a big glass of hot milk for midnight heartburn and prop two pillows under your head while lying flat."',
            reality: 'Milk adds volume and stimulates rebound acid secretion; bending only the neck creases the abdomen and increases reflux—elevate the whole upper torso and turn onto your left side.',
          },
          {
            myth: '"Take vinegar or strong lemon water because heartburn is caused by poor digestion."',
            reality: 'Extra acid directly burns already inflamed esophageal mucosa and intensifies retrosternal pain.',
          },
        ],
      },
      nsaid_erosion: {
        badge: 'Warning · Barrier Erosion',
        title: 'Depleted Mucus-Bicarbonate Shield · Mucosal Injury Risk',
        mechanismBrief: 'Fasted NSAIDs (ibuprofen, aspirin) inhibit COX-1 and prostaglandin E₂, thinning the mucus gel while fasting HCl (~pH 1.5) back-diffuses directly into the stomach wall.',
        symptoms: ['Gnawing or burning upper-central abdominal pain, often worse on an empty stomach', 'Nausea, loss of appetite, or dark tarry stools if mucosal bleeding develops'],
        possibleConditions: ['NSAID-induced acute erosive gastritis', 'H. pylori gastritis or early peptic ulceration'],
        temporaryActions: [
          'Stop non-essential fasted NSAIDs immediately (if pain/fever control is required, consult a clinician for safer alternatives or gastroprotection)',
          'Avoid alcohol, strong coffee, and spicy irritants; buffer fasting acid with small, gentle warm meals',
          'Monitor stool color over the next 2–3 days to ensure no black tarry stools appear',
        ],
        redFlags: ['Vomiting blood or coffee-ground material, black tarry stools (melena), sudden severe knife-like abdominal pain, or faintness signals GI bleeding/perforation—seek emergency care immediately.'],
        principleToAction: [
          {
            principle: 'NSAIDs disable COX-1 prostaglandin defense precisely when an empty stomach has maximal unbuffered HCl.',
            action: 'Always take ibuprofen or aspirin after food, avoid pairing with alcohol, and never stack multiple OTC cold/pain remedies containing hidden NSAIDs.',
          },
          {
            principle: 'Slow mucosal bleeding oxidized by gastric acid turns stool glossy tar-black (melena) before severe pain may appear.',
            action: 'Check stool color when taking anti-inflammatories and seek urgent care for unexplained black stools.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take ibuprofen on an empty stomach so it kicks in faster, or double up two different painkillers."',
            reality: 'Fasted NSAIDs strip mucosal prostaglandins inside a pH 1.5 acid bath, sharply raising erosion and bleeding risk; stacking NSAIDs compounds both gastric and renal toxicity.',
          },
        ],
      },
      combined_ulcer_risk: {
        badge: 'Urgent · Dual Failure',
        title: 'Concurrent Reflux & Mucosal Erosion · High Ulcer Risk',
        mechanismBrief: 'High acid load strikes simultaneously through a relaxed LES into the esophagus and through a depleted mucus barrier into bare gastric mucosa.',
        symptoms: ['Severe retrosternal burning paired with persistent gnawing epigastric pain', 'Nighttime pain or sour choking awakenings, prominent nausea, and fatigue'],
        possibleConditions: ['Severe reflux esophagitis combined with NSAID- or H. pylori-related peptic ulcer', 'High-risk acute hemorrhagic erosive gastritis'],
        temporaryActions: [
          'Immediately discontinue non-essential NSAIDs, alcohol, tobacco, and caffeine',
          'Stay upright or left-side elevated with gentle sips of water; avoid heavy meals or trying to push through pain',
          'Seek prompt gastroenterology evaluation for H. pylori testing, gastroprotective therapy, or endoscopy',
        ],
        redFlags: ['Bloody or coffee-ground emesis, black tarry stools, sudden rigid abdominal pain, dizziness, or chest pain radiating to the arm demands immediate emergency evaluation.'],
        principleToAction: [
          {
            principle: 'When mucus collapse, LES incompetence, and severe acid coincide, damaged mucosa cannot heal passively under continuous acid exposure.',
            action: 'Remove all mucosal aggressors immediately, use left-side elevation for mechanical relief, and obtain timely clinical gastroprotection.',
          },
        ],
        commonMyths: [
          {
            myth: '"Pop an ibuprofen or OTC painkiller to dull stubborn stomach pain and sleep it off."',
            reality: 'Taking NSAIDs for stomach pain masks warning pain while accelerating mucosal ulceration toward perforation or hemorrhage—a classic preventable emergency.',
          },
        ],
      },
    },
    heartStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Valves & Coronary Supply-Demand Balanced',
        mechanismBrief: 'A resting heart rate near 72 bpm preserves a generous 67% diastolic filling window while clear coronary arteries maintain ample oxygen reserve.',
        symptoms: ['Steady resting pulse (60–100 bpm) without exertional chest tightness', 'Resting upper-arm blood pressure below 120/80 mmHg'],
        possibleConditions: ['Healthy resting cardiovascular homeostasis'],
        temporaryActions: [
          'Maintain ~150 min/week of moderate aerobic exercise to strengthen pump efficiency and microvascular reserve',
          'Track blood pressure, fasting glucose, and LDL-C periodically while staying smoke-free',
        ],
        redFlags: ['New exertional chest pressure, unexplained syncope/palpitations, or repeated BP ≥ 140/90 mmHg warrants timely cardiology review.'],
        principleToAction: [
          {
            principle: 'Coronary plaques accumulate silently under years of high LDL-C, elevated blood pressure, and tobacco exposure.',
            action: 'Controlling lipids, BP, glucose, and avoiding smoke while asymptomatic delivers the highest lifelong protection.',
          },
        ],
        commonMyths: [
          {
            myth: '"A normal resting ECG and zero chest pain guarantee my coronary arteries are completely clear."',
            reality: 'Resting ECGs are frequently normal even with 50–65% coronary plaques; monitoring LDL-C, BP, and metabolic health catches risk years earlier.',
          },
        ],
      },
      tachycardia_strain: {
        badge: 'Caution · Shortened Diastole',
        title: 'Tachycardia Strain · Narrowed Coronary Window',
        mechanismBrief: 'Rapid heart rate disproportionately squeezes diastole while multiplying myocardial oxygen demand, narrowing the coronary perfusion safety margin.',
        symptoms: ['Noticeable racing or pounding heartbeat, mild breathlessness, or lightheadedness', 'Often triggered by sleep loss, excess caffeine, fever, dehydration, or stress'],
        possibleConditions: ['Sinus tachycardia (stress, caffeine, dehydration, fever, anemia, hyperthyroidism)', 'Paroxysmal supraventricular tachycardia (SVT) or new atrial fibrillation'],
        temporaryActions: [
          'Stop exertion immediately and sit or recline calmly; pause caffeine, energy drinks, and alcohol',
          'Practice slow paced breathing (4s inhale, 6s exhale) to engage vagal tone while checking pulse and blood pressure',
          'If driven by fever or fluid loss, rehydrate steadily with water or oral rehydration solution',
        ],
        redFlags: ['Sustained resting heart rate > 130–150 bpm—or any tachycardia with chest pain, fainting, cold sweats, or dyspnea—needs immediate emergency ECG evaluation.'],
        principleToAction: [
          {
            principle: 'Lowering a racing heart rate simultaneously cuts oxygen demand AND re-expands the diastolic coronary perfusion window.',
            action: 'Sit still, eliminate stimulants, breathe slowly, and log the pulse rate and duration for clinical evaluation.',
          },
        ],
        commonMyths: [
          {
            myth: '"A racing heart just means poor fitness—go jog it off to steady your rhythm."',
            reality: 'Exercising through unexplained tachycardia further compresses diastole and risks syncope or dangerous arrhythmias; rest and assess first.',
          },
        ],
      },
      hypertensive_overload: {
        badge: 'Caution · High Afterload',
        title: 'Hypertensive Overload · Elevated LV Oxygen Demand',
        mechanismBrief: 'High systolic blood pressure forces the left ventricle to eject against elevated resistance, raising HR × SBP oxygen demand and injuring arterial endothelium.',
        symptoms: ['Frequently silent early on; occasional occipital tightness, head fullness, or exertional palpitations', 'Accelerates atherosclerotic plaque buildup and ventricular stiffening over time'],
        possibleConditions: ['Uncontrolled primary hypertension or acute stress/high-sodium BP spike', 'Early hypertensive cardiac afterload'],
        temporaryActions: [
          'Sit quietly with back supported for 5 minutes and recheck upper-arm blood pressure accurately',
          'Reduce immediate physical/emotional strain, cut excess dietary salt, and prioritize sleep',
          'Never abruptly stop prescribed antihypertensives or self-double doses; bring a BP log to your clinician',
        ],
        redFlags: ['BP ≥ 180/120 mmHg accompanied by severe headache, chest pain, visual loss, slurred speech, or limb weakness is a hypertensive emergency—call EMS immediately.'],
        principleToAction: [
          {
            principle: 'Because myocardial demand scales directly with HR × SBP, steady systolic control lowers wall stress every single beat.',
            action: 'Keep a morning/evening home BP log, restrict sodium, and follow steady clinician-guided management.',
          },
        ],
        commonMyths: [
          {
            myth: '"If high blood pressure doesn’t cause dizziness, skip treatment and only take extra pills when a headache hits."',
            reality: 'Vascular and left-ventricular injury builds silently; erratic crash dosing can abruptly drop diastolic perfusion—consistent daily control protects heart and brain.',
          },
        ],
      },
      exertional_angina: {
        badge: 'Warning · Exertional Ischemia',
        title: 'Exhausted Coronary Reserve · Exertional Angina',
        mechanismBrief: 'Moderate-to-severe LAD plaque handles resting demand, but higher HR and BP during exertion push oxygen demand past the Poiseuille supply ceiling.',
        symptoms: ['Substernal squeezing, tightness, or heaviness triggered by stairs, brisk walking, heavy meals, or cold wind', 'May radiate to left shoulder/arm, jaw, or upper abdomen; typically eases within 3–5 minutes of stopping activity'],
        possibleConditions: ['Stable exertional angina (coronary artery disease)', 'Microvascular angina or severe anemia unmasking stenosis'],
        temporaryActions: [
          'Stop moving immediately and sit quietly—never try to "walk it off"; loosen tight collars and breathe calmly',
          'Only if personally prescribed nitroglycerin: confirm seated posture, adequate BP (SBP ≥ 90 mmHg), and zero PDE5-inhibitor use (e.g., sildenafil) in the past 24–48h before sublingual use',
          'If pain does not resolve within 5–10 minutes of rest—or episodes grow more frequent—treat as an urgent emergency',
        ],
        redFlags: ['Chest pressure occurring at rest, lasting > 15 minutes, or paired with cold sweats, nausea, or dyspnea demands IMMEDIATE emergency services for possible heart attack.'],
        principleToAction: [
          {
            principle: 'Exertional angina occurs when demand briefly overshoots a fixed stenosis ceiling—stopping exertion drops HR and SBP within minutes to restore balance.',
            action: 'Halt activity on the spot, shield mouth/nose from freezing air that triggers vasospasm, and arrange prompt cardiology evaluation.',
          },
        ],
        commonMyths: [
          {
            myth: '"Slapping the inner elbow hard or walking briskly will shake open a blocked coronary artery."',
            reality: 'Slapping the elbow cannot clear atherosclerotic plaque and pain-induced adrenaline spikes HR and BP, worsening ischemia or triggering plaque rupture.',
          },
          {
            myth: '"Always take nitroglycerin right away for any chest pain without checking blood pressure or other meds."',
            reality: 'Nitroglycerin lowers blood pressure sharply; taking it during hypotension, right-ventricular MI, or after PDE5 inhibitors can trigger life-threatening shock.',
          },
        ],
      },
      acute_ischemia: {
        badge: 'Urgent · Acute Ischemia',
        title: 'Critical Coronary Occlusion · Acute MI Alert',
        mechanismBrief: 'Severe stenosis or plaque rupture with thrombosis collapses coronary supply below resting demand, putting downstream myocardium at immediate risk of necrosis and ventricular fibrillation.',
        symptoms: ['Severe, persistent substernal crushing pressure, tightness, or sense of doom (> 15 minutes, unrelieved by rest)', 'Cold drenching sweats, pallor, nausea/vomiting, dyspnea; may present atypically as jaw, back, or epigastric pain'],
        possibleConditions: ['Acute myocardial infarction (STEMI / NSTEMI)', 'Acute coronary syndrome (ACS) / unstable angina'],
        temporaryActions: [
          'Call emergency medical services immediately and state "suspected heart attack"—NEVER walk, bike, or drive yourself to the hospital',
          'Keep the person completely still in a comfortable semi-seated or lying position to minimize oxygen demand; unlock the front door for paramedics',
          'Do not blindly stack nitroglycerin without BP checks or force fluids; monitor breathing and begin CPR + AED immediately if cardiac arrest occurs',
        ],
        redFlags: ['Time is myocardium: chest pain with sweating lasting > 15 minutes requires immediate EMS transport with defibrillation capability to a PCI-capable chest-pain center.'],
        principleToAction: [
          {
            principle: 'Minutes of total occlusion cause irreversible myocardial necrosis and high early risk of sudden ventricular fibrillation—EMS defibrillators and cath-lab pre-activation save lives.',
            action: 'Absolute rest to minimize demand + immediate EMS call; never wait until morning or drive yourself.',
          },
        ],
        commonMyths: [
          {
            myth: '"Wait until morning to see if nighttime chest pain and cold sweats pass, or drive yourself to save time."',
            reality: 'Early ventricular fibrillation can cause sudden collapse behind the wheel, and waiting hours permanently kills rescuable heart muscle—always call EMS immediately.',
          },
        ],
      },
    },
    skinStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Set Point & Cutaneous Thermal Balance Steady',
        mechanismBrief: 'Core temperature matches the 37.0°C hypothalamic set point; moderate dermal perfusion balances resting metabolism against dry and insensible evaporative loss.',
        symptoms: ['Core temperature 36.2–37.2°C, comfortable skin warmth without chills or heavy sweating', 'Clear alertness and steady energy'],
        possibleConditions: ['Healthy thermoregulatory homeostasis'],
        temporaryActions: [
          'Dress in breathable layers matched to ambient temperature and humidity',
          'Hydrate proactively before thirst during warm-weather activity',
        ],
        redFlags: ['Unexplained fever lasting > 3 days or sudden overheating with confusion after heat exposure warrants prompt medical care.'],
        principleToAction: [
          {
            principle: 'Skin perfusion and sweat vaporization provide the vast majority of heat shedding, so breathable fabric directly protects cooling margin.',
            action: 'Choose loose, breathable clothing in humid heat and sip fluids ahead of thirst.',
          },
        ],
        commonMyths: [
          {
            myth: '"Normal body temperature must be exactly 37.0°C; 37.2°C already means a fever."',
            reality: 'Healthy temperature naturally fluctuates between 36.0 and 37.3°C across the day (higher in late afternoon and after meals).',
          },
        ],
      },
      fever_rising_chill: {
        badge: 'Fever · Rising Chills',
        title: 'Elevated Set Point · Vasoconstriction & Shivering',
        mechanismBrief: 'Infection pyrogens raised the hypothalamic set point near 39°C while core temperature lags behind—triggering skin vasoconstriction, pale cold extremities, goosebumps, and shivering heat production.',
        symptoms: ['Pronounced chills, shivering, goosebumps, and cold hands/feet while thermometer readings climb rapidly', 'Body aches, fatigue, or headache'],
        possibleConditions: ['Early viral or bacterial infection (influenza, pneumonia, gastroenteritis, UTI)', 'Transient post-vaccination febrile response'],
        temporaryActions: [
          'Use a light comfort blanket and warm fluids to ease exhausting shivering, but never bundle tightly under heavy duvets',
          'Track temperature and alertness; if ≥ 38.5°C with marked discomfort, standard single-ingredient antipyretics (acetaminophen or ibuprofen per label/clinician) reset the hypothalamic set point downward',
          'Avoid icy baths or alcohol rubs during chills—cold skin signals trigger even stronger shivering and vasoconstriction',
        ],
        redFlags: ['Persistent fever > 39.5°C, stiff neck, severe headache/vomiting, rapid breathing, lethargy, non-blanching rash, or any fever in infants < 3 months demands urgent care.'],
        principleToAction: [
          {
            principle: 'Cold hands during chills mean core temperature is chasing a raised 39°C set point—resetting the hypothalamic thermostat with fluids/appropriate antipyretics addresses the true driver.',
            action: 'Keep comfort layers light during chills, then promptly uncover once skin flushes and sweating begins.',
          },
        ],
        commonMyths: [
          {
            myth: '"Pile on heavy blankets to ‘sweat out’ a fever during chills."',
            reality: 'Heavy bundling cannot lower the hypothalamic set point; it traps heat and pushes core temperature dangerously past 40°C, risking febrile seizures or overheating injury.',
          },
          {
            myth: '"Rubbing the body with rubbing alcohol or liquor cools a fever fastest."',
            reality: 'Alcohol absorbs through skin and lungs causing dangerous toxicity (especially in children) while triggering intense vasoconstriction and rebound shivering.',
          },
        ],
      },
      fever_defervescence: {
        badge: 'Fever · Defervescence',
        title: 'Set Point Dropping · Vasodilation & Sweating',
        mechanismBrief: 'The hypothalamic set point has dropped back toward normal while core temperature remains elevated—opening dermal capillaries wide and activating sweat glands to dump excess heat.',
        symptoms: ['Warm flushed skin, warm extremities, and brisk sweating', 'Gradually falling temperature with easing aches'],
        possibleConditions: ['Antipyretic onset or natural fever resolution phase'],
        temporaryActions: [
          'Remove heavy blankets immediately, keep the room comfortable (~24–26°C) with gentle airflow so sweat evaporates efficiently',
          'Wipe face, neck, and armpits with a lukewarm damp cloth and change into dry breathable clothing',
          'Replace lost sweat fluids and electrolytes steadily with water or oral rehydration solution (ORS)',
        ],
        redFlags: ['Dizziness on standing from severe sweat loss, minimal urine, or fever recurring beyond 3 days warrants medical assessment.'],
        principleToAction: [
          {
            principle: 'Defervescence relies on unobstructed skin airflow to evaporate sweat and radiate vascular heat.',
            action: 'Uncover promptly, keep skin dry and airy, and replenish water and salts lost in sweat.',
          },
        ],
        commonMyths: [
          {
            myth: '"Never turn on AC or uncover during a fever break because any breeze causes chronic illness."',
            reality: 'Stuffy overheated rooms stall evaporation; a comfortable 24–26°C room without cold drafts blowing directly onto wet skin makes fever recovery safer.',
          },
        ],
      },
      heat_exhaustion: {
        badge: 'Warning · Heat Overload',
        title: 'Blocked Evaporative Cooling · Heat Exhaustion',
        mechanismBrief: 'Set point stays normal (37.0°C), yet high air temperature cuts dry heat loss while high humidity cripples sweat evaporation—causing profuse ineffective sweating and fluid depletion.',
        symptoms: ['Heavy drenching sweat without relief, flushed or pale clammy skin', 'Dizziness, thirst, weakness, nausea, headache, or calf muscle cramps'],
        possibleConditions: ['Heat exhaustion / early heat illness', 'Strenuous outdoor work or exercise in hot-humid weather'],
        temporaryActions: [
          'Stop activity immediately, move to air conditioning or shade, and loosen tight clothing',
          'Restart evaporative cooling actively: apply cool wet cloths to neck, armpits, and groin while fanning continuously',
          'If fully alert, sip cool electrolyte water or ORS steadily—avoid alcohol and heavy caffeine',
        ],
        redFlags: ['If symptoms fail to improve within 30 minutes, core temp climbs ≥ 39.5°C, or confusion/slurred speech appears, treat immediately as life-threatening heatstroke.'],
        principleToAction: [
          {
            principle: 'When humid air blocks sweat vaporization, dripping sweat dehydrates you without cooling—lowering surrounding humidity and adding airflow restores evaporation immediately.',
            action: 'Move to AC/shade + spray cool water with continuous fanning + sip electrolyte fluids.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take ibuprofen or acetaminophen to bring down a 39°C temperature caused by heat exhaustion."',
            reality: 'In heat illness the hypothalamic set point is already 37.0°C—antipyretics cannot cool heatstroke and NSAIDs risk acute kidney injury during dehydration.',
          },
        ],
      },
      heatstroke_alert: {
        badge: 'Urgent · Heatstroke',
        title: 'Evaporative Collapse · Core Hyperthermia Emergency',
        mechanismBrief: 'Despite a normal 37.0°C set point, extreme heat and humidity overwhelm both dry and evaporative cooling, driving core temperature past 40°C toward brain and multi-organ injury.',
        symptoms: ['Core temperature ≥ 40°C with hot skin (exertional heatstroke patients often STILL sweat heavily!)', 'Defining red flag: CNS dysfunction—confusion, slurred speech, agitation, seizures, or collapse'],
        possibleConditions: ['Exertional or classic heatstroke (medical emergency)'],
        temporaryActions: [
          'Call emergency medical services immediately AND follow the golden rule: "Cool First, Transport Second"',
          'Remove excess clothing and cool aggressively at once: cold-water immersion (protecting airway) or continuous cold-water dousing + ice packs on neck/armpits/groin + strong fanning to drop core temp below 39°C within 30 minutes',
          'If confused, vomiting, or unconscious, NEVER force oral water or fever pills—place on side to protect airway until EMS arrives',
        ],
        redFlags: ['High body heat plus ANY altered mental status, seizure, or collapse is a true life-threatening emergency—every minute above 40.5°C compounds organ injury.'],
        principleToAction: [
          {
            principle: 'Heatstroke is pure thermodynamic overload where antipyretics fail completely; only rapid conductive/evaporative physical heat extraction saves brain and organs.',
            action: 'Start aggressive cold-water cooling on the spot while calling EMS—never wait passively or give ibuprofen.',
          },
        ],
        commonMyths: [
          {
            myth: '"If the person is still sweating, it can’t be heatstroke—just give them ibuprofen and let them rest."',
            reality: 'Exertional heatstroke victims frequently sweat profusely while core temp exceeds 40°C; any confusion or collapse in heat demands immediate cold-water cooling and EMS, never fever pills.',
          },
        ],
      },
      hypothermia_risk: {
        badge: 'Warning · Hypothermia',
        title: 'Core Temp < 36°C · Cold Loss Outpacing Heat Generation',
        mechanismBrief: 'Cold or wet heat loss has outstripped vasoconstriction and shivering thermogenesis, slowing cellular metabolism and neurological conduction.',
        symptoms: ['Intense shivering, pale cold skin or bluish lips, clumsy stiff fingers', 'Warning progression: shivering paradoxically stops, slurred speech, confusion, or severe drowsiness'],
        possibleConditions: ['Cold/wet environmental exposure', 'Impaired thermogenesis in older adults, hypoglycemia, or alcohol exposure in cold'],
        temporaryActions: [
          'Move out of wind and cold immediately, strip wet clothing, and insulate the head, neck, and core trunk with dry layers',
          'Rewarm gently and progressively (blankets, insulated warm packs over chest/armpits); if fully awake, offer sips of warm sweet drinks',
          'Avoid hot-water limb immersion, vigorous skin rubbing, or alcohol',
        ],
        redFlags: ['Stopped shivering, confusion, slurred speech, or core temp < 35°C signals severe hypothermia—handle gently to avoid triggering arrhythmia and call emergency services immediately.'],
        principleToAction: [
          {
            principle: 'Wet fabric conducts heat > 20× faster than dry air, and alcohol dilates skin vessels to dump remaining core warmth.',
            action: 'Remove wet layers, insulate the core trunk first, sip warm sugary fluids if alert, and never drink alcohol to warm up.',
          },
        ],
        commonMyths: [
          {
            myth: '"Drink strong liquor to warm up fast, and plunge freezing hands and feet into hot water."',
            reality: 'Alcohol accelerates core heat loss despite a brief warm flush, and immersing cold limbs in hot water shunts icy peripheral blood straight to the heart, risking lethal afterdrop and arrhythmia.',
          },
        ],
      },
    },
    earStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Clear Semicircular Canals · Vestibular Balance Steady',
        mechanismBrief: 'Otolith crystals remain anchored on the utricular macula; posterior-canal endolymph stays debris-free so the cupula deflects only during genuine head turns.',
        symptoms: ['Rolling in bed, bending down, or looking up causes zero room-spinning sensation', 'Steady gait and crisp gaze stabilization during movement'],
        possibleConditions: ['Healthy vestibular homeostasis'],
        temporaryActions: [
          'Maintain consistent sleep, adequate vitamin D/calcium status, and avoid sudden whiplash-like head jerks',
          'Sit at the bedside for 30 seconds before standing at night to support vestibular and blood-pressure adaptation',
        ],
        redFlags: ['Sudden continuous vertigo paired with slurred speech, double vision, facial droop, or limb weakness requires immediate emergency stroke evaluation.'],
        principleToAction: [
          {
            principle: 'Otoliths are calcium carbonate microcrystals bonded to a gelatinous membrane whose stability benefits from bone health and rest.',
            action: 'Healthy sleep, vitamin D adequacy, and head-injury prevention reduce recurrent otolith detachment.',
          },
        ],
        commonMyths: [
          {
            myth: '"Every episode of spinning vertigo comes from poor brain circulation or cervical spondylosis needing IV drips."',
            reality: 'Brief position-triggered spinning is most often inner-ear BPPV—a mechanical crystal displacement resolved in minutes by targeted repositioning rather than blood-thinning drips.',
          },
        ],
      },
      otolith_dislodged_rest: {
        badge: 'Caution · Canal At Rest',
        title: 'Dislodged Canal Otoliths · Quiet While Head Is Still',
        mechanismBrief: 'Detached crystals sit at the bottom of the posterior canal without moving endolymph while the head stays upright and still, keeping the cupula neutral.',
        symptoms: ['Minimal or zero spinning while seated still, sometimes mild floating unease', 'Abrupt lying back, rolling over, or looking up sharply re-triggers spinning'],
        possibleConditions: ['Posterior-canal BPPV between positional attacks'],
        temporaryActions: [
          'Move slowly when lying down or turning until evaluated; avoid ladders, heights, or driving during active flares',
          'Sleep slightly propped up and avoid rolling onto the provocative ear side temporarily',
          'Schedule an ENT or neurology vestibular exam (Dix-Hallpike test) to confirm the side and perform targeted Epley repositioning',
        ],
        redFlags: ['Vertigo persisting continuously at rest for hours—or accompanied by hearing loss, severe headache, double vision, slurred speech, or inability to walk—is NOT simple BPPV; seek urgent care.'],
        principleToAction: [
          {
            principle: 'Crystals bend the cupula only while actively sliding through the canal—holding the head steady halts endolymph drag.',
            action: 'Move calmly to avoid falls until a clinician confirms the affected side and clears the canal with Epley positioning.',
          },
        ],
        commonMyths: [
          {
            myth: '"Shake your head vigorously left and right at home to fling the crystals back into place."',
            reality: 'Random vigorous shaking without knowing left vs right ear or which canal is involved can push crystals into harder-to-treat canals or strain cervical arteries.',
          },
        ],
      },
      bppv_acute_attack: {
        badge: 'Warning · Positional Vertigo',
        title: 'Gravity-Driven Stone Slide · Acute BPPV Attack',
        mechanismBrief: 'Reclining or rolling quickly sends detached crystals plunging down the posterior canal, dragging endolymph and bending the cupula to trigger intense false spinning.',
        symptoms: ['Sudden room-spinning vertigo starting 2–5 seconds after rolling in bed or lying back, often with nausea', 'Hallmark: subsides spontaneously within 20–45 seconds (< 60s) once the head stays still, without limb weakness or slurred speech'],
        possibleConditions: ['Benign Paroxysmal Positional Vertigo (acute PC-BPPV attack)', 'Essential differential: posterior-circulation stroke (central vertigo) and vestibular neuritis'],
        temporaryActions: [
          'Brace securely on the bed or chair, fix gaze or close eyes, and hold your head completely motionless for 60 seconds while crystals settle',
          'Run the "BE FAST" stroke red-flag check immediately: Balance inability to stand (B), Eyes double vision/loss (E), Face droop (F), Arm/leg weakness (A), Speech slurring (S) -> call EMS immediately (T)!',
          'If BE FAST is completely clear and spinning resolves in < 60s, arrange assisted ENT/neurology visit for Dix-Hallpike confirmation and Epley repositioning',
        ],
        redFlags: ['[BE FAST STROKE SCREEN] Continuous unremitting vertigo lasting hours, OR any double vision, slurred speech, choking, facial droop, limb numbness/weakness, inability to sit upright, or severe occipital headache demands IMMEDIATE emergency services!'],
        principleToAction: [
          {
            principle: 'Crystals settle at the canal trough within 30–45 seconds; panicking and thrashing your head repeatedly re-sloshes the cupula.',
            action: 'Freeze head posture safely for 1 minute, screen BE FAST to rule out stroke, then pursue targeted mechanical repositioning.',
          },
          {
            principle: 'IV blood-thinning or vasodilator infusions cannot dissolve inorganic calcium carbonate crystals inside the membranous labyrinth.',
            action: 'Skip unindicated IV drips and go straight for side-confirmed Epley repositioning—the guideline first-line treatment.',
          },
        ],
        commonMyths: [
          {
            myth: '"Get a few days of blood-thinning or circulation-boosting IV infusions to dissolve inner-ear stones."',
            reality: 'IV infusions cannot dissolve calcium carbonate otoconia and delay effective mechanical repositioning—while if the real cause is a brainstem stroke, unindicated clinic drips waste the thrombolysis window.',
          },
          {
            myth: '"Assume all sudden vertigo with nausea is harmless ear stones and wait it out in bed."',
            reality: 'Cerebellar or brainstem strokes frequently mimic vertigo; continuous hours-long spinning, double vision, slurred speech, or truncal ataxia requires emergency stroke imaging immediately.',
          },
        ],
      },
      epley_maneuver_active: {
        badge: 'Repositioning · Gravity Guide',
        title: 'Epley Maneuver In Progress · Advancing Crystals',
        mechanismBrief: 'Sequential timed head turns roll the otolith cluster up and over the posterior canal arc toward the common crus; brief, diminishing dizziness at each step confirms crystals are moving properly.',
        symptoms: ['Brief, progressively milder spinning for 10–30 seconds after turning into stages ①–③', 'Calms smoothly as crystals settle during each 30–60s hold'],
        possibleConditions: ['Guided Epley canalith repositioning for PC-BPPV'],
        temporaryActions: [
          'Hold every position steadily for 30–60 seconds (at least 15 seconds past when brief dizziness fades) so crystals clear each bend completely',
          'Confirm affected side via clinical evaluation first; halt immediately if neck pain, visual dimming, or limb numbness occurs',
          'Patients with severe cervical spine disease, carotid stenosis, or retinal detachment should undergo modified repositioning under specialist supervision',
        ],
        redFlags: ['Stop immediately and seek emergency care if continuous unresolving vertigo, double vision, slurred speech, or severe neck pain develops during repositioning.'],
        principleToAction: [
          {
            principle: 'Microscopic crystals take 15–30 seconds to sink through viscous endolymph—rushing transitions lets them slip backward to the trough.',
            action: 'Pause patiently 30–60 seconds at each step so gravity carries the full cluster over the common crus crest.',
          },
        ],
        commonMyths: [
          {
            myth: '"Feeling brief dizziness during Epley steps means you did it wrong and must sit up immediately."',
            reality: 'Mild, shrinking vertigo in steps ①–③ is the expected physical proof that crystals are sliding forward; staying calm through the 30-second hold is what completes the reset.',
          },
        ],
      },
      epley_cleared: {
        badge: 'Cleared · Reset Complete',
        title: 'Otoliths Returned to Utricle · Vertigo Resolved',
        mechanismBrief: 'Slowly sitting upright in Stage ④ drops the crystals out of the common crus back into the wide utricle (for gradual absorption), restoring a neutral cupula and eliminating positional spinning.',
        symptoms: ['Positional room-spinning resolved; mild non-spinning lightheadedness or "floating" (residual dizziness) may linger briefly for 1–2 days', 'Balanced head turns and steady gait returning'],
        possibleConditions: ['Successful BPPV canalith repositioning'],
        temporaryActions: [
          'Sit calmly on the bed edge for 2–3 minutes before standing to prevent transient unsteadiness, and avoid sudden vigorous head jerks the rest of the day',
          'Gentle everyday walking helps central vestibular recalibration if mild non-spinning floating lingers for a day or two',
          'Follow up for a repeat check if classic brief bed-roll spinning returns in the coming days',
        ],
        redFlags: ['Seek prompt medical review if new continuous vertigo, double vision, sudden hearing drop, or persistent sideways veering develops after repositioning.'],
        principleToAction: [
          {
            principle: 'Newly returned crystals need a brief calm interval in the utricle to settle without vigorous head jolts tossing them back toward the canal opening.',
            action: 'Keep head motion smooth for the day without rigid bedrest—light upright walking speeds vestibular recovery.',
          },
        ],
        commonMyths: [
          {
            myth: '"Mild floating sensation the day after Epley means the treatment failed or left permanent brain damage."',
            reality: 'Up to one-third of successfully cleared BPPV patients feel mild non-spinning residual dizziness for 1–3 days while the brain recalibrates; absent positional spinning, it resolves steadily.',
          },
        ],
      },
    },
    eyeStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Aqueous Inflow & Trabecular Outflow Balanced',
        mechanismBrief: 'The anterior chamber angle remains wide and unobstructed; aqueous humor drains smoothly through the trabecular meshwork, holding IOP within 10–21 mmHg.',
        symptoms: ['Crisp vision free of fogging or rainbow halos around lamps', 'Comfortable eyes without aching, redness, or unilateral headache'],
        possibleConditions: ['Healthy ocular pressure homeostasis (including wide-angle dark safety)'],
        temporaryActions: [
          'Keep soft ambient room lighting on when reading screens at night',
          'Schedule annual IOP and optic-nerve checks after age 40 or with glaucoma family history',
        ],
        redFlags: ['Sudden unilateral eye ache, blurred halos, and headache/nausea require same-night emergency ophthalmology evaluation.'],
        principleToAction: [
          {
            principle: 'Moderate room lighting keeps the pupil mid-small and stretches peripheral iris tissue neatly away from the trabecular drain.',
            action: 'Turn on a gentle bedside lamp instead of scrolling in complete darkness.',
          },
        ],
        commonMyths: [
          {
            myth: '"Only young phone addicts get acute glaucoma; older adults who rarely use phones are safe."',
            reality: 'Age-related lens thickening makes older farsighted adults the highest-risk group for shallow angles closing in dark rooms, movie theaters, or stress.',
          },
        ],
      },
      narrow_angle_watch: {
        badge: 'Caution · Narrow Angle',
        title: 'Anatomically Shallow Angle · Dark-Dilation Risk',
        mechanismBrief: 'Baseline anterior chamber angle is narrow (≤ 20°). Current lighting keeps drainage adequate, yet dark-room dilation or anticholinergic medications can abruptly seal the angle.',
        symptoms: ['Usually silent in daylight; occasional mild brow ache or eye fullness in dim rooms or cinemas', 'Borderline-high IOP (18–23 mmHg)'],
        possibleConditions: ['Primary angle-closure suspect (PACS) / hyperopia / thickening lens'],
        temporaryActions: [
          'Avoid prolonged dark-room screen scrolling or dim reading',
          'Inform clinicians/pharmacists of narrow-angle risk before using decongestants, antihistamines, or dilating drops',
          'Book an ophthalmology gonioscopy / anterior-segment OCT exam to evaluate preventive laser peripheral iridotomy (LPI)',
        ],
        redFlags: ['Evening fogging, rainbow halos around lights, or brow ache signals intermittent angle crowding—seek prompt ophthalmic exam.'],
        principleToAction: [
          {
            principle: 'When baseline angle geometry is already tight, maximal pupil dilation crowds peripheral iris folds right onto the drain.',
            action: 'Keep ambient lighting on at night, avoid unscreened dilating meds, and confirm angle status with an ophthalmologist.',
          },
        ],
        commonMyths: [
          {
            myth: '"Soothe nighttime eye ache with cooling OTC drops and go straight back to sleep in the dark."',
            reality: 'Some OTC drops mildly dilate pupils, and staying in darkness widens dilation further—risking progression into full acute angle closure.',
          },
        ],
      },
      subacute_halo_warning: {
        badge: 'Warning · Angle Crowding',
        title: 'Partial Angle Block · Elevated IOP & Halo Warning',
        mechanismBrief: 'Dark-dilated iris folds have crowded a narrow angle, slashing trabecular outflow and driving IOP to 25–37 mmHg with early corneal edema.',
        symptoms: ['Rainbow-colored halos around light bulbs paired with foggy or hazy vision', 'Dull aching around the eye socket, brow, or temple'],
        possibleConditions: ['Subacute / intermittent angle-closure attack (warning before full crisis)'],
        temporaryActions: [
          'Turn on bright indoor lights immediately and stop dark-room screen use so the light reflex constricts the pupil',
          'Sit calmly, avoid gulping large volumes of water at once, and avoid unknown OTC eye drops',
          'Arrange ophthalmology IOP and angle evaluation within 24 hours even if symptoms temporarily fade',
        ],
        redFlags: ['If halos or eye ache do not ease within 20–30 minutes—or escalate into severe pain, redness, and vomiting—go to the emergency eye clinic immediately.'],
        principleToAction: [
          {
            principle: 'Bright light activates parasympathetic pupillary constriction, pulling bunched iris tissue away from the blocked drain.',
            action: 'Switch lights on immediately and get definitive ophthalmic assessment before a full attack strikes.',
          },
        ],
        commonMyths: [
          {
            myth: '"Rainbow rings around lamps just mean tired eyes—sleep it off in a dark room."',
            reality: 'Rainbow halos are a hallmark of high-IOP corneal edema; sleeping in the dark dilates the pupil further and often triggers full acute glaucoma overnight.',
          },
        ],
      },
      acute_angle_closure: {
        badge: 'Urgent · Ophthalmic Emergency',
        title: 'Complete Angle Closure · Acute Glaucoma Crisis',
        mechanismBrief: 'Dilated iris and pupillary block have sealed the drainage angle shut while aqueous continues secreting, spiking IOP past 40–65 mmHg and crushing optic nerve fibers.',
        symptoms: ['Severe aching eye pain, rock-hard eyeball, abrupt blurred vision, red eye, and rainbow halos around lights', 'Intense unilateral headache, nausea, and repeated vomiting (frequently misread as migraine or food poisoning)'],
        possibleConditions: ['Acute primary angle-closure glaucoma (true sight-threatening emergency)'],
        temporaryActions: [
          'Go IMMEDIATELY to a 24-hour emergency eye department—do NOT wait until morning or mask pain with analgesics',
          'Keep ambient lighting bright on the way (do not cover/patch the eye in darkness) and avoid gulping large amounts of water',
          'Tell ER triage explicitly about eye pain, blurred vision, and halos so nausea/vomiting is not misrouted to GI care',
        ],
        redFlags: ['Extreme IOP can inflict permanent optic-nerve blindness within hours—time is sight; immediate medical IOP lowering is essential.'],
        principleToAction: [
          {
            principle: 'Painkillers and antiemetics lower IOP by 0 mmHg; only emergency ophthalmic miotics, aqueous suppressants, and osmotic therapy reopen drainage before irreversible nerve death.',
            action: 'Head straight to emergency ophthalmology tonight and report both eye pain and nausea.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take a painkiller for midnight headache, nausea, and blurry eye and check it tomorrow morning."',
            reality: 'Vagal reflexes from acute glaucoma mimic migraine or stomach flu; delaying overnight can cost permanent vision in that eye.',
          },
        ],
      },
    },
    liverStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Hepatic Lobule Detox & GSH Shield Balanced',
        mechanismBrief: 'Zone 3 glutathione (GSH) reserves stay abundant with no acetaldehyde accumulation or toxic NAPQI spillover.',
        symptoms: ['Steady energy and digestion with no alcohol flushing, nausea, or right-upper abdominal tenderness'],
        possibleConditions: ['Healthy hepatic metabolic homeostasis'],
        temporaryActions: [
          'Always verify total 24-hour acetaminophen/paracetamol across all OTC cold and pain remedies (stay ≤ 3000–4000 mg/day)',
          'Avoid alcohol while taking acetaminophen and maintain regular meals to support GSH reserves',
        ],
        redFlags: ['After any suspected acetaminophen overdose, go to the ER immediately with pill bottles even if you feel totally fine during the first 24 hours.'],
        principleToAction: [
          {
            principle: 'Most acute drug-induced liver failure stems from accidental multi-symptom cold-med stacking or pairing with alcohol—100% preventable.',
            action: 'Read active ingredients on every fever/cold remedy and never mix alcohol with acetaminophen.',
          },
        ],
        commonMyths: [
          {
            myth: '"Combining an herbal/OTC cold pack with Tylenol is harmless because they are different brands."',
            reality: 'Many combination cold, sinus, and flu remedies hide full doses of acetaminophen inside—stacking brands silently doubles or triples the toxic dose.',
          },
        ],
      },
      aldh2_flush_toxicity: {
        badge: 'Warning · Acetaldehyde Surge',
        title: 'ALDH2 Deficiency Drinking · Toxic Acetaldehyde Flush',
        mechanismBrief: 'Ethanol converts rapidly to carcinogenic acetaldehyde while deficient ALDH2 blocks clearance—causing intense facial flushing, rapid pulse, and cellular DNA stress.',
        symptoms: ['Pronounced facial/neck redness and warmth, pounding heartbeat (tachycardia), throbbing headache, or nausea after modest alcohol'],
        possibleConditions: ['Inherited ALDH2*2 alcohol intolerance ("Asian flush")'],
        temporaryActions: [
          'Stop drinking immediately, hydrate steadily with plain water, and rest seated while heart rate settles',
          'NEVER take acetaminophen/Tylenol for a post-drinking headache (alcohol + acetaminophen sharply amplifies liver toxicity)',
          'Seek medical care if severe vomiting, chest tightness, or breathing trouble develops',
        ],
        redFlags: ['Persistent chest pain, severe dyspnea, or bloody vomiting after alcohol requires urgent care; chronic drinking despite flushing multiplies esophageal cancer risk.'],
        principleToAction: [
          {
            principle: 'Alcohol flushing signals genetic accumulation of Group-1 carcinogen acetaldehyde—drinking repeatedly cannot create the missing enzyme.',
            action: 'Decline alcohol confidently and never treat alcohol headaches with acetaminophen.',
          },
        ],
        commonMyths: [
          {
            myth: '"Turning red when drinking means strong circulation—just keep drinking to build tolerance."',
            reality: 'Flushing proves ALDH2 deficiency and toxic acetaldehyde buildup; forcing "tolerance" only dulls warning symptoms while escalating cancer and liver risks.',
          },
        ],
      },
      gsh_depleting: {
        badge: 'Warning · GSH Running Low',
        title: 'Zone 3 Glutathione Depleting · Approaching Toxicity Cliff',
        mechanismBrief: 'High acetaminophen load paired with alcohol (CYP2E1 induction) or prolonged fasting is rapidly draining Zone 3 GSH—leaving little margin before NAPQI attacks liver cells.',
        symptoms: ['Deceptively quiet early on: often painless, with at most mild nausea, fatigue, or dull upper-abdominal unease'],
        possibleConditions: ['Borderline acetaminophen overdose / alcohol-drug hepatic metabolic strain'],
        temporaryActions: [
          'Add up exact total acetaminophen milligrams taken over the past 24 hours across ALL medications and stop every acetaminophen product and alcohol immediately',
          'If single intake ≥ 4–6 g (or > 4 g/24h with alcohol or fasting), bring all medication boxes straight to the ER for blood-level testing—do not wait for symptoms',
          'Eat gentle carbohydrate/protein nourishment if awake and not vomiting',
        ],
        redFlags: ['Acetaminophen toxicity stays silent during the first 24 hours while liver injury builds—early ER assessment within 8 hours maximizes NAC antidote protection.'],
        principleToAction: [
          {
            principle: 'Before GSH collapses completely, stopping all triggers and receiving timely medical N-acetylcysteine (NAC) when indicated can fully prevent liver failure.',
            action: 'Tally 24h milligrams honestly, stop drug/alcohol exposure, and seek prompt ER evaluation if over the ceiling.',
          },
        ],
        commonMyths: [
          {
            myth: '"I drank after taking multiple cold meds yesterday, but my liver doesn’t hurt today so I’m fine."',
            reality: 'Acetaminophen liver injury rarely hurts on Day 1—transaminases and jaundice surge on Days 2–3 when the optimal antidote window is already closing.',
          },
        ],
      },
      acute_liver_injury: {
        badge: 'Urgent · Acute Liver Injury',
        title: 'GSH Shield Exhausted · High Zone 3 Necrosis Risk',
        mechanismBrief: 'Glutathione has dropped below protective levels, allowing CYP2E1-generated NAPQI to bind Zone 3 mitochondrial proteins and trigger acute centrilobular hepatocyte necrosis.',
        symptoms: ['Early (0–24h): nausea, vomiting, sweating, malaise (easily mistaken for worsening flu)', 'Later (24–72h): right-upper abdominal tenderness, yellow eyes/skin (jaundice), dark tea-colored urine, bruising, or confusion'],
        possibleConditions: ['Acetaminophen-induced acute hepatotoxicity / acute liver failure risk'],
        temporaryActions: [
          'Go to the Emergency Department IMMEDIATELY—bring every medication box/packet and report exact times, doses, and alcohol intake',
          'Hospital clinicians can administer the specific antidote N-acetylcysteine (NAC) to restore hepatic GSH—earliest treatment gives the best survival outcome',
          'Take ZERO additional pain/cold medicines, herbal "detox" remedies, or alcohol',
        ],
        redFlags: ['Suspected overdose or drug+alcohol stacking with vomiting, right-upper pain, jaundice, or drowsiness is a life-threatening emergency requiring immediate ER care.'],
        principleToAction: [
          {
            principle: 'N-acetylcysteine (NAC) directly replenishes glutathione to disarm NAPQI—making rapid ER arrival the single most decisive life-saving action.',
            action: 'Head to the ER immediately with all medication labels; never try home hydration or sweating it out.',
          },
        ],
        commonMyths: [
          {
            myth: '"Drink lots of honey water and sleep off an accidental overdose of fever medication."',
            reality: 'Water cannot replace depleted hepatic glutathione; waiting 24–48 hours risks fatal fulminant liver failure—immediate ER NAC evaluation saves lives.',
          },
        ],
      },
    },
    brainStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Rigid Vault Volume & Intracranial Pressure Steady',
        mechanismBrief: 'No intracranial mass effect; CSF buffer remains full (100%), holding ICP at 7–15 mmHg with strong cerebral perfusion and centered midline.',
        symptoms: ['Clear alertness, coherent speech, no severe headache or projectile vomiting', 'Equal round pupils reacting briskly to light'],
        possibleConditions: ['Healthy intracranial pressure homeostasis'],
        temporaryActions: [
          'Wear properly buckled certified helmets when cycling, scootering, or working at height',
          'Monitor older adults or anyone on blood thinners (warfarin, aspirin, DOACs) closely after even minor head bumps',
        ],
        redFlags: ['Any loss of consciousness, amnesia, repeated vomiting, worsening headache, or drowsiness after a head impact requires urgent head CT evaluation.'],
        principleToAction: [
          {
            principle: 'The temporal bone is thin right over the middle meningeal artery—helmets absorb impact energy before arterial tearing can start.',
            action: 'Protect the head during wheeled sports and follow the 24–48h watch rule after any bump.',
          },
        ],
        commonMyths: [
          {
            myth: '"No scalp bleeding and no knockout means the brain inside cannot possibly be injured."',
            reality: 'Classic epidural hematomas often leave the scalp unbroken while an artery bleeds silently inside the rigid skull.',
          },
        ],
      },
      lucid_interval_trap: {
        badge: 'High Caution · Lucid Interval',
        title: 'CSF Buffering Active · Deceptive "Lucid Interval" Trap',
        mechanismBrief: 'An early 15–45 mL bleed is being masked by CSF shifting out into the spinal canal, holding ICP near 12–18 mmHg—the person appears alert while buffer space quietly empties.',
        symptoms: ['Brief initial stun followed by full alertness ("I feel fine, just want to nap")', 'Subtle early warning signs: steadily building headache, mild nausea, irritability, or unusual sleepiness'],
        possibleConditions: ['Early compensated acute epidural hematoma / post-head-trauma watch window'],
        temporaryActions: [
          'Golden rule: NEVER leave someone alone behind a locked door for 24–48 hours after a head impact—wake and check coherent conversation every 2 hours',
          'Seek prompt emergency head CT if there was ANY brief blackout, memory gap, blood-thinner use, vomiting, or worsening headache',
          'Avoid sedatives, alcohol, or heavy painkillers that mask drowsiness and headache alarms',
        ],
        redFlags: ['Returning drowsiness, inability to wake easily, repeated vomiting, slurred speech, limb weakness, or unequal pupils demands IMMEDIATE 911/EMS emergency response!'],
        principleToAction: [
          {
            principle: 'The lucid interval is the precious window while CSF still buffers pressure—catching a bleed on CT now leads to dramatically better survival than waiting for collapse.',
            action: 'Maintain 24–48h supervised observation and go for an urgent head CT at the slightest worsening sign.',
          },
        ],
        commonMyths: [
          {
            myth: '"They’re awake and talking right after hitting their head—let them sleep undisturbed all night."',
            reality: 'The classic epidural tragedy is "hit head → talked normally → never woke up." Supervised checks and timely CT catch the bleed before the exponential ICP cliff.',
          },
        ],
      },
      icp_rising: {
        badge: 'Warning · ICP Climbing Cliff',
        title: 'CSF Buffer Exhausted · Rising ICP & Midline Shift',
        mechanismBrief: 'Beyond ~48 mL, CSF compensation fails and ICP climbs steeply (> 21 mmHg), dropping cerebral perfusion pressure and pushing the brain midline laterally.',
        symptoms: ['Severe escalating bursting headache and repeated projectile vomiting', 'Marked drowsiness, confusion, blurred vision, or progressive weakness on one side of the body'],
        possibleConditions: ['Decompensating acute epidural/subdural hematoma / acute intracranial hypertension'],
        temporaryActions: [
          'Call emergency medical services immediately for rapid transport to a neurosurgery-capable trauma center',
          'Keep airway clear (if vomiting, log-roll carefully without twisting the neck if C-spine trauma is possible); if neck is safe, gently elevate head ~30°',
          'Give NOTHING by mouth (no water, food, or pain pills) and track alertness and pupil symmetry continuously',
        ],
        redFlags: ['Projectile vomiting + worsening drowsiness + severe headache means ICP has entered the exponential cliff—brainstem herniation can occur within minutes!'],
        principleToAction: [
          {
            principle: 'On the steep compliance cliff, every few extra milliliters of blood spike ICP catastrophically—only emergency hospital osmotherapy and neurosurgical evacuation can decompress the skull.',
            action: 'Call EMS immediately, protect the airway, keep NPO (nothing by mouth), and monitor consciousness.',
          },
        ],
        commonMyths: [
          {
            myth: '"Post-impact vomiting is just an upset stomach—give warm sugar water and headache pills."',
            reality: 'Projectile vomiting after head trauma is triggered by brainstem pressure, not stomach upset—oral liquids risk aspiration and delay emergency surgery.',
          },
        ],
      },
      brain_herniation_alert: {
        badge: 'Urgent · Brain Herniation',
        title: 'Critical Midline Shift & Brainstem Compression Crisis',
        mechanismBrief: 'Extreme ICP (35–70 mmHg) collapses cerebral perfusion and forces brain tissue downward against the oculomotor nerve and brainstem vital centers.',
        symptoms: ['Deep stupor or coma, one pupil noticeably dilated and unreactive to light (unequal pupils)', 'Surging BP with slow pulse and irregular breathing (Cushing triad), or rigid posturing/seizures'],
        possibleConditions: ['Uncal / tonsillar brain herniation (highest-priority neurosurgical emergency)'],
        temporaryActions: [
          'Call emergency services IMMEDIATELY and report "head trauma with coma / unequal pupils—suspected brain herniation" for urgent neurosurgical routing',
          'Keep the airway open and clear of vomit while stabilizing head/neck in neutral alignment; NEVER shake the person or pour liquids into their mouth',
          'Monitor breathing and pulse continuously; start CPR immediately if cardiac or respiratory arrest occurs',
        ],
        redFlags: ['Coma + blown unilateral pupil + irregular breathing is an immediate life-or-death countdown requiring rapid EMS airway protection and emergency neurosurgical decompression.'],
        principleToAction: [
          {
            principle: 'Mechanical compression of the brainstem can only be reversed by urgent medical ICP reduction and surgical clot evacuation—shaking or oral fluids only worsen bleeding and aspiration.',
            action: 'Call EMS instantly, keep airway clear and neck neutral, and prepare for immediate trauma handoff.',
          },
        ],
        commonMyths: [
          {
            myth: '"Shake an unconscious head-injury victim hard and pour sweet water to wake them up."',
            reality: 'Shaking worsens intracranial bleeding and cervical injury, while pouring fluids into an unconscious airway causes fatal aspiration—protect the airway and summon EMS immediately.',
          },
        ],
      },
    },
    immuneStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Resting Mast Cells · Patent Glottic Airway & Stable BP',
        mechanismBrief: 'No allergen cross-links mast-cell IgE; submucosal capillaries remain tight with zero plasma leak, vocal cords stay sleek with 100% glottic patency, and MAP holds near 92 mmHg.',
        symptoms: ['Clear voice and effortless breathing without tightness or stridor', 'Normal skin tone, stable pulse and blood pressure'],
        possibleConditions: ['Healthy resting immune homeostasis'],
        temporaryActions: [
          'If you have known severe food, drug, or venom allergies, inspect ingredient labels strictly and alert restaurants',
          'Carry two unexpired epinephrine auto-injectors and make sure companions know how to inject the outer mid-thigh',
        ],
        redFlags: ['Any hoarseness, throat tightness, stridor, breathing difficulty, dizziness, or repetitive vomiting after a potential trigger demands immediate anaphylaxis emergency action.'],
        principleToAction: [
          {
            principle: 'Severe anaphylaxis escalates by the minute—laryngeal closure can occur within 10–15 minutes before an ambulance arrives.',
            action: 'Make recognizing hoarseness/stridor red flags, carrying IM epinephrine, and calling EMS immediately an automatic reflex.',
          },
        ],
        commonMyths: [
          {
            myth: '"Last time peanuts only gave me mild hives, so my allergy will always stay mild."',
            reality: 'Future allergic reactions are unpredictable—a prior mild skin flare can escalate into fatal laryngeal edema and shock on the very next exposure.',
          },
        ],
      },
      mild_allergy: {
        badge: 'Caution · Localized Mild Allergy',
        title: 'Mild Mast Cell Release · Skin Hives & Close Watch Window',
        mechanismBrief: 'Limited histamine release increases local skin permeability while glottic patency (>65%) and MAP (>75 mmHg) remain preserved—yet rapid progression over the next 15–30 minutes must be watched closely.',
        symptoms: ['Localized itchy hives (urticaria), mild flushing, or sneezing', 'Voice stays clear with no throat tightness, wheezing, or lightheadedness'],
        possibleConditions: ['Early localized Type I allergic reaction / acute mild urticaria'],
        temporaryActions: [
          'Stop and remove the suspected trigger immediately (never “test one more bite”)',
          'Stay with someone for at least 1–2 hours actively checking voice clarity, swallowing comfort, breathing, and alertness',
          'Oral antihistamines may relieve itching under clinical guidance, but remember they do not prevent airway swelling or shock',
        ],
        redFlags: ['If hoarseness, throat tightness, noisy breathing, wheezing, severe abdominal cramps/vomiting, or dizziness appear at any moment, treat immediately as anaphylaxis!'],
        principleToAction: [
          {
            principle: 'Mast-cell mediator cascades can amplify rapidly from skin hives into airway and circulatory collapse within minutes.',
            action: 'Never take an allergy pill and go sleep alone behind a locked door—stay observed until fully stable.',
          },
        ],
        commonMyths: [
          {
            myth: '"Taking an antihistamine pill for hives completely stops any serious allergic reaction."',
            reality: 'Oral antihistamines act too slowly and only treat mild skin symptoms—they cannot stop laryngeal angioedema or distributive shock.',
          },
        ],
      },
      anaphylaxis_airway_shock: {
        badge: 'Urgent · Laryngeal Edema & Shock',
        title: 'Histamine Storm Driving Distributive Shock & Airway Closure',
        mechanismBrief: 'Massive mast-cell degranulation dilates systemic arterioles and floods loose laryngeal submucosa with leaked plasma—crashing MAP into shock while 1/r⁴ glottic narrowing threatens rapid suffocation.',
        symptoms: ['Sudden hoarseness, tight/closing throat sensation, high-pitched inspiratory stridor, barking cough, or gasping', 'Pale clammy skin, dizziness/blacking out, racing weak pulse, widespread hives, swollen lips/eyelids, or severe vomiting'],
        possibleConditions: ['Anaphylaxis / Acute Laryngeal Angioedema / Anaphylactic Shock (life-threatening emergency)'],
        temporaryActions: [
          'FIRST SECOND: Call EMS immediately and inject intramuscular epinephrine (0.3–0.5 mg adult) into the OUTER MID-THIGH right away (works straight through light clothing)!',
          'Position safely: lay flat with legs elevated to support venous return if dizzy/hypotensive (or semi-upright if severe dyspnea demands it)—NEVER force the person to stand or walk!',
          'Remove the trigger if safe (flick away bee stinger, stop infusion), keep the airway clear, repeat IM epinephrine in 5–15 min per EMS guidance if unresolved, and start CPR immediately if arrest occurs',
        ],
        redFlags: ['LIFE-THREATENING EMERGENCY: Hoarseness, throat tightness, stridor, or faintness during an allergy can turn fatal within minutes—inject outer-thigh IM epinephrine NOW and call EMS without delay!'],
        principleToAction: [
          {
            principle: 'Only epinephrine hits both α₁ (vasoconstricting vessels to restore MAP and decongest the larynx) and β₂ (relaxing bronchi and halting further mast-cell degranulation).',
            action: 'Never wait 10 minutes or rely on antihistamine pills/warm water—give IM epinephrine immediately and summon EMS.',
          },
          {
            principle: 'Standing upright during severe vasodilation empties venous return to the heart and can precipitate sudden “empty ventricle” cardiac arrest.',
            action: 'Keep the patient lying flat on site until paramedics take over—never walk them to a car.',
          },
        ],
        commonMyths: [
          {
            myth: '"My throat feels tight from allergies—let me take two antihistamines and sip warm water first to see if it settles."',
            reality: 'Dangerous delay! Oral antihistamines take 30–60 min and cannot decongest a swollen larynx, while drinking water with a swollen glottis risks choking and laryngospasm—inject IM epinephrine and call EMS immediately.',
          },
        ],
      },
      epinephrine_rescue: {
        badge: 'Reversing · Epinephrine Active',
        title: 'IM Epinephrine Reversing Shock & Edema · Guard Against Biphasic Rebound',
        mechanismBrief: 'Outer-thigh 0.3 mg IM epinephrine restores vascular tone (α₁), shrinks laryngeal edema, and opens bronchi (β₂)—but clears rapidly from blood while delayed inflammatory waves can still rebound.',
        symptoms: ['Throat tightness, stridor, and dizziness noticeably easing as voice and perfusion recover', 'Brief tremor, palpitations, or faster pulse (expected harmless pharmacologic effect of epinephrine)'],
        possibleConditions: ['Post-epinephrine anaphylaxis stabilization / Biphasic anaphylaxis observation window'],
        temporaryActions: [
          'Do NOT go home just because symptoms improved! Proceed immediately to the Emergency Department for 4–6+ hours of observation',
          'Remain lying flat or semi-reclined—do not jump upright suddenly to walk around',
          'Record the trigger, onset time, and exact epinephrine injection time/dose (hand used injectors to EMS) to guide hospital monitoring for biphasic relapse',
        ],
        redFlags: ['Any returning hoarseness, throat tightness, wheezing, hives, or lightheadedness during transport/observation signals relapse—alert clinicians immediately for repeat epinephrine!'],
        principleToAction: [
          {
            principle: 'Injected epinephrine has a short half-life of only minutes, whereas late-phase leukotrienes and cytokines can ignite a second wave of shock or airway swelling 1–12 hours later.',
            action: 'Mandatory ER observation after every epinephrine injection catches biphasic rebound before it becomes lethal.',
          },
        ],
        commonMyths: [
          {
            myth: '"The epinephrine pen worked in 5 minutes and I feel totally normal—no need to waste time at the ER."',
            reality: 'Up to 10–20% of anaphylaxis cases rebound in a potentially fatal biphasic wave once epinephrine wears off, and standing early risks collapse—always complete ER observation.',
          },
        ],
      },
    },
    airwayStates: {
      normal_breathing: {
        badge: 'Balanced · Clear Airway',
        title: 'Epiglottis Upright & Tracheal Airflow Clear',
        mechanismBrief: 'At rest the elastic epiglottis stands open above the anterior C-ringed trachea, permitting effortless laminar airflow to the lungs.',
        symptoms: ['Quiet, effortless breathing and clear voice', 'Smooth coordination between breathing and swallowing'],
        possibleConditions: ['Healthy resting ventilation'],
        temporaryActions: [
          'Chew chewy or dense foods (rice cake, steak, nuts) thoroughly and swallow before laughing or talking',
          'Quarter round, slippery foods like grapes or cherry tomatoes for toddlers and older adults with slower swallow reflexes',
        ],
        redFlags: ['Sudden inability to speak, silent throat-clutching, or bluish lips during eating requires instant recognition as complete choking.'],
        principleToAction: [
          {
            principle: 'The trachea sits directly anterior to the esophagus at the pharyngeal crossroads—timing errors during laughter or rushing cause aspiration.',
            action: 'Finish swallowing before speaking or laughing to keep the epiglottic reflex synchronized.',
          },
        ],
        commonMyths: [
          {
            myth: '"Choking asphyxia only happens to small children."',
            reality: 'The adult glottis remains narrow—large pieces of meat, sticky foods, and talking or alcohol during meals cause many fatal adult choking events.',
          },
        ],
      },
      safe_swallowing: {
        badge: 'Balanced · Swallow Shield',
        title: 'Swallow Reflex Active · Epiglottis Seals the Windpipe',
        mechanismBrief: 'Laryngeal elevation and posterior folding of the epiglottis seal the airway lid tight while adducted vocal cords protect the trachea, routing food smoothly into the esophagus.',
        symptoms: ['Brief natural 0.5–1 s breath pause during swallowing', 'Smooth food passage with zero coughing'],
        possibleConditions: ['Normal protective swallowing reflex'],
        temporaryActions: [
          'Keeping the chin slightly tucked while swallowing narrows laryngeal exposure and helps the epiglottis seal completely',
          'Avoid gulping liquids with the head tilted far back or eating while lying flat',
        ],
        redFlags: ['Frequent coughing on thin liquids or a wet, gurgly voice after swallowing warrants medical evaluation for dysphagia / silent aspiration.'],
        principleToAction: [
          {
            principle: 'A gentle chin-tuck posture brings the epiglottis closer to the laryngeal inlet and widens the esophageal opening.',
            action: 'When swallowing pills or soup, tuck your chin slightly instead of throwing your head back.',
          },
        ],
        commonMyths: [
          {
            myth: '"Tilt your head all the way back to wash down a stuck pill."',
            reality: 'Neck extension opens the airway angle and makes epiglottic closure harder—a slight chin-tuck is anatomically far safer.',
          },
        ],
      },
      partial_coughable: {
        badge: 'Caution · Partial (Loud Cough)',
        title: 'Partial Obstruction With Strong Cough · Do Not Slap or Give Water',
        mechanismBrief: 'Air still passes around the bolus, letting the person inhale and fire 65–95 cmH₂O spontaneous cough jets—far stronger and safer than external slaps.',
        symptoms: ['Loud, forceful coughing with flushed face and audible air intake between coughs', 'Alert and able to make vocal sounds despite throat distress'],
        possibleConditions: ['Partial foreign-body airway obstruction (effective cough)'],
        temporaryActions: [
          'Golden rule: NO water, NO bread/rice, NO upright back slaps, and NO blind finger sweeps!',
          'Stay directly beside the person, lean them slightly forward, and calmly encourage continued strong coughing until cleared',
          'Watch closely every second—be ready to launch Heimlich thrusts immediately if coughing turns silent',
        ],
        redFlags: ['If coughing becomes weak or silent, breathing turns high-pitched/stridorous, or lips turn blue, complete obstruction has begun—start Heimlich thrusts and call EMS immediately!'],
        principleToAction: [
          {
            principle: 'Spontaneous forceful coughing builds huge upward subglottic pressure without downward displacement, whereas upright back slaps can jar the object deeper.',
            action: 'Resist the urge to slap or hand over water—close supervision and encouraging forceful coughing is the gold-standard response.',
          },
        ],
        commonMyths: [
          {
            myth: '"They are coughing so hard—quickly slap their upright back and give them warm water!"',
            reality: 'A loud cough is your best ally proving airflow remains; giving water or slapping an upright back risks converting a self-clearing cough into fatal complete blockage.',
          },
        ],
      },
      worsened_by_water: {
        badge: 'Warning · Wedged Deeper',
        title: 'Water / Upright Slapping Wedged Bolus Deeper · Threshold Spiked',
        mechanismBrief: 'Downward fluid push and gravity drove the bolus tighter into the narrow glottis, sealing remaining air channels and raising the pressure required to dislodge it.',
        symptoms: ['Previously loud cough turns muffled or strained; wheezing or high-pitched stridor may appear', 'Rising panic, throat clutching, and shrinking air intake'],
        possibleConditions: ['Iatrogenic worsening of glottic foreign-body impaction'],
        temporaryActions: [
          'STOP giving water, food, upright slaps, or blind finger sweeps immediately!',
          'Re-check voice and cough instantly: if still coughing loudly, lean forward and encourage coughing; if silent or unable to breathe, begin Heimlich thrusts immediately and call EMS!',
        ],
        redFlags: ['Loss of voice, absent airflow, cyanosis, or fading alertness is an immediate life threat—begin Heimlich thrusts at once (or CPR if unconscious) and summon EMS!'],
        principleToAction: [
          {
            principle: 'Because the airway sits in front of the esophagus, swallowed water adds downward pressure directly onto a glottic bolus and plugs residual gaps.',
            action: 'Never wash choking food down with liquids; if silent obstruction occurs, reverse direction with upward subdiaphragmatic Heimlich thrusts.',
          },
        ],
        commonMyths: [
          {
            myth: '"Drinking a big gulp of water or swallowing rice will flush a choking bite down."',
            reality: 'Water only helps esophageal sticking—if the bite is in the laryngeal airway, water worsens suffocation and risks aspiration.',
          },
        ],
      },
      complete_choking_alert: {
        badge: 'Urgent · Silent Choking (4-Min Window)',
        title: 'Complete Airway Seal · Silent Throat-Clutching Emergency',
        mechanismBrief: 'Zero air passes the sealed glottis so coughing fails completely; brain hypoxia escalates within ~4 minutes—immediate upward diaphragmatic compression is required.',
        symptoms: ['Universal choking sign: both hands clutching the throat in silent panic', 'Unable to speak, cough audibly, or move air; rapid cyanosis of lips and face'],
        possibleConditions: ['Complete foreign-body airway obstruction (top-priority field emergency)'],
        temporaryActions: [
          'Direct someone to call EMS immediately while stepping behind the conscious victim with one foot braced between theirs',
          'Place the thumb-side of a fist two fingers above the navel (below the breastbone), wrap your other hand around it, and deliver crisp inward-and-upward thrusts',
          'Special cases: infants <1 yr = NEVER abdominal thrusts (use 5 head-down back blows + 5 chest thrusts); late pregnancy/severe obesity = chest thrusts',
        ],
        redFlags: ['If the victim collapses unconscious, gently lower them onto a firm floor and start standard CPR immediately (30 compressions, check mouth visually before breaths—remove ONLY clearly visible objects, never sweep blindly) until EMS takes over!'],
        principleToAction: [
          {
            principle: 'Even without inhaling, the lungs trap ~2.3 L of residual air (FRC); sharp inward-upward epigastric thrusts lift the diaphragm to fire a 50–100 cmH₂O Boyle’s Law air-cannon.',
            action: 'See silent throat-clutching → deliver immediate inward-upward Heimlich thrusts without wasting a second on water or back slaps.',
          },
        ],
        commonMyths: [
          {
            myth: '"If a choking person faints, prop them upright to keep doing abdominal thrusts."',
            reality: 'Once unresponsive, lay them flat and start CPR immediately—chest compressions both generate expulsive thoracic pressure and keep oxygenated blood reaching the brain.',
          },
        ],
      },
      heimlich_expelling: {
        badge: 'Rescue Active · Air-Cannon Expulsion',
        title: 'Diaphragm Lift Spikes Subglottic Jet Past Expulsion Threshold',
        mechanismBrief: 'Upward abdominal thrust elevates the diaphragm dome, compressing residual lung volume (P₁V₁ = P₂V₂) so subglottic pressure surges past impaction resistance and pops the bolus out.',
        symptoms: ['Lodged foreign body shoots out with a burst of trapped air', 'Victim gasps, resumes coughing and speaking, and normal color returns'],
        possibleConditions: ['Successful Heimlich foreign-body expulsion'],
        temporaryActions: [
          'Help the person sit and rest once breathing resumes, clearing any visible food fragments from the mouth',
          'Have anyone who received abdominal thrusts medically evaluated afterward to rule out occult abdominal bruising or rib/xiphoid injury',
          'Seek urgent evaluation if hoarseness, stridor, chest pain, or shortness of breath persists (possible retained fragment or airway swelling)',
        ],
        redFlags: ['Persistent abdominal pain, dizziness, cold sweats, or recurring breathing difficulty after rescue requires urgent hospital assessment.'],
        principleToAction: [
          {
            principle: 'Targeting two fingers above the navel with an inward-upward vector maximizes diaphragmatic piston compression while minimizing xiphoid/rib trauma.',
            action: 'Even after successful expulsion, arrange a prompt medical check for subtle internal bruising or retained debris.',
          },
        ],
        commonMyths: [
          {
            myth: '"Once the food pops out and they can breathe, there is no need for a checkup."',
            reality: 'Forceful abdominal thrusts can occasionally bruise abdominal organs or leave small fragments deeper in the bronchi—guidelines advise post-rescue medical evaluation.',
          },
        ],
      },
    },
    veinStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Active Calf Pump & Competent One-Way Venous Valves',
        mechanismBrief: 'Rhythmic walking or hourly ankle pumps squeeze deep veins cleanly while bicuspid valves block reflux, keeping ankle venous pressure unloaded (~25–38 mmHg) and sinuses flushed.',
        symptoms: ['Both calves symmetrical, soft, and comfortable without throbbing tightness', 'No unilateral ankle pitting edema, redness, or localized warmth'],
        possibleConditions: ['Healthy lower-limb venous return'],
        temporaryActions: [
          'Stand and walk 2–3 minutes every hour; when seated on flights or at a desk, perform 20–30 full-range ankle pumps every hour (flex up 3 s → point down 3 s)',
          'Sip water regularly to prevent hemoconcentration in dry cabins and keep legs uncrossed so popliteal veins stay open',
        ],
        redFlags: ['If one calf ever swells suddenly with deep ache after travel, sitting, or surgery, skip massage/heat and get a leg venous ultrasound promptly.'],
        principleToAction: [
          {
            principle: 'Periodic soleus contraction + one-way valves cuts lower-leg venous pressure by ~70% and flushes clotting factors out of hypoxic valve sinuses.',
            action: 'Make "20–30 full ankle pumps/hr + hydration + uncrossed legs" your automatic travel and desk protocol.',
          },
        ],
        commonMyths: [
          {
            myth: '"Only older adults get deep vein clots—young healthy people cannot get DVT on a flight or gaming marathon."',
            reality: 'Six to eight hours of motionless sitting plus dehydration can trigger valve-sinus clots at any age ("economy-class / e-thrombosis" occurs in healthy young adults too).',
          },
        ],
      },
      venous_stasis: {
        badge: 'Caution · Venous Stasis',
        title: 'Calf Muscle Pump Stalled · Valve-Sinus Stasis Building',
        mechanismBrief: 'Prolonged sitting without ankle pumping leaves ~70–90 mmHg hydrostatic load on venous valves; sluggish flow turns sinus pockets into low-oxygen eddies.',
        symptoms: ['Heavy, tight, mildly aching calves with deeper sock marks around ankles', 'No pronounced one-sided swelling or sharp deep tenderness yet'],
        possibleConditions: ['Prolonged sitting venous stasis / early economy-class risk window'],
        temporaryActions: [
          'Break immobility right away: assuming there is NO sudden one-sided swelling or deep pain, perform 30 slow full-range ankle pumps and walk gently for 3–5 minutes',
          'Drink 200–300 mL of water immediately, uncross your legs, and loosen tight knee-creasing pants or footrest compression',
          'High-risk travelers (pregnancy, estrogen use, obesity, prior clot) should discuss medical graduated compression stockings before long flights',
        ],
        redFlags: ['If one calf already looks noticeably larger, tight, warm, or painful on deep pressure, stop exercising/massaging and get checked for DVT!'],
        principleToAction: [
          {
            principle: 'Before fibrin cross-links into an occlusive clot, rhythmic ankle pumping boosts deep venous flow 3–5× and clears valve-sinus stagnation.',
            action: 'Take one minute every hour to complete 25 full ankle pumps and hydrate.',
          },
        ],
        commonMyths: [
          {
            myth: '"Avoid drinking water on long flights so you never have to leave your seat."',
            reality: 'Dry cabin air plus skipping water thickens blood while immobility halts the calf pump—frequent water sips and restroom walks protect your veins twice over.',
          },
        ],
      },
      acute_dvt: {
        badge: 'Warning · Acute DVT Clot',
        title: 'Occlusive Deep Venous Thrombus · Unilateral Calf Swelling',
        mechanismBrief: 'A fibrin-RBC clot has propagated from the valve sinus across the deep venous lumen, raising capillary pressure and driving unilateral calf edema with a fragile proximal tail.',
        symptoms: ['One calf noticeably swollen (often ≥3 cm larger than the other), tense, aching, and slightly warm', 'Deep cramp-like calf pain that worsens when standing or flexing the foot'],
        possibleConditions: ['Acute lower-limb deep vein thrombosis (DVT)'],
        temporaryActions: [
          'ABSOLUTE CONTRAINDICATIONS: NEVER apply heat/hot foot soaks, NEVER massage or knead the calf, and do NOT run or vigorously shake the leg!',
          'Minimize leg movement, rest with the leg comfortably supported or gently elevated ~15–20 cm without compressing the calf belly',
          'Go promptly to an emergency department or vascular clinic for a noninvasive venous compression ultrasound and D-dimer evaluation',
        ],
        redFlags: ['Sudden shortness of breath, sharp pleuritic chest pain, rapid pulse, coughing blood, or lightheadedness/fainting signals pulmonary embolism—lie still and call EMS immediately!'],
        principleToAction: [
          {
            principle: 'Fresh venous clots adhere loosely inside valve pockets; heat vasodilation or massage shear can tear the clot free straight into the pulmonary arteries.',
            action: 'Zero massage, zero heat, keep the leg still, and obtain urgent venous Doppler imaging.',
          },
        ],
        commonMyths: [
          {
            myth: '"A swollen, aching calf after a long flight is just a muscle cramp—soak in hot water and massage it hard."',
            reality: 'This is one of the deadliest household mistakes: massaging an undiagnosed DVT can shear the clot directly into the lungs, causing fatal pulmonary embolism.',
          },
        ],
      },
      pe_embolism_alert: {
        badge: 'Urgent · Clot Detachment / PE Crisis',
        title: 'Massage/Heat Sheared Clot Loose · Acute Pulmonary Embolism Alert',
        mechanismBrief: 'Heat vasodilation and mechanical shear have detached a mobile thromboembolus racing through the IVC and right heart straight toward the main pulmonary arteries!',
        symptoms: ['Sudden unexplained shortness of breath, rapid shallow breathing, or sharp stabbing chest pain worse on deep breath', 'Racing heartbeat, cold sweats, blood-streaked cough, sudden dizziness/syncope, or collapse'],
        possibleConditions: ['Acute Pulmonary Embolism (PE) — top-priority cardiopulmonary emergency'],
        temporaryActions: [
          'STOP all massage, heat, and walking immediately! Have the person rest completely still (semi-upright eases breathing)—NEVER walk or drive yourself to the hospital!',
          'Call emergency services (911/120) immediately and report "suspected DVT with sudden shortness of breath / chest pain (suspected pulmonary embolism)"',
          'Loosen tight collars, keep the person calm to lower oxygen demand, and await ambulance oxygen and urgent ER transport',
        ],
        redFlags: ['Unilateral calf swelling + sudden dyspnea, chest pain, hemoptysis, or fainting is a life-or-death pulmonary embolism emergency requiring immediate EMS and CT pulmonary angiography.'],
        principleToAction: [
          {
            principle: 'An embolus lodging in the main pulmonary arteries acutely overloads the right ventricle and blocks oxygenation—exertion or further leg manipulation risks lethal arrest.',
            action: 'Stop touching the leg, rest completely still, and summon EMS immediately.',
          },
        ],
        commonMyths: [
          {
            myth: '"Feeling suddenly short of breath after massaging a swollen calf is just low blood sugar—walk outside for fresh air."',
            reality: 'Sudden breathlessness or chest pain after calf swelling/massage is classic acute PE; walking stairs or exerting yourself can trigger catastrophic arrest—stay still and call EMS.',
          },
        ],
      },
    },
    spineStates: {
      normal: {
        badge: 'Balanced · Neutral Lordosis',
        title: 'Neutral Spine · Uniform Annular Load & Active Sponge Flow',
        mechanismBrief: 'L4–L5 preserves natural lordosis so concentric annular rings share load evenly and the nucleus stays centered while periodic movement pumps fluid and glucose across cartilaginous endplates.',
        symptoms: ['Comfortable lumbar mobility without radiating glute or leg numbness', 'Easy transitions from sitting to standing without stiffness'],
        possibleConditions: ['Healthy lumbar biomechanics'],
        temporaryActions: [
          'Stand and walk 2 minutes every 40–50 minutes of desk work to cycle sponge nutrition',
          'Use gentle lumbar support while seated so you do not drift into kyphotic slouching',
          'Maintain walking, swimming, or neutral core-stability exercises (bird-dog, planks)',
        ],
        redFlags: ['Seek orthopedic/spine evaluation if radiating leg pain, numbness, or progressive foot weakness develops.'],
        principleToAction: [
          {
            principle: 'Avascular adult discs depend on alternating load and unload cycles to pump water and nutrients across the endplates.',
            action: 'Brief walking breaks every 45 minutes nourish discs better than sitting rigidly for hours.',
          },
        ],
        commonMyths: [
          {
            myth: '"Moving less preserves your discs by preventing wear and tear."',
            reality: 'Gentle cyclic motion is the disc’s nutrient pump—prolonged immobility and slouching dehydrate and weaken the annulus faster.',
          },
        ],
      },
      hip_hinge_protected: {
        badge: 'Protected · Hip-Hinge Lift',
        title: 'Heavy Load with Hip-Hinge Squat · Disc Pressure Halved, Nerve Clear',
        mechanismBrief: 'Even with a 10–25 kg load, hugging the weight close while hinging hips/knees and bracing a neutral spine eliminates anterior wedging and halves L4–L5 intradiscal pressure.',
        symptoms: ['Effort felt cleanly in glutes and quadriceps with a stable, pain-free lumbar spine', 'Zero radiating leg paresthesia or sharp posterior disc twinge'],
        possibleConditions: ['Ergonomic hip-hinge lifting biomechanics'],
        temporaryActions: [
          'Keep the load hugged close to your torso and drive straight up through your legs',
          'Pivot your feet to turn instead of twisting your lumbar spine under load',
          'Take a brief standing gentle extension pause after heavy lifts',
        ],
        redFlags: ['Even with sound form, avoid solo lifts beyond your strength limit—split heavy loads or ask for help.'],
        principleToAction: [
          {
            principle: 'Torque equals weight times horizontal lever arm; hugging a 20 kg box close cuts the lumbar lever arm more than in half.',
            action: 'Step right next to the box, hinge hips & knees, and lift vertically with your legs.',
          },
        ],
        commonMyths: [
          {
            myth: '"Squatting down hurts your knees—just bend at the waist to grab heavy boxes faster."',
            reality: 'Hips and quads are built for heavy lifting, whereas lumbar posterior annular fibers shear easily under flexed loads.',
          },
        ],
      },
      slouch_sponge_starved: {
        badge: 'Caution · Slouched & Starved',
        title: 'Slouched Lumbar Reversal · Sponge Nutrition Stalled',
        mechanismBrief: 'Sustained 20°–35° lumbar slouching without unloading holds disc pressure near 1.0–1.3 MPa, wringing the sponge dry and gently biasing the nucleus posteriorly.',
        symptoms: ['Stiff, achy lower back when first standing up from a sofa or desk', 'Dull lumbar fatigue or mild gluteal tightness'],
        possibleConditions: ['Early disc dehydration & static postural strain'],
        temporaryActions: [
          'Stand up and walk gently for 3–5 minutes to restore endplate sponge rehydration',
          'Place a small pillow behind your lower back while seated to restore neutral lordosis',
          'Perform 5–8 gentle pain-free standing back extensions',
        ],
        redFlags: ['If dull back stiffness progresses into shooting leg pain or foot numbness, get evaluated promptly.'],
        principleToAction: [
          {
            principle: 'Slouching relaxes back muscles only by dumping body weight onto stretched ligaments and anteriorly wedged discs.',
            action: 'Sit all the way back with lumbar support rather than half-reclining with an unsupported lower back.',
          },
        ],
        commonMyths: [
          {
            myth: '"Slouching deep into a soft couch gives your lower back the best rest."',
            reality: 'Unsupported sofa slouching nearly doubles standing disc pressure while continuously pushing the nucleus backward.',
          },
        ],
      },
      annular_bulge_warning: {
        badge: 'Warning · Posterolateral Bulge',
        title: 'Overloaded Posterior Annulus · Approaching Nerve Root Clearance',
        mechanismBrief: 'Marked flexion wedging plus load pushes disc pressure to 1.4–1.9 MPa, bulging the nucleus 2.8–4.4 mm posterolaterally toward the neural foramen.',
        symptoms: ['Deep lumbar ache worsened by bending forward, tying shoes, or coughing', 'Intermittent tightness or tingling into one buttock or posterior thigh'],
        possibleConditions: ['L4–L5 / L5–S1 annular bulge or early disc protrusion'],
        temporaryActions: [
          'Stop loaded forward bending, sit-ups, and aggressive toe-touch stretching immediately',
          'Rest briefly supine with knees elevated on pillows (or side-lying with a pillow between knees)',
          'Avoid forceful back cracking or aggressive manipulation; seek spine/rehab assessment',
        ],
        redFlags: ['Progressive pain shooting below the knee, numbness, or gait weakness warrants lumbar MRI evaluation.'],
        principleToAction: [
          {
            principle: 'Deep forward flexion stretches and thins the posterior annulus while driving the nucleus directly into the tear.',
            action: 'Use a hip hinge or single-knee drop for floor tasks and keep your spine neutral when coughing.',
          },
        ],
        commonMyths: [
          {
            myth: '"Stretch out a stiff, painful back with deep toe-touches and sit-ups."',
            reality: 'Loaded flexion stretches push the bulging nucleus further toward the nerve root; prioritize neutral spine support instead.',
          },
        ],
      },
      nerve_root_impingement: {
        badge: 'Urgent · Nerve Root Impingement',
        title: 'Posterolateral Disc Herniation · Acute Sciatic Nerve Root Compression',
        mechanismBrief: 'Straight-leg bending under heavy load drives L4–L5 pressure past 2.0–2.5 MPa, extruding nucleus >4.5 mm directly onto the exiting lumbar nerve root and DRG.',
        symptoms: ['Sharp, electric shooting pain or numbness radiating from glute down outer thigh into calf or foot (classic sciatica)', 'Severe pain on straight-leg raise or coughing; potential tingling or ankle dorsiflexion weakness'],
        possibleConditions: ['Acute lumbar disc herniation with radiculopathy', 'Rule out central cauda equina compression'],
        temporaryActions: [
          'Stop lifting and bending immediately; rest in a pain-relieving neutral posture (knees supported)',
          'NEVER undergo forceful high-velocity back cracking, stepping on the back, or aggressive twisting manipulation',
          'Arrange prompt orthopedic/spine assessment and MRI; go to the ER immediately for any cauda equina red flag below',
        ],
        redFlags: [
          'EMERGENCY CAUDA EQUINA RED FLAGS: Saddle/groin numbness, new inability to urinate or bowel/bladder incontinence, progressive bilateral leg weakness, or foot drop—go to the Emergency Room immediately for urgent decompression!',
        ],
        principleToAction: [
          {
            principle: 'An extruded disc fragment sitting against a compressed nerve root cannot be pushed back in manually—forceful twisting risks catastrophic central cauda equina injury.',
            action: 'Refuse aggressive back manipulation during sciatica and obtain proper spine evaluation/MRI first.',
          },
        ],
        commonMyths: [
          {
            myth: '"A strong chiropractor or masseur can crack a herniated disc straight back into place."',
            reality: 'Extruded nucleus tissue outside a torn annulus cannot be manually popped back in; violent manipulation can turn radiculopathy into emergency cauda equina paralysis.',
          },
        ],
      },
    },
    toothStates: {
      healthy_remin: {
        badge: 'Balanced · Remineralizing',
        title: 'Strong Salivary Buffering & Fluorapatite Shield Active',
        mechanismBrief: 'Consolidated meal timing keeps surface pH safely above the critical threshold for most of the day, while daily flossing and retained topical fluoride actively remineralize microscopic pores.',
        symptoms: ['Comfortable with ice water, hot soup, and chewing', 'Clean interproximal contacts with firm, non-bleeding gums'],
        possibleConditions: ['Healthy enamel remineralization balance'],
        temporaryActions: [
          'Keep sweet foods and beverages consolidated with meals, followed by plain water',
          'Floss tight contacts nightly and brush twice daily with fluoride toothpaste—spit out foam without heavy rinsing',
          'Schedule routine dental checkups every 6–12 months to catch silent interproximal spots early',
        ],
        redFlags: ['Chalky white enamel patches or floss shredding between teeth warrant an early dental checkup.'],
        principleToAction: [
          {
            principle: 'Topical fluoride converts surface hydroxyapatite into tighter fluorapatite, dropping critical demineralization pH from 5.5 toward ~4.8.',
            action: 'After brushing with fluoride toothpaste, spit out excess foam rather than rinsing vigorously with large cups of water.',
          },
          {
            principle: 'Toothbrush bristles cannot reach tight interproximal walls where hidden cavities start silently.',
            action: 'Curve dental floss in a C-shape against both walls nightly to break up acid-forming plaque.',
          },
        ],
        commonMyths: [
          {
            myth: '"Daily flossing stretches teeth apart and creates wide gaps."',
            reality: 'False! Proper flossing cleans microscopic plaque without moving teeth—untreated gum disease and proximal cavities are what actually create dark gaps.',
          },
        ],
      },
      acid_demineralization: {
        badge: 'Caution · Net Acid Demineralization',
        title: 'Repeated Acid Bath · Enamel Minerals Dissolving Faster Than Repair',
        mechanismBrief: 'Frequent sugar or acid sips hold plaque pH below the critical threshold for hours each day, outpacing salivary bicarbonate buffering and eroding interproximal enamel.',
        symptoms: ['Often completely painless early on—only subtle chalky white spots, rough surfaces, or dark shadows in tight contacts', 'Occasional fleeting twinge after very sweet foods'],
        possibleConditions: ['Early enamel demineralization (white-spot lesion)', 'Hidden interproximal or occlusal early caries'],
        temporaryActions: [
          'Stop sipping sweet or acidic drinks slowly between meals; switch to plain water and finish treats with meals',
          'Add nightly flossing and “spit, don’t rinse” fluoride toothpaste (1000–1450 ppm) to arrest early non-cavitated lesions',
          'Book a dental exam with bitewing X-rays to detect hidden interproximal cavities before they reach dentin',
        ],
        redFlags: ['Early cavities rarely hurt—do not wait for spontaneous toothache, which signals deep progression toward the pulp.'],
        principleToAction: [
          {
            principle: 'Each sip triggers another 30–40 minute Stephan pH drop; sipping frequency destroys enamel far faster than a single meal.',
            action: 'Drink plain water between meals so saliva gets long uninterrupted remineralization windows.',
          },
        ],
        commonMyths: [
          {
            myth: '"Zero-sugar soda or lemon water has no sugar, so sipping it all day is tooth-safe."',
            reality: 'Wrong! Sodas and citrus water have direct pH 2.5–3.5 acidity that dissolves enamel minerals directly (dental erosion).',
          },
        ],
      },
      dentin_hypersensitivity: {
        badge: 'Warning · Hydrodynamic Sensitivity',
        title: 'Exposed Dentin Tubules · Cold Triggers Instant Fluid Shift Pain',
        mechanismBrief: 'Breached enamel exposes thousands of open micron dentin tubules; cold water or sweet stimuli drive rapid Brännström fluid flow that tugs A-delta pulp nerves—causing brief sharp pain that stops when the trigger leaves.',
        symptoms: ['Sudden sharp “zing” when drinking ice water, breathing cold air, or eating sweets', 'Hallmark: pain stops within seconds once the cold or sweet trigger is removed, with no spontaneous night throbbing'],
        possibleConditions: ['Dentin hypersensitivity (cervical wear / acid erosion)', 'Moderate dentin caries', 'Early cracked-tooth syndrome'],
        temporaryActions: [
          'Stop aggressive horizontal scrubbing; switch to gentle Bass brushing with a soft brush and lukewarm water',
          'Use fluoride + tubule-occluding desensitizing toothpaste and avoid heavy post-brush rinsing',
          'See a dentist promptly to check whether a real dentin cavity needs a simple filling before bacteria reach the pulp',
        ],
        redFlags: ['If pain begins lingering for 30+ seconds after cold/hot removal or wakes you at night, inflammation has progressed toward pulpitis—seek prompt care.'],
        principleToAction: [
          {
            principle: 'Sealing open dentin tubule orifices stops the rapid fluid shift that tugs pulp mechanoreceptors.',
            action: 'Combine desensitizing fluoride toothpaste with timely dental fillings for any cavitated lesions.',
          },
        ],
        commonMyths: [
          {
            myth: '"Desensitizing toothpaste alone can heal a deep cavity if it dulls the cold twinge."',
            reality: 'Toothpaste cannot regrow a cavitated hole in dentin; leaving a real cavity unfilled allows silent decay straight into the pulp chamber.',
          },
        ],
      },
      acute_pulpitis: {
        badge: 'Dental Urgent · Acute Pulpitis',
        title: 'High-Pressure Enclosed Pulpitis · Nocturnal Supine Throbbing! See Dentist Promptly',
        mechanismBrief: 'Deep decay has invaded the rigid dentin-walled pulp chamber; swelling cannot expand, spiking intrapulpal pressure—especially when lying flat at night increases head venous pressure, causing relentless throbbing.',
        symptoms: ['Intense throbbing pain lingering minutes after hot or cold contact', 'Spontaneous pounding pain that dramatically worsens when lying flat at night and wakes you from sleep', 'Radiating ache toward the ear, temple, or jaw making it hard to pinpoint the exact tooth'],
        possibleConditions: ['Irreversible acute pulpitis', 'Early acute apical periodontitis (if tender to biting)'],
        temporaryActions: [
          'Seek prompt dental / endodontic care for pulp decompression and root canal therapy—this is the only definitive cure',
          'While awaiting your appointment, sleep propped upright on extra pillows to reduce head venous pressure and avoid thermal extremes',
          'If needed and medically safe, use standard OTC analgesics briefly as a bridge—never rely on antibiotics alone or wait for the nerve to die',
        ],
        redFlags: [
          'URGENT DENTAL CARE: Lingering pain after thermal triggers + severe nocturnal throbbing when lying flat = irreversible pulpitis!',
          'IMMEDIATE ER CARE: Rapid facial/jaw swelling, fever, difficulty opening your mouth, swallowing, or breathing signals dangerous fascial-space infection!',
        ],
        principleToAction: [
          {
            principle: 'Inflammation trapped inside rigid dentin cannot be decompressed by oral antibiotics or toothpaste.',
            action: 'Prompt dental opening and root canal treatment relieves pressure immediately and saves the natural tooth.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take antibiotics for a few days—if the throbbing eventually stops, the tooth healed itself."',
            reality: 'Dangerous myth! Sudden silence after days of severe throbbing usually means the pulp nerve has died (necrosis), allowing bacteria to spread out the root apex into a jawbone abscess.',
          },
        ],
      },
    },
    thyroidStates: {
      euthyroid: {
        badge: 'Balanced · Euthyroid',
        title: 'HPT Negative-Feedback Axis Balanced · Steady Metabolic Cruise',
        mechanismBrief: 'Thyroid follicles synthesize and release FT4 (12–22 pmol/L) smoothly while the pituitary holds TSH in its 0.4–4.2 mIU/L sweet spot, keeping BMR, temperature, and heart rate steady.',
        symptoms: ['Steady daytime energy, restful sleep, and comfortable thermal tolerance', 'Calm resting heart rate (~60–85 bpm) with stable weight and mood'],
        possibleConditions: ['Healthy endocrine homeostasis'],
        temporaryActions: [
          'Maintain balanced nutrition with standard iodized salt (~150 μg/day iodine)',
          'Consider baseline thyroid screening during routine checkups, pregnancy planning, or with family history',
        ],
        redFlags: ['Seek ultrasound evaluation for any rapidly growing firm neck lump, persistent hoarseness, or swallowing compression.'],
        principleToAction: [
          {
            principle: 'Colloid lumen stores weeks of thyroglobulin built from steady dietary iodine.',
            action: 'Routine iodized salt keeps synthesis stable without megadose kelp supplements.',
          },
        ],
        commonMyths: [
          {
            myth: '"Finding a small thyroid nodule on ultrasound automatically means abnormal hormone levels or cancer."',
            reality: 'Structure (ultrasound nodules) and function (blood thyroid panel) are distinct; most small nodules are benign and hormonally normal.',
          },
        ],
      },
      hypothyroid: {
        badge: 'Warning · Hypothyroidism',
        title: 'Metabolic Throttle Stalled · Low FT4 Drives Pituitary TSH Surge',
        mechanismBrief: 'Impaired follicles (e.g., Hashimoto thyroiditis) or severe iodine shortage drop blood FT4 below normal; the pituitary senses the deficit and shouts loudly—driving TSH sky-high (FT4 ↓, TSH ↑↑) while cellular metabolism slows.',
        symptoms: ['Persistent fatigue, brain fog, sleepiness, and low mood frequently mistaken for depression or laziness', 'Cold intolerance, puffy face/ankles, unexplained weight gain, dry skin, constipation, and slow heart rate'],
        possibleConditions: ['Primary hypothyroidism (Hashimoto autoimmune thyroiditis)', 'Endemic iodine-deficiency goiter', 'Post-thyroidectomy / post-radioiodine hypothyroidism'],
        temporaryActions: [
          'Stop blaming persistent exhaustion or low mood purely on willpower—ask a clinician for a simple blood thyroid panel (TSH, FT4, FT3, TPOAb)',
          'If confirmed, prescribed levothyroxine simply replaces the missing physiological T4; take consistently on an empty stomach and monitor labs',
          'Avoid megadose iodine supplements in autoimmune thyroiditis, which can worsen inflammation',
        ],
        redFlags: [
          'MYXEDEMA COMA RED FLAGS: Severe hypothermia (<35.5°C), extreme drowsiness/unresponsiveness, slow shallow breathing, or very low blood pressure/heart rate require immediate emergency hospital care!',
        ],
        principleToAction: [
          {
            principle: 'Because TSH is the pituitary’s urging command, falling FT4 forces TSH sharply upward via inverse feedback.',
            action: 'Never misread a HIGH TSH arrow as hyperthyroidism—always pair it with FT4 to confirm hypothyroidism.',
          },
        ],
        commonMyths: [
          {
            myth: '"My TSH is way above normal, so I must have an overactive thyroid (hyperthyroidism)!"',
            reality: 'Exact opposite! High TSH means the pituitary is shouting desperately because the thyroid is underproducing (hypothyroidism).',
          },
        ],
      },
      hyperthyroid: {
        badge: 'Warning · Hyperthyroidism',
        title: 'Metabolic Throttle Stuck Open · High FT4 Suppresses TSH to Near Zero',
        mechanismBrief: 'Overstimulated follicles (e.g., Graves disease TRAb antibodies) flood blood with T3/T4, ramping BMR and cardiac β₁ receptors; strong negative feedback silences the pituitary so TSH plunges near 0 (<0.01 mIU/L).',
        symptoms: ['Palpitations, fine hand tremor, resting heart rate >100 bpm, and heat intolerance with sweating', 'Irritability, anxiety, insomnia, unintentional weight loss despite increased appetite, and frequent bowel movements'],
        possibleConditions: ['Graves disease (autoimmune TRAb stimulation)', 'Toxic autonomous thyroid nodule / transient destructive thyroiditis'],
        temporaryActions: [
          'Arrange prompt endocrinology evaluation with full thyroid panel, TRAb antibodies, and thyroid ultrasound',
          'Cut back on high-iodine kelp/seaweed and avoid strong caffeine or energy drinks that amplify tachycardia and tremor',
          'Avoid exhaustive workouts and sleep deprivation until hormone levels and heart rate are medically controlled',
        ],
        redFlags: [
          'URGENT RED FLAGS: Resting HR >130–140 bpm or irregular racing pulse (AFib), high fever, severe vomiting/agitation, or sudden leg weakness (thyrotoxic periodic paralysis) demand immediate ER care!',
        ],
        principleToAction: [
          {
            principle: 'Excess T3/T4 shuts down pituitary TSH release via negative feedback, driving TSH toward zero.',
            action: 'A near-zero TSH arrow signals thyroid hormone excess (hyperthyroidism), NOT deficiency—never self-supplement iodine or levothyroxine.',
          },
        ],
        commonMyths: [
          {
            myth: '"My TSH is nearly zero, so I must be lacking thyroid hormone."',
            reality: 'Backward! Near-zero TSH means excess T3/T4 has already silenced the pituitary—confirm FT3/FT4 promptly with a physician.',
          },
        ],
      },
      thyroid_storm: {
        badge: 'Emergency · Thyroid Storm Alert',
        title: 'Hyperthyroid + Sympathetic Surge · Life-Threatening Metabolic Storm',
        mechanismBrief: 'Extreme FT3/FT4 collided with acute infection, surgery, or intense stress—pushing BMR past +60% and β₁-sensitized heart rate past 140 bpm into hyperthermia, arrhythmia, and delirium.',
        symptoms: ['Sudden high fever (>39°C), drenching sweats, and dehydration', 'Extreme tachycardia (>140 bpm) or atrial fibrillation, breathlessness, severe nausea/diarrhea, agitation, delirium, or coma'],
        possibleConditions: ['Acute Thyroid Storm (Decompensated Thyrotoxicosis)'],
        temporaryActions: [
          'Call Emergency Medical Services immediately—this is a true ICU emergency that cannot be managed at home',
          'Keep the patient calm and use gentle physical cooling while awaiting EMS; NEVER give aspirin (salicylates displace bound T4/T3 from plasma proteins, spiking free hormone further!)',
          'Inform emergency responders immediately of any thyroid history, recent antithyroid medication interruption, or triggering infection',
        ],
        redFlags: [
          'LIFE-THREATENING EMERGENCY: High fever >39°C + HR >140 bpm/arrhythmia + severe agitation/confusion in hyperthyroidism requires immediate emergency hospital resuscitation!',
        ],
        principleToAction: [
          {
            principle: 'Aspirin displaces thyroid hormone from carrier proteins, acutely raising free active T3/T4 and worsening storm.',
            action: 'Never take aspirin for fever in suspected thyroid storm—get immediate ER treatment for antithyroid blockade and beta-blockers.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take aspirin to break a high fever and racing heart when hyperthyroid."',
            reality: 'Dangerous! Aspirin frees even more bound thyroid hormone into the bloodstream—seek emergency medical care immediately.',
          },
        ],
      },
    },
    pancreasStates: {
      balanced: {
        badge: 'Balanced · Smooth Glucose & Clear Duct',
        title: 'Veggies First + 15-Min Walk · Gentle Insulin & Safe Exocrine Flow',
        mechanismBrief: 'Fiber and protein buffer gastric emptying so peak glucose stays below 7.8 mmol/L without insulin overshoot, while locked exocrine zymogens drain smoothly through the Ampulla of Vater.',
        symptoms: ['Steady post-meal alertness with no afternoon crash or sudden sugar cravings', 'Comfortable upper abdomen after eating'],
        possibleConditions: ['Healthy endocrine & exocrine pancreatic homeostasis'],
        temporaryActions: [
          'Keep eating vegetables and protein before starches to turn glucose spikes into gentle hills',
          'Take a relaxed 15-minute walk after meals so contracting skeletal muscle clears glucose directly',
          'Avoid combining heavy greasy feasts with binge alcohol',
        ],
        redFlags: ['If you have gallstones, triglycerides >5.6 mmol/L, or family diabetes history, schedule periodic HbA1c and hepatobiliary ultrasound checks.'],
        principleToAction: [
          {
            principle: 'Muscle contraction activates AMPK-driven GLUT4 uptake even without extra insulin.',
            action: 'A 15-minute post-meal walk is the easiest daily shield for your beta cells.',
          },
        ],
        commonMyths: [
          {
            myth: '"Protecting the pancreas means banning every carbohydrate forever."',
            reality: 'Meal order (veggies & protein first), fiber-rich carbs, and light post-meal walking flatten spikes far more sustainably than extreme carb phobia.',
          },
        ],
      },
      glucose_spike: {
        badge: 'Caution · High-GI Glucose Rollercoaster',
        title: 'Refined Carb Vertical Spike · Insulin Overshoot & Reactive Dip',
        mechanismBrief: 'Rapidly absorbed refined carbs push peak glucose past 9.5–10.5 mmol/L, triggering an insulin overshoot that drags blood sugar below 3.9 mmol/L 2–3 hours later—causing drowsiness and shaky cravings.',
        symptoms: ['Heavy post-meal drowsiness ("food coma") 45–90 minutes after eating', 'Sudden shakiness, cold sweat, irritability, and intense sweet cravings 2–3 hours later'],
        possibleConditions: ['Postprandial glycemic excursion', 'Reactive hypoglycemia from hyperinsulinemic overshoot'],
        temporaryActions: [
          'Reorder your very next meal: vegetables first, protein second, starches last',
          'Walk gently for 15 minutes right after eating rather than slumping immediately at a desk',
          'Skip empty-stomach sugary milk teas or pastries as standalone meals',
        ],
        redFlags: ['Seek endocrinology testing (OGTT / insulin curve) if recurrent shaky episodes drop fingerstick glucose <3.9 mmol/L.'],
        principleToAction: [
          {
            principle: 'Post-meal crashes come from exaggerated insulin overshoot after a fast high-GI spike.',
            action: 'Break the loop with protein/fiber snacks (nuts, eggs, plain yogurt) rather than another sugary drink.',
          },
        ],
        commonMyths: [
          {
            myth: '"Post-lunch sleepiness just means you need more rice or a sweet drink for energy."',
            reality: 'More refined carbs amplify the spike-and-crash rollercoaster; veggies/protein first plus a 15-minute walk keep energy steady.',
          },
        ],
      },
      insulin_resistance: {
        badge: 'Warning · Insulin Resistance & Beta-Cell Strain',
        title: 'Rusted Peripheral Locks · High Insulin Fails to Clear High Glucose',
        mechanismBrief: 'Chronic glycemic surges, sitting, and visceral fat desensitize muscle/liver GLUT4 signaling (high HOMA-IR); beta cells pump 2–3× excess insulin yet post-meal glucose stays elevated (>11 mmol/L).',
        symptoms: ['Persistent post-meal fatigue, central waist gain, darkened velvety neck/axilla creases (acanthosis nigricans)', 'Elevated post-meal glucose, HbA1c 5.7–6.5%+, high triglycerides, or fatty liver'],
        possibleConditions: ['Peripheral insulin resistance / Prediabetes', 'Metabolic syndrome / Early Type 2 diabetes risk'],
        temporaryActions: [
          'Combine 150 min/week brisk walking with twice-weekly resistance training to rebuild muscle GLUT4 sensitivity',
          'Apply veggie-first meal order and 15-minute post-meal walks consistently while cutting sugary beverages',
          'Check fasting glucose, 2-hour post-meal glucose, and HbA1c—not fasting glucose alone',
        ],
        redFlags: ['Consult a clinician promptly for excessive thirst/urination, unexplained weight loss, blurred vision, or random glucose >=11.1 mmol/L.'],
        principleToAction: [
          {
            principle: 'Early insulin resistance hides behind normal fasting glucose while beta cells work overtime after meals.',
            action: 'High-risk adults should check 2-hour post-meal glucose and HbA1c alongside fasting labs.',
          },
        ],
        commonMyths: [
          {
            myth: '"Normal fasting glucose on a routine checkup proves insulin metabolism is completely fine."',
            reality: 'Postprandial spikes and hyperinsulinemia develop years before fasting glucose crosses diagnostic thresholds.',
          },
        ],
      },
      acute_pancreatitis: {
        badge: 'ER Crisis · Acute Necrotizing Pancreatitis',
        title: 'Ampulla of Vater Blocked · Premature Trypsin Autodigestion',
        mechanismBrief: 'Heavy fat + alcohol drives Wirsung duct pressure past 45–65 mmHg behind Oddi spasm or gallstone impaction—unlocking trypsin inside the pancreas to digest the gland itself with serum lipase >3× ULN!',
        symptoms: ['Sudden relentless, knife-like upper-central abdominal pain after a heavy fatty meal or drinking', 'Band-like radiation to the mid-back relieved slightly by leaning forward, plus repeated vomiting that does NOT ease the pain, tachycardia, or cold sweats'],
        possibleConditions: ['Acute Biliary / Hypertriglyceridemic / Alcoholic Pancreatitis (risk of necrosis & organ failure)'],
        temporaryActions: [
          'STRICT NOTHING BY MOUTH (NPO): Do NOT drink water or eat—even sips of water trigger enzyme secretion and worsen self-digestion!',
          'DO NOT take painkillers and wait it out: analgesics mask shock and peritonitis while necrosis spreads',
          'Go straight to the Emergency Room for urgent serum lipase/amylase, IV fluid resuscitation, and abdominal CT!',
        ],
        redFlags: [
          'CRITICAL ER RED FLAG: Relentless knife-like epigastric pain radiating like a band to the back after heavy fat/alcohol—especially unrelieved by vomiting and eased slightly by leaning forward—demands immediate ER care!',
        ],
        principleToAction: [
          {
            principle: 'Oral water or food stimulates duodenal CCK/secretin, driving more destructive enzyme release into the inflamed gland.',
            action: 'Stay strictly NPO (zero food or water) and head immediately to the ER for IV hydration and serum lipase/CT evaluation.',
          },
        ],
        commonMyths: [
          {
            myth: '"Severe belly pain and vomiting after a big hotpot & liquor feast is just gastritis—take painkillers and warm water."',
            reality: 'Life-threatening mistake! Acute pancreatitis pain does not ease after vomiting, water worsens enzyme autodigestion, and severe cases can trigger shock within 24–48 hours.',
          },
        ],
      },
    },
    pelvisMaleStates: {
      normal: {
        badge: 'Balanced · Normal Perfusion',
        title: 'Untwisted Spermatic Cord · Smooth Testicular Blood Flow',
        mechanismBrief: 'No axial rotation of the spermatic cord; testicular arterial inflow and pampiniform venous return remain unobstructed with normal color Doppler flow.',
        symptoms: ['Symmetric scrotal position without acute pain or swelling', 'Comfortable rest and sleep without unilateral ache'],
        possibleConditions: ['Healthy testicular circulation'],
        temporaryActions: [
          'Keep the 6-hour golden salvage rule top of mind for adolescents and young men',
          'Seek outpatient urology evaluation if recurrent brief episodes of sudden scrotal pain ever self-resolve (intermittent torsion)',
        ],
        redFlags: ['Any sudden severe one-sided scrotal pain—especially waking from sleep—requires immediate ER evaluation.'],
        principleToAction: [
          {
            principle: 'Congenital bell-clapper anatomy allows spontaneous twisting during sleep or exertion.',
            action: 'Normalize speaking up immediately for sudden scrotal pain so embarrassment never steals the 6-hour salvage window.',
          },
        ],
        commonMyths: [
          {
            myth: '"Testicular torsion only happens after sports trauma—it cannot occur while sleeping."',
            reality: 'False! Many acute torsion cases wake adolescents abruptly from deep sleep due to involuntary cremasteric spasm.',
          },
        ],
      },
      venous_congestion: {
        badge: 'Warning · Venous-First Occlusion',
        title: 'Early Cord Twist (~180°) · Pampiniform Venous Stasis & Swelling',
        mechanismBrief: 'Thin-walled veins are already compressed while arterial blood continues entering, spiking pressure inside the rigid tunica albuginea and risking sudden progression to 360° arterial cutoff.',
        symptoms: ['Sudden one-sided scrotal aching/severe pain with early swelling', 'Possible ipsilateral groin/lower-abdominal ache and mild nausea'],
        possibleConditions: ['Early partial spermatic cord torsion', 'Requires urgent Doppler ultrasound to differentiate from acute epididymitis'],
        temporaryActions: [
          'Stop activity immediately—do NOT massage, apply heat, or take painkillers to wait it out',
          'Go promptly to the ER for bedside scrotal color Doppler ultrasound',
        ],
        redFlags: ['Rapidly escalating pain, high-riding testis, or vomiting signals progression to complete arterial strangulation!'],
        principleToAction: [
          {
            principle: 'Compartment edema from venous stasis rapidly compresses micro-arteries and accelerates full strangulation.',
            action: 'Get urgent color Doppler during this early phase while salvage remains near 100%.',
          },
        ],
        commonMyths: [
          {
            myth: '"Use a warm towel to ease scrotal swelling overnight."',
            reality: 'Harmful! Heat raises metabolic oxygen demand and congestion, shortening tissue survival time.',
          },
        ],
      },
      golden_window_emergency: {
        badge: 'Emergency · 6-Hour Golden Window',
        title: 'Complete Cord Torsion (>=360°) · Arterial Cutoff! Urgent Surgery Needed',
        mechanismBrief: 'Spermatic cord strangulation has sealed off testicular arterial perfusion (Doppler flow sharply reduced or absent). Immediate surgical detorsion inside the 6-hour window offers the highest chance to save the testis!',
        symptoms: ['Abrupt, severe unilateral scrotal pain (often waking from sleep)', 'Elevating the scrotum brings NO relief (negative Prehn sign)', 'High-riding or horizontal testis, extreme tenderness, nausea/vomiting'],
        possibleConditions: ['Acute complete testicular torsion (top urological time-window emergency)'],
        temporaryActions: [
          'Go straight to an emergency department with urologic surgery capability; stay nil-by-mouth (no food/water) in case emergency anesthesia is needed',
          'NEVER apply heat, NEVER attempt forceful home untwisting, and NEVER wait until morning',
          'State "sudden severe one-sided scrotal pain + exact onset time" immediately at ER triage for priority color Doppler',
        ],
        redFlags: [
          '6-HOUR GOLDEN EMERGENCY: Sudden one-sided scrotal pain + no relief on lift + absent Doppler flow demands immediate surgical detorsion!',
        ],
        principleToAction: [
          {
            principle: 'Restoring arterial perfusion within 6 hours saves 90–100% of testes; every hour afterward accelerates irreversible tubular death.',
            action: 'Treat sudden nocturnal scrotal pain like an urgent surgical clock—head directly to the ER.',
          },
        ],
        commonMyths: [
          {
            myth: '"It is 2 AM—I am embarrassed to wake my family; I will wait until morning clinic."',
            reality: 'Waiting from 2 AM to 8 AM consumes the entire 6-hour golden window and is the #1 preventable cause of testicular loss.',
          },
        ],
      },
      irreversible_necrosis: {
        badge: 'Critical · High Necrosis Risk (>12h)',
        title: 'Delayed Complete Cutoff · High Risk of Testicular Infarction',
        mechanismBrief: 'Prolonged ischemia past 12 hours has pushed seminiferous tissue toward irreversible cyanotic necrosis; urgent surgical exploration is still mandatory to assess viability and protect the contralateral testis.',
        symptoms: ['Persistent tense scrotal swelling and erythema', 'Deceptive pain dulling as intratesticular sensory nerve endings die'],
        possibleConditions: ['Delayed testicular torsion with high ischemic necrosis risk'],
        temporaryActions: [
          'Proceed immediately to urological emergency care even if sharp pain has begun to dull',
          'Surgical exploration evaluates any remaining viability, prevents necrotic complications, and prophylactically fixes the healthy opposite testis',
        ],
        redFlags: [
          'Do NOT mistake dulling pain after 12+ hours for spontaneous healing—urgent surgery is vital to protect the remaining contralateral testis too!',
        ],
        principleToAction: [
          {
            principle: 'Bell-clapper anatomy is typically bilateral, leaving the opposite healthy testis vulnerable without surgical fixation.',
            action: 'Never skip ER care even after delay—timely surgery safeguards remaining hormonal and reproductive function.',
          },
        ],
        commonMyths: [
          {
            myth: '"Pain lessened after half a day, so the cord untwisted by itself."',
            reality: 'Dangerous illusion—nerve necrosis silences pain while dead tissue remains inside the scrotum.',
          },
        ],
      },
    },
    pelvisFemaleStates: {
      normal: {
        badge: 'Calm · No Active Bleed',
        title: 'Follicular Phase / Intact Capsule · No Pelvic Free Fluid',
        mechanismBrief: 'Ovarian surface is intact without hypervascular luteal rupture; no free blood is present in the Pouch of Douglas.',
        symptoms: ['Soft lower abdomen without sudden unilateral tearing pain', 'No rectal fullness; normal heart rate and blood pressure'],
        possibleConditions: ['Normal menstrual physiology'],
        temporaryActions: [
          'Know your cycle window: Days 18–26 (7–10 days before menstruation) carry peak luteal vascularity if sudden unilateral pain strikes after impact',
        ],
        redFlags: ['Seek urgent ER pelvic ultrasound for any sudden tearing lower-abdominal pain accompanied by rectal pressure or dizziness.'],
        principleToAction: [
          {
            principle: 'Early follicular phase lacks a fragile mature corpus luteum; vascular risk peaks after ovulation.',
            action: 'Recognize cycle timing as a helpful clue whenever sudden unilateral pelvic pain occurs.',
          },
        ],
        commonMyths: [
          {
            myth: '"Young women with lower-abdominal pain always just have ordinary cramps."',
            reality: 'Corpus luteum rupture peaks in healthy 18–35-year-olds with active ovulation—never ignore tearing one-sided pain.',
          },
        ],
      },
      luteal_tension: {
        badge: 'High-Sensitivity · Luteal Peak',
        title: 'Engorged Corpus Luteum (Days 18–26) · Intact Yet Fragile',
        mechanismBrief: 'Mature luteal wall is rich in thin-walled neo-capillaries with elevated tension; no active bleed yet, but vulnerable to abrupt pelvic impact.',
        symptoms: ['Mild unilateral lower-pelvic fullness or completely asymptomatic', 'No tearing pain, rectal pressure, or lightheadedness'],
        possibleConditions: ['Physiologic peak luteal phase / tense luteal cyst'],
        temporaryActions: [
          'Normal light-to-moderate activity is fine; avoid direct abdominal blows or extreme sudden straining',
          'Stop immediately and lie down if sharp tearing unilateral pain occurs',
        ],
        redFlags: ['If mild fullness converts into sudden tearing pain, do NOT take painkillers to sleep it off—get ER ultrasound.'],
        principleToAction: [
          {
            principle: 'Thin neo-capillaries lack muscular reinforcement during the late luteal phase.',
            action: 'Avoid forceful abdominal massage or aggressive deep compression over a tender premenstrual ovary.',
          },
        ],
        commonMyths: [
          {
            myth: '"Kneading a tender premenstrual lower belly firmly helps clear congestion."',
            reality: 'Firm abdominal pressure can actually rupture a tense, hypervascular corpus luteum.',
          },
        ],
      },
      active_internal_bleed: {
        badge: 'Emergency · Active Pelvic Bleed',
        title: 'Corpus Luteum Tear · Free Blood Pooling in Pouch of Douglas!',
        mechanismBrief: 'Torn luteal capillaries are bleeding into the pelvic cavity, pooling against the rectum to cause rectal fullness. Urgent ER pelvic ultrasound + hCG is required to quantify bleeding and rule out ectopic pregnancy!',
        symptoms: ['Sudden tearing or sharp one-sided lower-abdominal pain', 'Distinctive rectal fullness/pressure (feeling an urge to have a bowel movement)', 'Nausea, pallor, or lightheadedness when standing'],
        possibleConditions: ['Ruptured ovarian corpus luteum with hemoperitoneum', 'Must urgently rule out: Ruptured ectopic pregnancy, ovarian torsion'],
        temporaryActions: [
          'Stop moving immediately, lie flat, and go promptly to the ER accompanied by someone (or call EMS)',
          'Do NOT take NSAIDs/painkillers (mask bleeding & impair platelets), do NOT apply heat or massage, and stay nil-by-mouth in case laparoscopic hemostasis is needed',
          'Expect urgent pelvic ultrasound + blood/urine hCG + hemoglobin count at the ER',
        ],
        redFlags: [
          'PELVIC INTERNAL BLEED RED FLAG: Late-luteal tearing pain + rectal fullness = immediate ER ultrasound & hCG test!',
        ],
        principleToAction: [
          {
            principle: 'Gravity pools free blood in the Pouch of Douglas directly against the anterior rectum, producing rectal fullness.',
            action: 'Treat tearing pelvic pain + rectal fullness as hidden internal hemorrhage—go straight to the ER.',
          },
          {
            principle: 'Ruptured ectopic pregnancy mimics luteal rupture almost identically.',
            action: 'Always pair pelvic ultrasound with rapid blood/urine hCG so ectopic rupture is never missed.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take ibuprofen and put a hot water bottle on the belly for early period cramps."',
            reality: 'Dangerous! Painkillers hide escalating hemorrhage while heat dilates torn pelvic vessels.',
          },
        ],
      },
      hemorrhagic_shock_alert: {
        badge: 'Crisis · Hemorrhagic Shock Alert',
        title: 'Heavy Intraperitoneal Bleed · Rising Shock Index! Call EMS Now',
        mechanismBrief: 'Estimated pelvic hemoperitoneum approaches or exceeds 800–1000 mL with Shock Index crossing >=1.0—vascular compensation can fail abruptly into life-threatening shock!',
        symptoms: ['Dizziness, tunnel vision on sitting/standing, or fainting', 'Cold clammy sweats, pale lips/skin, rapid weak pulse (>110 bpm)', 'Diffuse lower-abdominal tenderness and intense rectal pressure'],
        possibleConditions: ['Severe ruptured corpus luteum hemorrhage', 'Ruptured ectopic pregnancy with hemorrhagic shock'],
        temporaryActions: [
          'Call Emergency Medical Services immediately—do NOT walk or drive yourself',
          'Lie completely flat (legs slightly raised if comfortable), keep warm, nothing by mouth, monitor responsiveness continuously',
          'Emergency hospital care provides IV fluids/transfusion, rapid ultrasound + hCG, and urgent laparoscopic hemostasis if unstable',
        ],
        redFlags: [
          'LIFE-THREATENING SHOCK: Acute pelvic pain + fainting, cold sweats, pallor, or SI >= 1.0 demands immediate ambulance rescue!',
        ],
        principleToAction: [
          {
            principle: 'Young adults maintain blood pressure briefly via tachycardia until 15–25% of blood volume is lost inside the abdomen.',
            action: 'Never wait for visible external bleeding—call EMS immediately at the first signs of dizziness and cold sweats.',
          },
        ],
        commonMyths: [
          {
            myth: '"There is no vaginal bleeding, so it cannot be serious internal blood loss."',
            reality: 'Completely wrong! Both corpus luteum rupture and ruptured ectopic pregnancy bleed internally into the abdominal cavity with zero external blood visible.',
          },
        ],
      },
    },
    gallbladderStates: {
      normal_emptying: {
        badge: 'Balanced · Smooth Emptying',
        title: 'Balanced Concentration · Rhythmic CCK Emptying',
        mechanismBrief: 'Regular meal intervals (<10 h) keep bile concentration in the healthy 5–8× range with CSI < 1.0; modest meal fat triggers gentle CCK contraction and smooth Sphincter of Oddi opening.',
        symptoms: ['Comfortable post-meal digestion without RUQ heaviness or aching', 'Normal stool color and steady fat absorption'],
        possibleConditions: ['Healthy hepatobiliary emptying homeostasis'],
        temporaryActions: [
          'Maintain regular breakfasts with modest healthy fat (egg, nuts, olive oil) to cycle bile daily',
          'Stay hydrated and active while avoiding heavy late-night greasy binges',
        ],
        redFlags: ['Even silent incidental gallstones seen on checkup ultrasound merit regular meals and avoiding heavy fatty feasts.'],
        principleToAction: [
          {
            principle: 'Meal-triggered duodenal CCK is the daily flush that replaces overnight concentrated bile with fresh hepatic bile.',
            action: 'Eating a balanced breakfast beats prolonged morning fasting for long-term biliary health.',
          },
        ],
        commonMyths: [
          {
            myth: '"Avoiding all dietary fat lets the gallbladder rest and prevents stones."',
            reality: 'False! Without fat to trigger CCK, liver-made bile stagnates and over-concentrates inside the gallbladder, promoting cholesterol stones.',
          },
        ],
      },
      bile_stasis_crystals: {
        badge: 'Caution · Supersaturated Stasis',
        title: 'Prolonged Fasting / Zero-Fat Stasis · CSI > 1.0 Crystallization',
        mechanismBrief: 'Fasting past 12–16 hours or eating zero fat starves the gallbladder of CCK emptying, driving concentration >9–11× and pushing CSI past 1.0 so cholesterol crystals precipitate in the fundus.',
        symptoms: ['Often completely silent early on (asymptomatic sludge/stones)', 'Occasional mild post-meal RUQ bloating or belching often misattributed to indigestion'],
        possibleConditions: ['Biliary sludge stasis', 'Early cholesterol gallstone nucleation'],
        temporaryActions: [
          'Restore regular breakfasts with modest healthy fats (10–20 g/meal) to re-establish gentle CCK cycling',
          'Keep weight loss gradual (≤0.5–1 kg/week) rather than crash fasting or zero-fat diets',
          'Consider a fasting abdominal ultrasound at routine checkups to monitor sludge or stones',
        ],
        redFlags: ['Seek prompt evaluation if dull or sharp post-meal RUQ pain begins, especially after rich foods.'],
        principleToAction: [
          {
            principle: 'Stagnant bile >12–16 h overwhelms bile-salt/lecithin micelles (CSI > 1.0), nucleating cholesterol crystals.',
            action: 'Aim for regular morning meals rather than skipping breakfast day after day.',
          },
        ],
        commonMyths: [
          {
            myth: '"Eating strictly fat-free boiled food guarantees zero cholesterol gallstones."',
            reality: 'Wrong—extreme zero-fat diets and rapid weight loss actually increase gallstone formation by stalling gallbladder emptying.',
          },
        ],
      },
      biliary_colic: {
        badge: 'Warning · Neck Impaction Colic',
        title: 'Greasy-Meal CCK Spasm · Cystic Neck Stone Impaction',
        mechanismBrief: 'A high-fat meal triggers forceful CCK contraction that wedges a stone tightly into the narrow cystic duct neck; isometric contraction spikes wall pressure (>45 mmHg), triggering intense biliary colic.',
        symptoms: ['Sudden steady, severe RUQ pain 30–120 min after a fatty meal radiating to the right shoulder blade or back', 'Nausea, vomiting, sweating, and inspiratory arrest on RUQ palpation (positive Murphy sign)'],
        possibleConditions: ['Acute biliary colic (cystic neck impaction)', 'Early acute calculous cholecystitis'],
        temporaryActions: [
          'Stop eating and drinking immediately—NEVER attempt olive-oil flushes',
          'Do not repeatedly mask severe persistent pain with OTC analgesics',
          'If pain lasts >3–6 hours, seek urgent medical evaluation with ultrasound and liver panel',
        ],
        redFlags: [
          'RUQ pain persisting >6 hours or spreading into rigid abdominal tenderness',
          'Any onset of fever, chills, or yellowing of eyes/skin demands immediate ER care!',
        ],
        principleToAction: [
          {
            principle: 'When a stone plugs the cystic neck, more fat simply fires stronger CCK spasms against the blockage.',
            action: 'Keep strictly NPO during an attack and get prompt clinical assessment.',
          },
        ],
        commonMyths: [
          {
            myth: '"Drinking warm milk or olive oil helps flush a stuck gallstone out."',
            reality: 'Dangerous myth! Dietary fat fires maximal CCK contraction, worsening impaction and risking gallstone pancreatitis or cholangitis.',
          },
        ],
      },
      acute_cholangitis: {
        badge: 'ER Red Flag · Charcot Triad',
        title: 'Sustained Obstructed Infection · Acute Suppurative Cholangitis!',
        mechanismBrief: 'Persistent stone impaction plus ascending bacterial infection in pressurized bile ducts forces bacteria into the bloodstream—risking rapid septic shock (Reynolds’ pentad)!',
        symptoms: ['Severe persistent RUQ pain with marked tenderness (strong Murphy sign)', 'High fever (>39°C) with shaking rigors/chills', 'Yellow eyes/skin (jaundice), dark tea-colored urine, or confusion/hypotension'],
        possibleConditions: ['Acute obstructive suppurative cholangitis (AOSC)', 'Acute gangrenous cholecystitis or gallstone pancreatitis'],
        temporaryActions: [
          'Go to the Emergency Room or call EMS immediately—do NOT wait overnight',
          'Take nothing by mouth (no food, water, or self-medicated fever pills)',
          'Emergency care delivers IV antibiotics, fluid resuscitation, and urgent biliary decompression (ERCP)',
        ],
        redFlags: [
          'CHARCOT TRIAD EMERGENCY: RUQ pain + high fever/chills + jaundice requires immediate ER rescue!',
          'Add confusion or low blood pressure (Reynolds’ pentad) = life-threatening septic shock!',
        ],
        principleToAction: [
          {
            principle: 'An obstructed infected biliary tree is a pressurized septic reservoir that oral antibiotics cannot clear.',
            action: 'Never delay overnight when pain combines with fever/chills and jaundice—go straight to the ER.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take a fever pill and sleep off a gallstone flare with fever and yellow eyes."',
            reality: 'Lethal mistake! Pain + high fever/chills + jaundice is Charcot’s triad for acute cholangitis, which can deteriorate into septic shock within hours.',
          },
        ],
      },
    },
    kneeStates: {
      healthy_cushion: {
        badge: "Balanced · Smooth Cushion & Crystal-Free",
        title: "Full Cartilage & Meniscus Shock Absorption · Urate Below 420 μmol/L",
        mechanismBrief: "Tibiofemoral contact stress remains in the 1.2–2.4 MPa physiological window with intact 3.3–3.6 mm hyaline cartilage; serum urate stays under 420 μmol/L so synovial fluid stays clear (2–4 mL) with zero MSU crystal deposition.",
        symptoms: [
          "Smooth, quiet stair climbing and brisk walking with full painless flexion and extension",
          "Normal joint contour without swelling, warmth, or morning stiffness",
        ],
        possibleConditions: ["Healthy knee biomechanical & urate homeostasis"],
        temporaryActions: [
          "Keep up low-impact cyclical movement (walking, swimming, cycling) plus 2–3 weekly quadriceps and glute strength sessions to nourish cartilage",
          "Stay well hydrated with plain water and limit alcohol or high-fructose sugary drinks to keep serum urate below 420 μmol/L",
          "Keep knees warm in cold drafts or strong air conditioning to preserve local urate solubility",
        ],
        redFlags: [
          "If routine bloodwork shows persistent uric acid >420 μmol/L or exercise repeatedly triggers knee swelling, arrange a medical checkup to assess baseline risk.",
        ],
        principleToAction: [
          {
            principle: "Avascular hyaline cartilage depends on rhythmic gentle loading to pump synovial nutrients into its matrix.",
            action: "Avoid prolonged immobility; low-impact cycling, swimming, and walking nourish cartilage while building protective quad strength.",
          },
          {
            principle: "Monosodium urate solubility caps near 420 μmol/L at 37°C and drops further when joints chill.",
            action: "Hydrate steadily, moderate purine/fructose/alcohol surges, and keep joints warm to block crystal nucleation.",
          },
        ],
        commonMyths: [
          {
            myth: "\"Knee cartilage is like car brake pads—the less you walk, the longer it lasts.\"",
            reality: "False! Total inactivity weakens quadriceps and starves cartilage of synovial fluid exchange; unguarded high-impact twisting and weak muscles are what accelerate wear.",
          },
        ],
      },
      meniscus_wear: {
        badge: "Warning · Meniscus Overload & Cartilage Wear",
        title: "High Contact Stress Compresses Menisci · Progressive Cartilage Thinning",
        mechanismBrief: "Frequent deep squats, heavy stair impact, or twisting pivots with insufficient quadriceps support push contact stress past 4.5 MPa, shearing the meniscus and progressively thinning hyaline cartilage with mild reactive effusion.",
        symptoms: [
          "Dull medial or deep joint ache when climbing stairs, squatting, or rising from a low chair, often with clicking",
          "Tightness or mild puffiness after long hikes or jumping, easing partially with rest",
        ],
        possibleConditions: [
          "Degenerative meniscus wear or posterior horn tear risk",
          "Early knee osteoarthritis / patellofemoral overload syndrome",
        ],
        temporaryActions: [
          "Temporarily scale back deep squats, steep hill descents, repetitive stairs, and hard pivoting sports",
          "Build quadriceps shock absorption within painless ranges using straight-leg raises and shallow wall sits",
          "Use a well-fitted elastic knee sleeve during activity for proprioceptive stability and warmth—never as a 24/7 substitute for muscle strength",
          "If mildly warm or puffy after load, rest, elevate, and apply a towel-wrapped cold pack for ~15 minutes",
        ],
        redFlags: [
          "ORTHOPEDIC EVALUATION RED FLAGS: Sudden mechanical locking (cannot fully straighten or bend), repeated giving-way instability, acute pop followed by rapid swelling, or pain worsening despite rest require orthopedic evaluation (and imaging such as MRI if indicated).",
        ],
        principleToAction: [
          {
            principle: "Strong quadriceps and hip abductors act as active suspension springs, cutting peak joint impact by >30%.",
            action: "Consistent straight-leg raises and shallow isometric holds protect the meniscus far better than relying solely on braces.",
          },
          {
            principle: "Deep knee flexion (>90°) combined with rotation traps and shears the posterior meniscus horn.",
            action: "Keep knees aligned over toes when lifting or turning and avoid deep loaded twisting.",
          },
        ],
        commonMyths: [
          {
            myth: "\"If my knee clicks and hurts, climbing more stairs will grind the joint smooth again.\"",
            reality: "Harmful myth! Adult hyaline cartilage and the inner avascular meniscus heal poorly—pushing through mechanical pain accelerates tears and cartilage loss.",
          },
        ],
      },
      acute_gout: {
        badge: "Warning · Acute Gout Crystal Synovitis",
        title: "Serum Urate >420 μmol/L Supersaturation · MSU Needles Trigger Effusion",
        mechanismBrief: "Supersaturated synovial fluid (>100% saturation), worsened by cooling or dehydration, precipitates needle-like MSU crystals along the synovial border, firing NLRP3/IL-1β inflammation and 25–45 mL acute effusion.",
        symptoms: [
          "Abrupt onset—often overnight—of intense throbbing pain within hours, sensitive even to light touch",
          "Visible redness, shiny tight swelling, palpable joint warmth, and sharply restricted bending",
        ],
        possibleConditions: [
          "Acute gouty arthritis (MSU crystal-induced synovitis)",
          "Physician differentials: pseudogout (CPPD) or acute septic arthritis",
        ],
        temporaryActions: [
          "Rest and elevate the joint immediately—do not try to 'walk off' an acute hot flare",
          "NEVER apply hot packs, hot soaks, or vigorous massage (heat dilates leaky synovial vessels and worsens swelling); gentle towel-wrapped cold packs can soothe heat if skin and circulation are healthy",
          "Drink plenty of plain water (if heart/kidney function allows) and strictly avoid alcohol, sugary fructose drinks, and heavy purine feasts",
          "Seek timely medical evaluation rather than self-adjusting therapies—abrupt uric acid swings during a flare can prolong crystal shedding",
        ],
        redFlags: [
          "EMERGENCY RED FLAG (RULE OUT SEPTIC ARTHRITIS): A single acutely hot, red, severely swollen knee accompanied by fever (>38.5°C), chills, nearby skin infection, or systemic malaise demands immediate ER care—bacterial joint infection can destroy cartilage within 24–48 hours!",
        ],
        principleToAction: [
          {
            principle: "Acute gout pain comes from intense crystal-driven microvascular leak and swelling, not poor circulation needing heat.",
            action: "Avoid heat rubs and massage during a hot swollen flare; rest, elevate, use gentle cold, and seek clinical evaluation.",
          },
          {
            principle: "Serum uric acid can dip temporarily during an acute flare due to inflammatory stress.",
            action: "Do not dismiss gout from a single flare-day lab value—follow up with a clinician for structured long-term monitoring.",
          },
        ],
        commonMyths: [
          {
            myth: "\"Hot water soaks and deep massage will dissolve gout crystals and flush away the swelling.\"",
            reality: "Dangerous myth! Heat and aggressive massage amplify synovial capillary leak and mechanical crystal irritation, making swelling and pain dramatically worse.",
          },
        ],
      },
      severe_synovitis: {
        badge: "Urgent · Severe Effusion & Combined Joint Crisis",
        title: "Heavy Mechanical Wear + Crystal Flare · Tense Synovial Effusion",
        mechanismBrief: "High contact stress (>5 MPa) collides with dense MSU crystal precipitation, driving marked synovial hyperemia, 45–65 mL tense joint effusion, and accelerated cartilage breakdown.",
        symptoms: [
          "Markedly distended, shiny, warm knee with relentless resting pain and severely limited motion",
          "Painful weight-bearing, potential catching/locking sensation, or accompanying low-grade fever/fatigue",
        ],
        possibleConditions: [
          "Severe acute gouty synovitis superimposed on degenerative meniscus/cartilage wear",
          "Urgent rule-outs: acute septic (bacterial) arthritis or intra-articular trauma/hemarthrosis",
        ],
        temporaryActions: [
          "Stop weight-bearing immediately, immobilize and elevate the leg, and avoid heat packs, unverified plasters, or non-sterile manipulation",
          "Go promptly to the ER, orthopedic, or rheumatology clinic for professional evaluation (imaging or sterile joint fluid analysis if indicated to identify crystals and rule out infection)",
          "Note any recent fever, chills, skin cuts, twisting injury, or dietary/alcohol triggers to report to the clinician",
        ],
        redFlags: [
          "IMMEDIATE ER RED FLAGS: (1) Hot, red, tense swollen knee + fever (≥38.0–38.5°C) or chills → urgently rule out septic arthritis; (2) Trauma with rapid swelling, inability to bear weight, or mechanical locking/instability → urgent orthopedic assessment!",
        ],
        principleToAction: [
          {
            principle: "Visual inspection alone cannot reliably distinguish sterile crystal synovitis from rapidly destructive septic arthritis.",
            action: "Never mask a hot swollen joint plus fever with home remedies—seek immediate emergency medical evaluation.",
          },
          {
            principle: "Micro-fissured cartilage provides rough nucleation sites where urate crystals precipitate even more readily.",
            action: "Once acute inflammation settles, pair mechanical load management/quad rehab with sustained urate control.",
          },
        ],
        commonMyths: [
          {
            myth: "\"If a hot swollen knee comes with a fever, just rest at home for a few days until the swelling subsides.\"",
            reality: "Life- and limb-threatening delay! Untreated bacterial septic arthritis can permanently destroy joint cartilage within 48 hours and spread into bloodstream sepsis—always seek urgent ER assessment.",
          },
        ],
      },
    },
    colonStates: {
      balanced_flora: {
        badge: "Balanced · Thriving Flora & Formed Stool",
        title: "Optimal 24–36 h Water Recovery · Robust Butyrate & Dual Mucus Barrier",
        mechanismBrief: "Daily fiber of 25–35 g sustains 15–25 mM butyrate to fuel crypt colonocytes and goblet-cell mucin secretion; steady motility reclaims ~1350 mL/day water for smooth Bristol 3.5–4.5 stool with low inflammatory load.",
        symptoms: [
          "Comfortable, unstrained bowel movements forming smooth soft Bristol Type 4 stool",
          "Calm abdominal comfort without persistent bloating, cramping, or abrupt habit shifts",
        ],
        possibleConditions: ["Healthy colonic fluid reclamation and mucosal-microbiome homeostasis"],
        temporaryActions: [
          "Maintain 25–35 g/day of diverse plant fiber (leafy greens, whole grains, legumes, mushrooms) across meals",
          "Keep steady daily hydration and walking, honoring natural morning post-breakfast gastrocolic urges",
          "Once age 45+ (or earlier with family history), schedule guideline-based screening even when feeling completely well",
        ],
        redFlags: [
          "Even with healthy daily bowel habits, average-risk adults age >=45 who have never been screened should discuss colonoscopy or validated stool testing with a clinician.",
        ],
        principleToAction: [
          {
            principle: "Diverse plant fibers feed multiple butyrate-producing anaerobes that continuously replenish the sterile inner mucus shield.",
            action: "Aim for 15–20 different whole plant foods weekly rather than relying solely on single-strain supplements.",
          },
          {
            principle: "Breakfast distends the stomach and triggers the gastrocolic mass-movement reflex along the colon.",
            action: "Set aside a relaxed 5-minute morning bathroom routine after breakfast without scrolling on a phone.",
          },
        ],
        commonMyths: [
          {
            myth: "\"You must have a bowel movement every single day or toxic old stool poisons your body.\"",
            reality: "There is no medical entity of \"toxic retained stool\"—anywhere from 3 times daily to 3 times weekly is normal if passage is comfortable and Bristol 3–4.",
          },
        ],
      },
      slow_constipation: {
        badge: "Caution · Slow-Transit Constipation / Thin Mucin",
        title: "Transit >65 h Over-Extracts Water · Low Fiber Thins Butyrate Shield",
        mechanismBrief: "Sluggish motility prolongs mucosal contact past 65 hours, extracting >1460 mL water into hard dry Bristol 1–2 pellets while low fiber drops butyrate below 8–10 mM, thinning the dual mucus barrier.",
        symptoms: [
          "Hard lumpy or cracked pellets (Bristol 1–2), straining, prolonged toilet time, or sense of incomplete evacuation",
          "Lower abdominal fullness; repetitive straining raises hemorrhoid bleeding or anal fissure pain risk",
        ],
        possibleConditions: [
          "Functional slow-transit constipation / low dietary fiber & fluid intake",
          "Habitual stool withholding blunting rectal stretch reflexes",
        ],
        temporaryActions: [
          "Increase dietary fiber gradually to 25–30 g/day over 1–2 weeks AND increase water intake simultaneously (dry fiber without fluid worsens blockage)",
          "Add daily brisk walking and elevate feet on a small bathroom footstool to relax the puborectalis sling",
          "Avoid chronic self-use of stimulant anthraquinone \"detox/slimming teas\" (senna, rhubarb, aloe) that can injure enteric tone",
        ],
        redFlags: [
          "New-onset constipation in midlife/older adults, alternating constipation-diarrhea, pencil-thin stools, rectal bleeding/melena, or unexplained weight loss/anemia warrant prompt medical and colonoscopy evaluation.",
        ],
        principleToAction: [
          {
            principle: "Soluble fiber traps bound water in gel form to soften stool, while insoluble fiber adds gentle volume that cues peristalsis.",
            action: "Pair oats, legumes, fruits, and vegetables with ample water instead of relying on stimulant detox teas.",
          },
        ],
        commonMyths: [
          {
            myth: "\"Chugging herbal detox teas is a gentle natural way to flush out chronic constipation.\"",
            reality: "Many detox teas contain strong anthraquinone stimulants (like senna) that cause melanosis coli pigment staining and rebound dependency if used chronically.",
          },
        ],
      },
      osmotic_diarrhea: {
        badge: "Warning · Rapid Watery Diarrhea & Dehydration Risk",
        title: "Transit <10 h Truncates Water Uptake · Rapid Fluid & Electrolyte Loss",
        mechanismBrief: "Infectious toxins, osmotic drag, or hypermotility push chyme through in under 10 hours, slashing water reabsorption below 850 mL/day and losing large volumes of water, sodium, potassium, and bicarbonate in Bristol 6–7 stools.",
        symptoms: [
          "Frequent loose or watery stools (Bristol 6–7), crampy abdominal pain, and hyperactive bowel sounds",
          "Thirst, dark scant urine, dry mouth, or dizziness on standing (dehydration & electrolyte depletion signs)",
        ],
        possibleConditions: [
          "Acute infectious gastroenteritis / secretory or osmotic diarrhea",
          "Lactose or sugar-alcohol intolerance / diarrhea-predominant IBS (clinical assessment needed if persistent)",
        ],
        temporaryActions: [
          "Prioritize hydration first: sip standardized Oral Rehydration Solution (ORS) frequently in small amounts to replace water and electrolytes",
          "Temporarily pause greasy, spicy, high-sugar juices, caffeine, alcohol, and heavy dairy; use light broths and bland foods",
          "Avoid self-blocking severe bloody or febrile diarrhea with strong anti-motility agents before medical evaluation",
        ],
        redFlags: [
          "Seek urgent medical care for high fever (>38.5 C), bloody or mucopurulent stools, severe continuous abdominal pain, signs of dehydration (minimal urine, faintness, confusion), or watery diarrhea lasting >48 hours.",
        ],
        principleToAction: [
          {
            principle: "Intestinal SGLT1 sodium-glucose cotransporters stay functional during diarrhea, pulling water efficiently into blood when balanced salt and glucose are paired.",
            action: "Keep ORS packets at home and sip steadily after loose stools rather than drinking sugary soda or restricting fluids.",
          },
        ],
        commonMyths: [
          {
            myth: "\"Stop drinking water completely during diarrhea so your gut has nothing left to pass.\"",
            reality: "Dangerous myth! Severe diarrhea kills through dehydration and electrolyte collapse—gentle oral rehydration must start early.",
          },
        ],
      },
      polyp_warning: {
        badge: "High Priority · Adenoma Polyp Screening Alert",
        title: "Impaired Mucus Shield + High Risk Load · 5–10 Year Colonoscopy Window",
        mechanismBrief: "Depleted butyrate barrier combined with age, chronic mucosal irritation, or hereditary risk drives crypt proliferation into pedunculated or sessile adenomas—typically silent for years before malignant transformation.",
        symptoms: [
          "Early adenomatous polyps almost always cause zero pain or noticeable discomfort",
          "Larger or advancing lesions may trigger occult fecal blood, bright/dark red hematochezia, narrower stools, or persistent bowel habit changes",
        ],
        possibleConditions: [
          "High-priority screening window for colorectal adenomatous polyps",
          "Lower GI bleeding or persistent bowel change requiring gastroenterology colonoscopy evaluation",
        ],
        temporaryActions: [
          "Do not rely on absence of pain: arrange a gastroenterology consultation for high-quality screening colonoscopy",
          "Reduce ongoing mucosal load: raise plant fiber to 25–35 g/day, cut processed meats, limit red meat/alcohol, quit smoking, and stay active",
          "Log any bowel habit shift lasting >2–4 weeks or any blood noticed in stool to share accurately with your clinician",
        ],
        redFlags: [
          "Hematochezia (bright or dark red blood in stool) or black melena, persistent bowel habit change, unexplained weight loss, new iron-deficiency anemia, or average-risk age >=45 without prior screening require timely medical evaluation and colonoscopy.",
        ],
        principleToAction: [
          {
            principle: "Most colorectal cancers progress slowly from benign adenomas over 5–10+ years, and colonoscopy both detects and removes polyps in one session.",
            action: "Put age-45 baseline colonoscopy (earlier if a first-degree relative had colorectal cancer) on your preventive care calendar.",
          },
          {
            principle: "Rectal bleeding is not automatically harmless hemorrhoids—distal colon polyps and tumors bleed with deceptively similar appearance.",
            action: "Have any recurring rectal bleeding evaluated by a doctor rather than self-assuming hemorrhoids.",
          },
        ],
        commonMyths: [
          {
            myth: "\"I feel totally fine with no belly pain, so colonoscopy can wait—and occasional blood is just hemorrhoids.\"",
            reality: "Early adenomas and early cancers rarely hurt! Assuming bleeding is always hemorrhoids is a classic cause of delayed diagnosis.",
          },
        ],
      },
    },
    sinusStates: {
      clear_drainage: {
        badge: "Homeostasis · Patent OMC & Active Cilia",
        title: "Balanced Air Conditioning · 12–15 Hz Uphill Mucociliary Clearance",
        mechanismBrief: "Turbinate venous plexuses stay calmly balanced (resistance 0.15–0.30 kPa/L/s), OMC ostium patency stays above 82%, and hydrated cilia sweep sinus mucus uphill at 12–15 Hz while sinus pressure equals ambient air.",
        symptoms: [
          "Easy nasal breathing with subtle, normal alternating nasal cycle shifts",
          "Clear facial comfort around cheeks and brow with intact sense of smell",
        ],
        possibleConditions: ["Healthy upper-airway conditioning and paranasal sinus drainage homeostasis"],
        temporaryActions: [
          "Keep indoor humidity near 45%–55% during winter heating or dry AC seasons",
          "Rinse gently with lukewarm (~37°C) sterile/boiled-cooled isotonic saline after heavy pollen or dust exposure",
          "Blow gently one nostril at a time and avoid picking the anterior septum",
        ],
        redFlags: [
          "Even if normally clear, new persistent one-sided blockage or unexplained unilateral bloody discharge warrants ENT evaluation.",
        ],
        principleToAction: [
          {
            principle: "Cilia require a thin watery periciliary sol layer to maintain 12–15 Hz rhythmic strokes.",
            action: "Preventive room humidification and regular hydration protect drainage far better than waiting for severe blockage.",
          },
        ],
        commonMyths: [
          {
            myth: "\"Having one nostril feel slightly tighter than the other while lying on my side means chronic sinus disease.\"",
            reality: "Not necessarily—healthy noses alternate venous engorgement every 2–6 hours in a normal physiological nasal cycle, and gravity shifts mild fullness to the lower side when lying down.",
          },
        ],
      },
      allergic_rhinitis: {
        badge: "Caution · Allergic / Inflammatory Congestion",
        title: "Turbinate Venous Engorgement · Elevated Resistance With Narrowing OMC",
        mechanismBrief: "Pollen, dust mites, or early viral triggers provoke mucosal histamine release and venous plexus engorgement, lifting nasal resistance 2–3× while narrowing the OMC, though ciliary beat remains partly preserved.",
        symptoms: [
          "Bouts of sneezing, nasal/ocular itching, watery rhinorrhea, and alternating or bilateral stuffiness",
          "Mouth breathing at night with morning dry throat and mild nasal bridge fullness",
        ],
        possibleConditions: [
          "Allergic mucosal flare pattern (educational physiology illustration)",
          "Early viral upper-airway mucosal edema (educational illustration)",
        ],
        temporaryActions: [
          "Reduce exposure to known triggers (pollen masks, washing face/hair after outdoor peaks, dust-mite bedding care)",
          "Perform gentle open-mouth, forward-leaning lukewarm (~37°C) isotonic saline rinsing to physically flush surface allergens",
          "Avoid forceful bilateral blowing and do not overuse unguided topical decongestants that can cause rebound congestion",
        ],
        redFlags: [
          "Seek prompt medical care if congestion is accompanied by wheezing, throat tightness, hoarseness, or persistent sleep disruption.",
        ],
        principleToAction: [
          {
            principle: "Allergens sitting on the mucus blanket continue activating mucosal mast cells until physically cleared.",
            action: "A gentle lukewarm isotonic saline rinse within 1–2 hours after peak outdoor exposure removes the trigger at the source.",
          },
        ],
        commonMyths: [
          {
            myth: "\"Plain tap water with a spoon of table salt works fine for rinsing—the saltier the better.\"",
            reality: "Unsafe and irritating! Raw tap water carries microbial contamination risks, and hypertonic/impure table salt dehydrates cilia and burns mucosa. Always use sterile or boiled-and-cooled water with measured isotonic saline packets (~37°C).",
          },
        ],
      },
      ostium_blockage: {
        badge: "Warning · Ciliary Slowdown & OMC Narrowing",
        title: "Cilia Below 6 Hz · Poiseuille r⁴ Blockage & Negative Vacuum Pressure",
        mechanismBrief: "Dry cold air or sustained irritation depletes the watery periciliary sol layer, slowing cilia below 6 Hz while thick mucus plugs the 2–4 mm OMC (<28% patency). Trapped oxygen absorption drops sinus pressure to -6 to -11 mmHg.",
        symptoms: [
          "Stubborn blockage, thick crusted mucus, dry nasal burning, or occasional anterior septal spotting",
          "Dull vacuum-like cheek or brow pressure and persistent post-nasal drip",
        ],
        possibleConditions: [
          "Ostiomeatal complex (OMC) ventilation impairment & vacuum sinus pressure",
          "Dry-air mucociliary transport impairment (educational illustration)",
        ],
        temporaryActions: [
          "Restore ambient humidity (45%–55%), hydrate well, and use warm gentle steam or lukewarm isotonic saline spray/rinse to rehydrate the sol layer",
          "If one side is completely blocked and rinse water does not flow freely out the other nostril, stop squeezing forcefully so fluid is not pushed toward the Eustachian tube",
          "See an ENT clinician if blockage lasts beyond 10 days or facial tenderness worsens",
        ],
        redFlags: [
          "Watch for ear pain/fullness, symptoms lasting >10 days without improvement, or sudden worsening after initial recovery.",
        ],
        principleToAction: [
          {
            principle: "High nasopharyngeal pressure from forceful squeezing or bilateral blowing forces fluid directly into the Eustachian tube ostium.",
            action: "Keep your mouth open, tilt gently forward, squeeze softly, and never force rinse fluid against a completely sealed airway.",
          },
        ],
        commonMyths: [
          {
            myth: "\"When mucus feels stuck deep inside, pinch both nostrils hard and blow with maximum force to blast it out.\"",
            reality: "Counterproductive and risky—extreme bilateral blowing pressures cannot open swollen OMC mucosa and can drive secretions into the middle ear via the Eustachian tube.",
          },
        ],
      },
      acute_sinusitis: {
        badge: "High Risk · OMC Occlusion & Fluid Buildup",
        title: "Sealed Ostium · Positive Sinus Fluid Pressure & Urgent Red-Flag Screening",
        mechanismBrief: "Severe mucosal edema and stalled cilia (<5 Hz) seal the 2–4 mm OMC (<20% patency). Uncleared secretions pool in the maxillary and frontal cavities, shifting pressure strongly positive (+10 to +18 mmHg) with positional pain worse when bending forward.",
        symptoms: [
          "Persistent blockage, thick purulent discharge or heavy post-nasal drip, and blunted smell",
          "Throbbing cheek, upper-tooth, or brow pressure that worsens sharply when leaning forward, often with fever or fatigue",
        ],
        possibleConditions: [
          "Acute sinus ostium occlusion / acute rhinosinusitis pattern (requires licensed clinician assessment—no individualized diagnosis or prescribing here)",
        ],
        temporaryActions: [
          "Arrange prompt in-person ENT or primary care evaluation rather than self-prescribing medications",
          "Rest, hydrate, sleep with head slightly elevated, and avoid forceful bilateral blowing or pressing hard on painful facial sinuses",
          "Monitor closely for any orbital, neurologic, or unilateral red flags listed below",
        ],
        redFlags: [
          "URGENT RED FLAGS (Seek immediate medical/ER care): (1) Periorbital/eyelid swelling or redness, double vision, or vision change; (2) Persistent high fever, severe headache, stiff neck, or confusion; (3) Persistent one-sided bloody discharge or facial numbness; (4) Symptoms lasting >10 days or 'double sickening' worsening after brief improvement.",
        ],
        principleToAction: [
          {
            principle: "Only a paper-thin bone plate separates the ethmoid sinuses from the eye orbit, and the frontal roof borders the anterior skull base.",
            action: "Treat any eyelid swelling, vision change, or severe headache with high fever as an immediate emergency rather than waiting it out.",
          },
          {
            principle: "Routine inflammatory congestion is usually bilateral and fluctuating; persistent unilateral bloody discharge requires structural inspection.",
            action: "Never dismiss repeated one-sided blood-stained mucus as minor dryness—get a routine ENT nasal endoscopy.",
          },
        ],
        commonMyths: [
          {
            myth: "\"Green or yellow thick mucus automatically means I must start antibiotics on my own right away.\"",
            reality: "Not true! Normal viral colds also turn mucus yellow/green as immune cells break down. Only a clinician evaluating duration (>10 days), severity, or double-worsening can determine appropriate treatment.",
          },
        ],
      },
    },
    bladderStates: {
      "normal_voiding": {
        "badge": "Compliance Steady",
        "title": "Hydrated Regular Voiding · Low-Pressure Storage Balance",
        "mechanismBrief": "Urine osmolality stays dilute around 400–600 mOsm/kg below the oxalate saturation threshold. Regular emptying every 2–3.5 h keeps the detrusor on its flat Laplace plateau (<15 cmH2O) with minimal residual urine and reliable bacterial washout.",
        "symptoms": [
          "Pale straw-yellow, clear urine without pungent odor",
          "Regular, comfortable voiding without burning or hesitancy",
          "Relaxed lower abdomen without fullness or pressure"
        ],
        "possibleConditions": [
          "Physiological healthy storage and voiding rhythm"
        ],
        "temporaryActions": [
          "Maintain evenly spaced hydration (1.8–2.4 L/day, adjusted for heat or exercise)",
          "Void promptly once a clear urge develops instead of routinely deferring",
          "Keep balanced dietary calcium alongside vegetables while moderating excess sodium"
        ],
        "redFlags": [
          "Unexplained painless visible blood in urine or progressive voiding difficulty still merits urology evaluation"
        ],
        "principleToAction": [
          {
            "principle": "Diluting urine lowers calcium-oxalate ion activity product below nucleation",
            "action": "Use pale straw-yellow urine color as a simple daily hydration check"
          },
          {
            "principle": "Periodic urine flow shear clears colonizing urethral bacteria",
            "action": "Empty the bladder every 2–3 hours during desk work or long commutes"
          }
        ],
        "commonMyths": [
          {
            "myth": "Only drinking when thirsty—or chugging water once at night—is enough",
            "reality": "Thirst lags behind renal concentration; spaced hydration throughout the day prevents prolonged supersaturation spikes."
          }
        ]
      },
      "concentrated_crystals": {
        "badge": "Crystalluria Caution",
        "title": "Concentrated Urine · Calcium Oxalate Supersaturation Warning",
        "mechanismBrief": "Low fluid intake triggers strong ADH water reabsorption, driving osmolality past 900 mOsm/kg and pushing calcium oxalate supersaturation above 1.0. Faceted micro-crystals begin nucleating on the bladder floor before overt obstruction develops.",
        "symptoms": [
          "Persistently dark yellow or amber urine with reduced volume",
          "Mild urethral warmth or slight end-of-stream irritation",
          "Occasional subtle lower-pelvic heaviness after long sitting"
        ],
        "possibleConditions": [
          "Physiological hyperconcentrated urine / crystalluria",
          "Early calcium oxalate micro-crystal deposition risk"
        ],
        "temporaryActions": [
          "Rehydrate steadily over the next 4–6 hours until urine lightens to pale yellow",
          "Avoid stacking strong tea, spinach, nuts, and salty snacks while dehydrated",
          "Void regularly rather than holding concentrated urine in the cavity"
        ],
        "redFlags": [
          "Sudden severe flank or lower abdominal colicky pain radiating to the groin suggests acute ureteral stone passage",
          "Visible hematuria, persistent burning urination, or fever warrants prompt medical evaluation"
        ],
        "principleToAction": [
          {
            "principle": "Higher urine volume lowers supersaturation sharply below the nucleation boundary",
            "action": "Split fluid intake across morning, midday, and afternoon rather than running dry all day"
          },
          {
            "principle": "Overnight fasting creates the longest low-flow concentration window",
            "action": "Take a small glass of water in the evening and hydrate promptly upon waking"
          }
        ],
        "commonMyths": [
          {
            "myth": "Preventing calcium oxalate stones requires cutting out all dietary calcium",
            "reality": "Normal dietary calcium binds oxalate inside the gut so less oxalate enters the urine; overly low calcium intake can actually raise urinary oxalate."
          }
        ]
      },
      "acute_cystitis_spasm": {
        "badge": "UTI & Spasm Warning",
        "title": "Prolonged Holding & Ascending Bacteria · Acute Cystitis Spasm",
        "mechanismBrief": "Holding urine past 5–6 h drives bladder volume beyond the 400 mL reflex knee, straining detrusor contractility and increasing residual urine. Interrupted mechanical washout allows ascending uropathogens to multiply rapidly and inflame the sensitive trigone.",
        "symptoms": [
          "Classic lower urinary tract irritation: frequency, urgency, and burning dysuria",
          "Sense of incomplete emptying immediately after voiding",
          "Suprapubic ache with cloudy or strong-smelling urine"
        ],
        "possibleConditions": [
          "Acute lower urinary tract infection (acute cystitis)",
          "Detrusor over-distension irritation and incomplete emptying"
        ],
        "temporaryActions": [
          "Stop holding urine immediately and hydrate steadily to restore mechanical washout",
          "Avoid alcohol, caffeine, and spicy foods that further irritate inflamed trigone mucosa",
          "Seek prompt clinical urinalysis and medical assessment rather than self-medicating with leftover pills"
        ],
        "redFlags": [
          "Fever >= 38 C, chills, or flank/back tenderness suggests ascending renal involvement (acute pyelonephritis)",
          "Nausea, vomiting, gross hematuria, or urinary symptoms during pregnancy require urgent care"
        ],
        "principleToAction": [
          {
            "principle": "Post-void residual >40 mL acts as a continuous bacterial incubator",
            "action": "Allow unhurried complete voiding and eliminate multi-hour holding habits"
          },
          {
            "principle": "The trigone is densely innervated and hyper-reactive when congested",
            "action": "Dilute urine with plain water and avoid bladder-irritating stimulants during recovery"
          }
        ],
        "commonMyths": [
          {
            "myth": "Drinking less water helps reduce painful bathroom trips during a UTI",
            "reality": "Restricting fluids concentrates irritants and bacteria while halting washout, intensifying burning and raising ascending risk."
          }
        ]
      },
      "stone_obstruction_pyelo": {
        "badge": "Obstruction Red Flag",
        "title": "Bladder-Neck Calculus Impaction / Ascending Reflux Emergency",
        "mechanismBrief": "A spiculated calcium oxalate stone has descended and wedged into the internal urethral orifice. Isometric detrusor spasm spikes intravesical pressure toward 45–58 cmH2O with >100 mL residual urine, risking acute urinary retention and pressurized bacterial reflux up the ureters.",
        "symptoms": [
          "Abrupt urinary stream interruption, dribbling, or complete inability to void (acute retention)",
          "Painful suprapubic distension with perineal radiation or visible blood in urine",
          "With ascending infection: high fever, rigors, and severe unilateral or bilateral flank pain"
        ],
        "possibleConditions": [
          "Acute bladder-neck calculus impaction / acute urinary retention",
          "Obstructive ascending UTI / pyelonephritis emergency risk"
        ],
        "temporaryActions": [
          "Do not force straining or press hard on a distended lower abdomen",
          "Do not aggressively chug large volumes of water if unable to pass urine, as this worsens intravesical pressure",
          "Go immediately to an emergency department or urology clinic for imaging, decompression, and urgent infection care"
        ],
        "redFlags": [
          "Complete inability to urinate with painful lower abdominal fullness (acute urinary retention)",
          "High fever, chills, severe flank pain, dizziness, or rapid pulse (urosepsis warning)",
          "Heavy gross hematuria or blood clots blocking urinary outflow"
        ],
        "principleToAction": [
          {
            "principle": "Adding fluid volume behind a complete mechanical blockage rapidly escalates wall tension and ureteral reflux pressure",
            "action": "Prioritize emergency mechanical decompression over attempting to flush out an impacted stone at home"
          },
          {
            "principle": "Obstruction combined with infected urine can deteriorate rapidly",
            "action": "Treat fever plus urinary obstruction as an immediate emergency"
          }
        ],
        "commonMyths": [
          {
            "myth": "Jumping and forcing massive water intake will always pop a jammed stone out",
            "reality": "When outlet obstruction prevents voiding or fever is present, forcing fluids dangerously spikes bladder and renal pelvic pressure."
          }
        ]
      }
    },
    boneStates: {
      "robust_remodeling": {
        "badge": "Balanced",
        "title": "Robust Remodeling · Dense Load-Bearing Lattice",
        "mechanismBrief": "Osteoblast repair stays tightly coupled to osteoclast renewal. Principal stress arcades and transverse struts remain intact with healthy porosity (~58–68%) and strong compressive reserve.",
        "symptoms": [
          "No deep skeletal ache during walking, stair climbing, or resistance loading",
          "Stable posture and height with resilient load tolerance"
        ],
        "possibleConditions": [
          "Healthy peak or maintained bone mass",
          "Balanced mechanical loading and adequate calcium/vitamin D status"
        ],
        "temporaryActions": [
          "Maintain 2–3 weekly resistance sessions alongside regular weight-bearing walking",
          "Sustain dietary calcium (dairy, tofu, leafy greens) paired with sensible sunlight exposure",
          "Limit smoking, heavy alcohol, and excess sodium that accelerate urinary calcium loss"
        ],
        "redFlags": [
          "Long-term systemic steroids, early menopause, or parental hip fracture history warrant proactive baseline bone screening even without symptoms"
        ],
        "principleToAction": [
          {
            "principle": "Intermittent dynamic strain suppresses osteocyte sclerostin far more strongly than static posture",
            "action": "Pair daily walking with progressive lower-limb resistance exercises to reinforce the femoral neck"
          },
          {
            "principle": "Peak bone mass sets the structural margin for later decades",
            "action": "Invest early in load-bearing strength and mineral nutrition rather than attempting catch-up late"
          }
        ],
        "commonMyths": [
          {
            "myth": "Simmering bone broth is a high-calcium bone builder",
            "reality": "Bone mineral is bound in poorly soluble hydroxyapatite; prolonged simmering releases minimal calcium compared with dairy, calcium-set tofu, or dark leafy greens."
          }
        ]
      },
      "osteopenia_warning": {
        "badge": "Osteopenia",
        "title": "Low Bone Mass (T -1.0 to -2.5) · Load or Mineral Deficit",
        "mechanismBrief": "Sedentary unloading or low calcium/vitamin D blunts osteogenesis and nudges PTH upward. Net remodeling turns negative, thinning secondary struts and initiating the quadratic strength decline.",
        "symptoms": [
          "Usually silent with no localized pain in early bone loss",
          "Occasional postural back fatigue after prolonged standing or carrying loads"
        ],
        "possibleConditions": [
          "WHO Osteopenia (BMD T-score between -1.0 and -2.5 SD)",
          "Indoor lifestyle vitamin D insufficiency or disuse bone loss"
        ],
        "temporaryActions": [
          "Rebuild progressive weight-bearing and resistance training to re-engage Wolff's mechanotransduction",
          "Audit dietary calcium and sunlight; consider clinician-guided serum 25(OH)D testing",
          "Establish a baseline DXA scan to track bone trajectory over time"
        ],
        "redFlags": [
          "A wrist or ankle fracture from a simple standing-height slip warrants timely orthopedic or endocrine evaluation"
        ],
        "principleToAction": [
          {
            "principle": "Before transverse struts fully perforate, trabecular thickness still responds favorably to load and mineral repletion",
            "action": "Intervene during osteopenia while 3D lattice connectivity remains intact"
          },
          {
            "principle": "Active vitamin D governs intestinal calcium transport efficiency",
            "action": "Address sunlight/vitamin D alongside dietary calcium instead of relying on isolated calcium intake"
          }
        ],
        "commonMyths": [
          {
            "myth": "A normal blood calcium lab rules out calcium deficiency and osteoporosis",
            "reality": "PTH vigorously strips calcium from bone to hold serum calcium steady; normal serum levels mask ongoing skeletal depletion."
          }
        ]
      },
      "osteoporosis_thinning": {
        "badge": "Osteoporosis",
        "title": "Osteoporosis (T <= -2.5) · Strut Thinning & Perforation",
        "mechanismBrief": "Elevated RANKL/OPG resorption outpaces osteoblast refilling. Secondary transverse trabeculae perforate and disconnect, porosity rises past 78%, and compressive strength drops sharply.",
        "symptoms": [
          "Dull, diffuse low-back ache worse when standing long or lifting",
          "Gradual height loss or subtle forward spinal rounding",
          "Markedly higher fracture susceptibility from low-energy slips"
        ],
        "possibleConditions": [
          "Primary osteoporosis (postmenopausal high-turnover or age-related)",
          "Secondary osteoporosis (chronic glucocorticoids, hyperthyroidism, malabsorption)"
        ],
        "temporaryActions": [
          "Schedule formal DXA bone densitometry and bone-turnover evaluation with an endocrinologist or orthopedist",
          "Fall-proof living spaces: remove loose rugs, install bath grab bars and non-slip mats, improve night lighting",
          "Favor supervised low-impact balance and posture-strengthening work; avoid loaded spinal flexion or twisting"
        ],
        "redFlags": [
          "Sudden localized spinal pain or rapid height drop requires prompt imaging to check for vertebral compression fracture",
          "Hip or groin pain with inability to bear weight after a fall demands emergency medical transport"
        ],
        "principleToAction": [
          {
            "principle": "Quadratic strength loss from trabecular perforation rarely reverses with diet alone once resorption is markedly uncoupled",
            "action": "Combine fall prevention with specialist medical evaluation to discuss evidence-based bone-protective therapy"
          },
          {
            "principle": "Most hip fractures are triggered by a preventable household fall",
            "action": "Target leg strength, balance training, and home hazard removal immediately"
          }
        ],
        "commonMyths": [
          {
            "myth": "People with osteoporosis should stay in bed and avoid all exercise",
            "reality": "Immobilization accelerates disuse bone resorption and muscle wasting, sharply increasing fall risk; safe, supervised strength and balance training is protective."
          }
        ]
      },
      "fragility_fracture_risk": {
        "badge": "High Fragility",
        "title": "Severe Fragility · High Hip & Vertebral Fracture Alert",
        "mechanismBrief": "Severe osteoclast hyper-resorption combined with unloading and mineral depletion thins the cortex and hollows the cancellous lattice (porosity > 85%, T <= -3.2 SD), leaving less than a third of normal compressive strength.",
        "symptoms": [
          "New bone pain triggered by light bending, coughing, bumpy rides, or minor bumps",
          "Notable height reduction (> 3–4 cm), kyphosis, or prior low-trauma fragility fracture"
        ],
        "possibleConditions": [
          "Severe established osteoporosis with imminent fracture risk",
          "Possible occult vertebral compression fractures or secondary metabolic bone disease"
        ],
        "temporaryActions": [
          "Avoid forward-bent lifting, high-impact twisting, climbing stools, or walking on wet floors unassisted",
          "Arrange prompt specialist bone-metabolism and fall-prevention assessment with family support",
          "Deploy full home fall protection: non-slip closed-heel footwear, bedside rails, and medication dizziness review"
        ],
        "redFlags": [
          "Any fall causing hip/groin pain, limb shortening, or inability to stand is a hip-fracture emergency—call emergency services immediately",
          "Acute severe back pain with leg numbness or weakness requires urgent evaluation for vertebral collapse and nerve compression"
        ],
        "principleToAction": [
          {
            "principle": "Without transverse tie-struts, slender vertical columns fail abruptly via Euler buckling under modest load",
            "action": "Eliminate spinal shear bending (hinge at knees/hips) and prioritize immediate specialist medical management"
          },
          {
            "principle": "Imminent re-fracture risk peaks within 1–2 years after a first fragility fracture",
            "action": "Treat the underlying bone-remodeling deficit alongside fracture recovery rather than fixing the break alone"
          }
        ],
        "commonMyths": [
          {
            "myth": "Shrinking height and a hunched back are harmless normal signs of aging",
            "reality": "Progressive height loss and kyphosis commonly reflect stacked vertebral compression fractures—an urgent warning of severe skeletal fragility."
          }
        ]
      }
    },
    muscleStates: {
      "adaptive_remodeling": {
        "badge": "Adaptive",
        "title": "Adaptive Stimulus · Myofiber Remodeling & Supercompensation",
        "mechanismBrief": "Moderate mechanical load induces controlled micro-remodeling without excessive microvascular leakage. Solid hydration and electrolyte reserves keep spinal motor control calm, enabling full supercompensation within 1–2 days.",
        "symptoms": [
          "Mild post-session tightness or pleasant muscle fullness without sharp tenderness",
          "Unrestricted joint range of motion and comfortable daily movement",
          "Strength and readiness rebound smoothly within 24–48 h"
        ],
        "possibleConditions": [
          "Well-dosed progressive resistance or aerobic conditioning",
          "Productive myofibrillar adaptation and supercompensation window"
        ],
        "temporaryActions": [
          "Rehydrate and pair balanced protein with carbohydrates to fuel myofibrillar synthesis",
          "Prioritize 7–9 h of sleep to protect overnight tissue remodeling",
          "Keep weekly load progressions gradual (roughly 10–15% increments)"
        ],
        "redFlags": [
          "Sudden sharp tearing pain or an audible pop warrants stopping immediately",
          "Unexplained progressive unilateral swelling, warmth, or worsening focal tenderness needs evaluation"
        ],
        "principleToAction": [
          {
            "principle": "Controlled mechanical tension drives remodeling without runaway edema",
            "action": "Maintain steady progressive overload rather than chasing extreme soreness"
          },
          {
            "principle": "Balanced hydration preserves resting neuromuscular excitability",
            "action": "Routine hydration and warm-up keep cramp risk minimal"
          }
        ],
        "commonMyths": [
          {
            "myth": "No soreness the next day means the workout did nothing.",
            "reality": "Soreness tracks novel eccentric micro-disruption, not long-term strength or hypertrophy gains."
          }
        ]
      },
      "doms_microtear": {
        "badge": "DOMS",
        "title": "Eccentric Overload DOMS · Z-Line Microtear & 24–72 h Soreness",
        "mechanismBrief": "Unaccustomed or heavy eccentric tension causes Z-line streaming across stressed sarcomeres. Local macrophage cleanup and modest inflammatory exudate peak 24–72 h later, sensitizing free nerve endings.",
        "symptoms": [
          "Minimal pain right after exercise, rising sharply at 12–24 h and peaking around 48 h",
          "Deep aching stiffness, tenderness to pressure, and discomfort walking downstairs",
          "Temporary 15–30% dip in peak strength that resolves over 3–5 days"
        ],
        "possibleConditions": [
          "Classic Delayed-Onset Muscle Soreness (DOMS) after eccentric overload",
          "Mild Grade I overuse myofibrillar micro-injury"
        ],
        "temporaryActions": [
          "Use gentle active recovery (easy walking or light cycling) to support circulation",
          "Prioritize hydration, protein intake, and sleep; keep stretching mild rather than forced",
          "Defer heavy eccentric sets on the same muscle group until tenderness subsides"
        ],
        "redFlags": [
          "Dark tea- or cola-colored urine or sharp drop in urine output (urgent evaluation for rhabdomyolysis)",
          "Soreness worsening past 5–7 days or severe rock-hard swelling with distal numbness"
        ],
        "principleToAction": [
          {
            "principle": "24–72 h soreness comes from Z-line repair inflammation, not retained lactic acid",
            "action": "Skip aggressive deep pummeling meant to 'flush lactate'; choose gentle movement and rest"
          },
          {
            "principle": "The Repeated Bout Effect rapidly fortifies sarcomeres against future eccentric shear",
            "action": "Re-introduce the movement progressively after recovery—subsequent bouts will hurt far less"
          }
        ],
        "commonMyths": [
          {
            "myth": "Next-day soreness is trapped lactic acid that must be smashed out with deep massage.",
            "reality": "Blood lactate normalizes within ~1 hour post-exercise; brutal pressure on micro-torn fibers can worsen capillary seepage."
          }
        ]
      },
      "neurogenic_cramp": {
        "badge": "Cramp Risk",
        "title": "Fatigue & Dehydration Imbalance · NMJ High-Frequency Painful Cramp",
        "mechanismBrief": "Fluid-electrolyte depletion combined with neuromuscular fatigue amplifies spindle (Ia) excitation while blunting Golgi tendon organ (Ib) inhibition, unleashing sustained alpha-motor bursts at the NMJ.",
        "symptoms": [
          "Sudden knotting spasm in the calf, hamstring, or foot arch with a palpable hard ridge",
          "Involuntary joint lock (e.g., plantarflexed foot) lasting seconds to minutes",
          "Lingering focal tightness or tenderness for hours to 1–2 days afterward"
        ],
        "possibleConditions": [
          "Exercise-Associated Muscle Cramp (EAMC)",
          "Dehydration- or fatigue-related nocturnal calf cramping"
        ],
        "temporaryActions": [
          "Stop immediately and apply a slow, gentle 20–30 s static stretch opposing the cramped muscle (e.g., slow ankle dorsiflexion for calf cramp)",
          "Once released, sip fluids containing balanced sodium and potassium electrolytes",
          "Warm and relax the area gently while reviewing training load and sleep debt"
        ],
        "redFlags": [
          "Dizziness, nausea, confusion, or high body temperature (seek urgent care for heat illness or severe electrolyte disturbance)",
          "Frequent unexplained cramps or persistent unilateral calf swelling, redness, and warmth"
        ],
        "principleToAction": [
          {
            "principle": "Slow passive lengthening loads the Golgi tendon organ and reinstates Ib spinal inhibition",
            "action": "Breathe steadily and stretch slowly rather than shaking or forcing the cramped limb"
          },
          {
            "principle": "Dehydration plus local fatigue lowers the alpha-motor firing threshold",
            "action": "Pace hydration and electrolytes across prolonged hot sessions and avoid abrupt exhaustion spikes"
          }
        ],
        "commonMyths": [
          {
            "myth": "All muscle cramps are caused by calcium deficiency.",
            "reality": "Exercise and fatigue cramps are far more strongly driven by altered spinal reflex control, dehydration, and sodium-potassium shifts."
          }
        ]
      },
      "acute_sprain_hematoma": {
        "badge": "Urgent",
        "title": "Acute Sprain/Strain Worsened by Early Heat or Rubbing · Edema Escalation",
        "mechanismBrief": "High shear tearing compounded by heat packs, vigorous rubbing, alcohol liniments, or forced stretching within 24–48 h dilates ruptured capillaries and breaks nascent clots, multiplying hematoma and prolonging recovery.",
        "symptoms": [
          "Pronounced focal swelling, tight glossy skin, and rapidly spreading bruising",
          "Throbbing pain at rest with marked loss of weight-bearing or active contraction",
          "Swelling and pain noticeably worsen the day after heat or vigorous massage"
        ],
        "possibleConditions": [
          "Grade II–III acute muscle strain or ligament sprain with local hematoma",
          "Secondary microvascular re-bleeding aggravated by early heat or deep rubbing"
        ],
        "temporaryActions": [
          "Stop all heat packs, alcohol rubs, deep kneading, and forced range-of-motion tests immediately",
          "Follow acute PEACE: Protect the tissue (P), gently Elevate above heart level (E), and apply comfortable non-constricting Compression (C)",
          "Avoid forcing weight-bearing or aggressive manipulation; arrange prompt orthopedic or sports-medicine evaluation"
        ],
        "redFlags": [
          "Audible snap/pop at injury, joint instability, complete inability to bear weight, or a palpable defect in the muscle belly",
          "Extreme tense swelling with distal numbness, pallor, or cold toes/fingers (urgent evaluation for compartment syndrome or neurovascular compromise)",
          "Visible deformity or focal bony tenderness requiring imaging to rule out fracture or complete rupture"
        ],
        "principleToAction": [
          {
            "principle": "Early torn capillaries need stable fibrin clotting; heat and kneading reopen vessels",
            "action": "Guard the first 48 h with protection, elevation, and gentle compression—never try to 'rub out' fresh swelling"
          },
          {
            "principle": "Subacute LOVE introduces pain-guided progressive load to align healing collagen",
            "action": "Once severe rupture is excluded and swelling settles, rebuild mobility and load gradually under clinical guidance"
          }
        ],
        "commonMyths": [
          {
            "myth": "The more swollen a fresh sprain is, the harder you should rub it with hot liniment to disperse the bruise.",
            "reality": "Early deep rubbing and heat dilate broken microvessels and shear fresh fibrin plugs, turning mild seepage into an extensive hematoma."
          }
        ]
      }
    },
};
