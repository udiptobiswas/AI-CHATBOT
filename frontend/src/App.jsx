import { useState, useRef, useEffect } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────
const BACKEND_URL = "http://127.0.0.1:8000";

const KNOWN_MEDICINES = [
  "paracetamol","ibuprofen","aspirin","amoxicillin","cetirizine","metformin",
  "insulin","antibiotic","inhaler","vitamin","azithromycin","dolo","crocin",
  "combiflam","montair","pantoprazole","omeprazole","atorvastatin","lisinopril",
  "doxycycline","hydroxychloroquine","remdesivir","prednisone","prednisolone",
  "salbutamol","levocetirizine","fexofenadine","loratadine","ranitidine",
  "domperidone","ondansetron","metronidazole","ciprofloxacin","fluconazole",
  "clonazepam","alprazolam","sertraline","escitalopram","melatonin","zinc","calcium",
];

const BODY_PARTS = [
  "nose","nasal","ear","eye","eyes","throat","chest","stomach","abdomen","belly",
  "back","neck","shoulder","knee","leg","foot","feet","ankle","wrist","elbow","hip",
  "head","temple","forehead","jaw","tooth","teeth","gum","tongue","lip","skin",
  "arm","hand","finger","toe","heel","calf","thigh","groin","spine","rib","pelvis",
  "heart","lung","kidney","liver","bladder","bowel","muscle","joint","bone",
];

const PAIN_WORDS = [
  "pain","ache","aching","hurts","hurting","sore","soreness","tender",
  "throbbing","stabbing","burning","stinging","cramping","cramp","spasm","pressure",
  "tightness","tight","stiff","stiffness","swollen","swelling","inflamed",
  "numb","numbness","tingling","itching","itchy","irritation","discomfort",
  "bleeding","bleed","bruise","bruising","injury","broken","fractured","is aching",
  "is hurting","is burning","is swollen","is painful","is sore","is numb",
];

const SYMPTOM_KEYWORDS = [
  "headache","migraine","dizziness","vertigo","lightheadedness","fainting","blackout",
  "confusion","memory loss","forgetfulness","seizure","tremor","shaking",
  "numbness","tingling","brain fog","blurred vision","double vision",
  "nose pain","nose ache","nose aching","nasal pain","nosebleed","nose bleed",
  "blocked nose","stuffy nose","runny nose","nose congestion","nose pressure",
  "nose hurts","sinusitis","sinus pain","sinus pressure","sinus congestion",
  "post nasal drip","sneezing","loss of smell",
  "ear pain","earache","ear ache","ear hurts","ear infection","ear ringing","tinnitus",
  "hearing loss","blocked ear","ear discharge","ear pressure","ear popping",
  "eye pain","eye ache","eye hurts","blurry vision","itchy eyes","red eyes",
  "watery eyes","dry eyes","eye discharge","eye swelling","eye infection",
  "conjunctivitis","pink eye","sensitivity to light","photophobia","vision problem",
  "sore throat","throat pain","throat ache","difficulty swallowing","mouth ulcer",
  "toothache","tooth pain","gum pain","gum bleeding","bad breath","dry mouth",
  "mouth pain","jaw pain","tonsil pain","tonsillitis","hoarse voice","hoarseness",
  "loss of taste","metallic taste",
  "chest pain","chest tightness","chest pressure","chest heaviness","breathlessness",
  "shortness of breath","difficulty breathing","wheezing","cough","dry cough",
  "wet cough","productive cough","coughing blood","palpitations","irregular heartbeat",
  "fast heartbeat","heart racing","rapid heart rate",
  "stomach pain","stomach ache","stomach cramps","abdominal pain","belly pain",
  "bloating","indigestion","constipation","diarrhea","loose motion","loose stools",
  "acidity","heartburn","acid reflux","gas","nausea","vomiting","burping","belching",
  "loss of appetite","difficulty eating","blood in stool","black stool","rectal pain",
  "back pain","lower back pain","upper back pain","neck pain","neck stiffness",
  "spine pain","tailbone pain","slipped disc",
  "joint pain","knee pain","shoulder pain","hip pain","elbow pain","wrist pain",
  "ankle pain","muscle pain","muscle cramps","muscle weakness","body ache","body pain",
  "stiffness","arthritis",
  "rash","itching","skin itching","hives","eczema","acne","boil","abscess",
  "wound","cut","bruise","burning skin","skin peeling","dry skin","skin irritation",
  "burning urination","painful urination","frequent urination","blood in urine",
  "urinary tract infection","uti","kidney pain","groin pain","pelvic pain",
  "menstrual pain","period pain","irregular periods","heavy bleeding","vaginal discharge",
  "fever","high temperature","chills","cold","flu","fatigue","tiredness","weakness",
  "exhaustion","lethargy","poor sleep","insomnia","sleep problem","stress","anxiety",
  "depression","mood swings","irritability","panic attack","weight loss","weight gain",
  "dehydration","sweating","night sweats","hot flashes","swollen lymph nodes",
  "hair loss","jaundice","yellow skin","pale skin","dark urine",
  "allergic reaction","allergy","swollen face","swollen lips","swollen tongue","anaphylaxis",
];

const FREQ_KEYWORDS = {
  "once daily":"Once daily","once a day":"Once daily",
  "twice daily":"Twice daily","twice a day":"Twice daily","bd":"Twice daily",
  "three times":"Three times daily","thrice":"Three times daily","tds":"Three times daily",
  "four times":"Four times daily","qid":"Four times daily",
  "every 4 hours":"Every 4 hours","every 6 hours":"Every 6 hours",
  "every 8 hours":"Every 8 hours","as needed":"As needed","sos":"As needed",
};

const QUICK_PROMPTS = [
  "I have a headache",
  "I started taking Dolo 650",
  "I feel feverish",
  "What meds am I on?",
];

// ─── Per-symptom knowledge base ───────────────────────────────────────────────
const SYMPTOM_INSIGHTS = {
  headache: {
    icon: "🧠",
    causes: [
      "Tension from stress or poor posture",
      "Dehydration or skipped meals",
      "Eye strain from screens",
      "Sinus pressure or congestion",
      "Poor or disrupted sleep",
    ],
    precautions: [
      "Drink at least 8 glasses of water daily",
      "Take a 5-min screen break every hour",
      "Avoid bright lights if sensitive",
      "Don't skip meals — low blood sugar triggers headaches",
    ],
    wellness: [
      "Apply a cold or warm compress to forehead or neck",
      "Gentle neck and shoulder stretches can release tension",
      "Rest in a quiet, dim room for 15–20 min",
    ],
    seeDoctor: [
      "Sudden severe headache unlike any before ('thunderclap')",
      "Headache with fever, stiff neck, or confusion",
      "Pain that worsens progressively over days",
      "Associated vision changes or neurological symptoms",
    ],
  },
  migraine: {
    icon: "⚡",
    causes: [
      "Hormonal fluctuations",
      "Bright lights, loud sounds, or strong smells",
      "Skipping meals or poor sleep",
      "Caffeine withdrawal",
      "Stress or anxiety",
    ],
    precautions: [
      "Identify and track personal triggers in a diary",
      "Maintain consistent meal and sleep schedules",
      "Wear blue-light blocking glasses for screens",
      "Limit caffeine intake and avoid abrupt withdrawal",
    ],
    wellness: [
      "Rest in a dark, quiet room at the first sign of aura",
      "Apply a cold pack to the forehead or temples",
      "Stay well-hydrated throughout the day",
    ],
    seeDoctor: [
      "Migraines lasting more than 72 hours",
      "New neurological symptoms (weakness, slurred speech)",
      "Increasing frequency or severity over time",
      "First migraine ever, especially after age 50",
    ],
  },
  fever: {
    icon: "🌡️",
    causes: [
      "Viral or bacterial infection",
      "Immune system response to illness",
      "Inflammation or overheating",
      "Post-vaccination reaction",
    ],
    precautions: [
      "Wash hands frequently to prevent spreading infection",
      "Stay isolated from vulnerable people if contagious",
      "Monitor temperature every few hours",
      "Avoid bundling up — allow heat to dissipate",
    ],
    wellness: [
      "Stay hydrated with water, coconut water, or clear broth",
      "Rest as much as possible to allow immune response",
      "Use a cool damp cloth on forehead or wrists",
    ],
    seeDoctor: [
      "Temperature above 39.5°C (103°F) in adults",
      "Fever persisting more than 3 days",
      "Accompanied by rash, stiff neck, or difficulty breathing",
      "Fever in infants under 3 months — seek care immediately",
    ],
  },
  fatigue: {
    icon: "😔",
    causes: [
      "Poor sleep quality or quantity",
      "Iron, B12, or Vitamin D deficiency",
      "Chronic stress or anxiety",
      "Sedentary lifestyle",
      "Dehydration or poor nutrition",
    ],
    precautions: [
      "Aim for 7–9 hours of uninterrupted sleep nightly",
      "Eat iron-rich foods: leafy greens, lentils, lean meat",
      "Stay hydrated — even mild dehydration causes fatigue",
      "Limit alcohol, which disrupts sleep architecture",
    ],
    wellness: [
      "A 10–20 min power nap can restore alertness without grogginess",
      "Spend time outdoors; natural light regulates your energy clock",
      "Gentle exercise (a walk) often reduces fatigue better than rest",
    ],
    seeDoctor: [
      "Fatigue persisting more than 2 weeks without clear cause",
      "Accompanied by unexplained weight loss or night sweats",
      "Extreme fatigue that prevents normal daily activity",
      "Associated with shortness of breath or chest tightness",
    ],
  },
  stress: {
    icon: "🔋",
    causes: [
      "Work or academic pressure",
      "Relationship or financial concerns",
      "Lack of personal downtime",
      "Poor work-life boundaries",
      "Overthinking and rumination",
    ],
    precautions: [
      "Set firm boundaries around work hours and availability",
      "Schedule regular breaks and enjoyable activities",
      "Reduce news and social media consumption",
      "Talk to a trusted friend, family member, or counsellor",
    ],
    wellness: [
      "5-min diaphragmatic breathing: inhale 4s, hold 4s, exhale 6s",
      "A daily 20-min walk significantly reduces cortisol levels",
      "Journaling for 10 min before bed helps offload mental load",
    ],
    seeDoctor: [
      "Stress causing physical symptoms: chest pain, palpitations",
      "Affecting sleep, appetite, or concentration for weeks",
      "Feeling unable to cope or overwhelmed persistently",
      "Experiencing panic attacks",
    ],
  },
  anxiety: {
    icon: "💭",
    causes: [
      "Chronic stress or unresolved worry",
      "Sleep deprivation amplifying threat response",
      "Caffeine or stimulant overuse",
      "Overthinking and catastrophising patterns",
      "Nutritional imbalances (B vitamins, magnesium)",
    ],
    precautions: [
      "Limit caffeine — it directly elevates anxiety hormones",
      "Maintain a structured daily routine for predictability",
      "Avoid avoidance: gently facing fears reduces them over time",
      "Practice regular mindfulness meditation (even 5 min helps)",
    ],
    wellness: [
      "Grounding: name 5 things you see, 4 you hear, 3 you touch",
      "Cold water on your face activates the diving reflex — calming",
      "Progressive muscle relaxation: tense then release each muscle group",
    ],
    seeDoctor: [
      "Anxiety interfering with work, relationships, or daily life",
      "Panic attacks occurring frequently",
      "Using alcohol or substances to manage anxiety",
      "Persistent anxiety despite self-care efforts",
    ],
  },
  insomnia: {
    icon: "🌙",
    causes: [
      "Irregular sleep-wake schedule",
      "Stress or anxiety keeping the mind active",
      "Caffeine or alcohol disrupting sleep stages",
      "Blue light exposure before bed suppressing melatonin",
      "Uncomfortable sleep environment",
    ],
    precautions: [
      "Set a consistent bedtime and wake time — even on weekends",
      "Avoid screens at least 60 min before bed",
      "Cut caffeine after 2 PM; alcohol is a sleep disruptor too",
      "Make your bedroom cool (18–20°C), dark, and quiet",
    ],
    wellness: [
      "Progressive muscle relaxation is highly effective for sleep onset",
      "4-7-8 breathing: inhale 4s, hold 7s, exhale 8s — repeat 4 times",
      "Reserve your bed for sleep only — no screens or work in bed",
    ],
    seeDoctor: [
      "Insomnia lasting more than 3 weeks",
      "Daytime functioning significantly impaired",
      "Gasping, snoring, or stopping breathing during sleep",
      "Sleepwalking or other parasomnia behaviours",
    ],
  },
  cough: {
    icon: "💨",
    causes: [
      "Viral upper respiratory infection",
      "Allergies or post-nasal drip",
      "Acid reflux (GERD) irritating throat",
      "Dry indoor air or environmental irritants",
      "Asthma or reactive airway disease",
    ],
    precautions: [
      "Stay well-hydrated to soothe and thin mucus",
      "Use a humidifier if indoor air is dry",
      "Avoid smoke, strong perfumes, and dust",
      "Wash hands frequently to avoid respiratory infections",
    ],
    wellness: [
      "Warm honey-lemon water soothes the throat and has mild antimicrobial effects",
      "Steam inhalation (head over hot water, towel draped) helps clear airways",
      "Elevate your head slightly when sleeping to reduce post-nasal drip",
    ],
    seeDoctor: [
      "Cough persisting more than 3 weeks",
      "Coughing up blood or discoloured mucus",
      "Associated with shortness of breath or wheezing",
      "High fever alongside the cough",
    ],
  },
  "sore throat": {
    icon: "🫦",
    causes: [
      "Viral infection (cold, flu)",
      "Bacterial infection (strep throat)",
      "Dry air or mouth-breathing at night",
      "Acid reflux irritating the throat",
      "Allergens or irritants",
    ],
    precautions: [
      "Rest your voice — avoid speaking loudly or for extended periods",
      "Stay hydrated; avoid cold or icy drinks",
      "Avoid smoking and secondhand smoke",
      "Replace your toothbrush after recovery to prevent reinfection",
    ],
    wellness: [
      "Warm salt-water gargle (1/4 tsp salt in 240ml water) reduces inflammation",
      "Herbal teas with honey and ginger provide relief and mild antibacterial effect",
      "Cool mist humidifier adds moisture that eases throat irritation",
    ],
    seeDoctor: [
      "Difficulty swallowing or breathing",
      "Severe pain or throat swelling visibly closing the airway",
      "White patches or pus on tonsils (possible strep)",
      "Symptoms lasting more than a week",
    ],
  },
  "stomach pain": {
    icon: "🫁",
    causes: [
      "Indigestion, gas, or bloating",
      "Eating too quickly or too much",
      "Food intolerance or sensitivity",
      "Stress-related gut upset (gut-brain axis)",
      "Constipation or irregular bowel habits",
    ],
    precautions: [
      "Eat slowly and chew thoroughly — take at least 20 min per meal",
      "Identify and limit trigger foods (dairy, gluten, spicy, oily)",
      "Stay hydrated; drink water between meals, not during",
      "Regular exercise promotes healthy gut motility",
    ],
    wellness: [
      "Peppermint or ginger tea relaxes gut spasms and reduces nausea",
      "Gentle clockwise abdominal massage aids digestion",
      "Applying a warm compress to the abdomen eases cramps",
    ],
    seeDoctor: [
      "Severe or sudden onset of abdominal pain",
      "Pain accompanied by fever, vomiting, or bloody stools",
      "Unexplained weight loss with ongoing stomach pain",
      "Pain that wakes you from sleep",
    ],
  },
  nausea: {
    icon: "🌀",
    causes: [
      "Motion sickness or inner ear disturbance",
      "Overeating, eating too fast, or greasy foods",
      "Viral gastroenteritis ('stomach flu')",
      "Medication side effects",
      "Anxiety or emotional stress",
    ],
    precautions: [
      "Eat small, frequent meals rather than large ones",
      "Avoid greasy, spicy, or strongly scented foods",
      "Sip fluids slowly — small amounts frequently rather than gulping",
      "Rest upright after eating; avoid lying flat immediately",
    ],
    wellness: [
      "Ginger (tea, chews, or capsules) has strong evidence for nausea relief",
      "Acupressure at the P6 point (inside wrist, 3 fingers below) can help",
      "Fresh air and a cool environment often reduce the urge to vomit",
    ],
    seeDoctor: [
      "Nausea and vomiting lasting more than 24 hours",
      "Signs of dehydration: dark urine, dizziness, dry mouth",
      "Blood in vomit or vomit resembling coffee grounds",
      "Accompanied by severe abdominal or chest pain",
    ],
  },
  "back pain": {
    icon: "🦴",
    causes: [
      "Poor posture while sitting or standing",
      "Prolonged sedentary behaviour",
      "Muscle strain or sudden exertion",
      "Weak core muscles providing insufficient spinal support",
      "Stress causing muscle tension",
    ],
    precautions: [
      "Maintain lumbar support while seated; don't slouch",
      "Take a standing or walking break every 45–60 min",
      "Strengthen core muscles with exercises like planks and bridges",
      "Lift heavy objects by squatting, not bending at the waist",
    ],
    wellness: [
      "Cat-cow stretches and child's pose can relieve tension in minutes",
      "Alternate between ice (first 48h) and heat (after) for acute pain",
      "A medium-firm mattress significantly reduces chronic back pain",
    ],
    seeDoctor: [
      "Pain radiating down the leg (possible nerve compression)",
      "Numbness, tingling, or weakness in legs",
      "Bladder or bowel changes alongside back pain — seek urgent care",
      "Pain following a fall, accident, or impact",
    ],
  },
  dizziness: {
    icon: "🔄",
    causes: [
      "Dehydration or low blood pressure",
      "Low blood sugar from missed meals",
      "Sudden posture change (orthostatic hypotension)",
      "Inner ear disturbance",
      "Anaemia or low iron",
    ],
    precautions: [
      "Rise slowly from sitting or lying — give your body time to adjust",
      "Drink water consistently; don't wait until thirsty",
      "Eat regular meals to maintain stable blood sugar",
      "Avoid prolonged standing in heat",
    ],
    wellness: [
      "Sit or lie down immediately when dizziness strikes",
      "Focus on a fixed point — it helps your brain recalibrate balance",
      "A light snack (banana, nuts) often resolves blood sugar dips quickly",
    ],
    seeDoctor: [
      "Sudden severe vertigo or dizziness (room spinning violently)",
      "Accompanied by hearing loss, tinnitus, or ear fullness (Menière's)",
      "Dizziness with headache, vision changes, or difficulty walking",
      "Fainting or loss of consciousness",
    ],
  },
  "chest pain": {
    icon: "❤️",
    causes: [
      "Acid reflux or heartburn (most common cause)",
      "Muscle strain from coughing or exercise",
      "Anxiety or panic attack",
      "Pleuritis (inflammation of lung lining)",
      "⚠️ Cardiac causes require urgent evaluation",
    ],
    precautions: [
      "Avoid large, heavy meals that trigger reflux",
      "Manage stress — anxiety chest pain is very common",
      "Don't ignore chest pain; always err on the side of caution",
      "Avoid strenuous activity until a cause is determined",
    ],
    wellness: [
      "Track when it occurs — position, meals, stress, activity",
      "Antacids can confirm if acid reflux is the cause",
      "Slow deep breathing helps anxiety-related chest tightness",
    ],
    seeDoctor: [
      "Any chest pain — please rule out cardiac causes first",
      "Pain radiating to arm, jaw, neck, or back",
      "Accompanied by sweating, nausea, or shortness of breath",
      "Sudden severe chest pain — call emergency services immediately",
    ],
  },
  "body ache": {
    icon: "💪",
    causes: [
      "Viral illness (flu, COVID-19, cold)",
      "Overexertion or intense exercise",
      "Dehydration causing lactic acid buildup",
      "Poor quality sleep",
      "Systemic inflammation",
    ],
    precautions: [
      "Warm up before and cool down after any exercise",
      "Stay adequately hydrated, especially during physical activity",
      "Prioritise sleep — recovery happens during deep sleep",
      "Don't push through severe fatigue; rest is productive",
    ],
    wellness: [
      "Warm Epsom salt baths (magnesium absorbs through skin) reduce aches",
      "Gentle stretching and foam rolling improve circulation",
      "Turmeric-based foods or drinks have anti-inflammatory properties",
    ],
    seeDoctor: [
      "Body aches lasting more than 5 days without improvement",
      "Associated with high fever or swollen lymph nodes",
      "Muscle weakness rather than just soreness",
      "Joint swelling alongside muscle pain",
    ],
  },
  "joint pain": {
    icon: "🦵",
    causes: [
      "Overuse or repetitive strain",
      "Inflammatory conditions (arthritis, gout)",
      "Vitamin D or calcium deficiency",
      "Dehydration reducing joint lubrication",
      "Age-related cartilage wear",
    ],
    precautions: [
      "Maintain a healthy weight to reduce load on weight-bearing joints",
      "Engage in low-impact exercise: swimming, cycling, yoga",
      "Ensure adequate Vitamin D through sunlight or supplementation",
      "Stay hydrated — cartilage is 60–80% water",
    ],
    wellness: [
      "Warm compresses before activity ease stiffness",
      "Cold packs after activity reduce inflammation",
      "Omega-3 fatty acids (fish, flaxseed, walnuts) have anti-inflammatory effects",
    ],
    seeDoctor: [
      "Sudden severe joint pain or swelling",
      "Redness and warmth over the joint (possible infection or gout)",
      "Joint pain with fever or feeling unwell",
      "Progressive worsening affecting daily function",
    ],
  },
  acidity: {
    icon: "🔥",
    causes: [
      "Spicy, fatty, or fried foods",
      "Eating too quickly or large meals",
      "Lying down soon after eating",
      "Caffeine, alcohol, and carbonated drinks",
      "Stress increasing stomach acid production",
    ],
    precautions: [
      "Eat slowly; smaller and more frequent meals",
      "Wait at least 2–3 hours after eating before lying down",
      "Avoid trigger foods: spicy, fried, tomato-based, chocolate",
      "Elevate the head of your bed 15–20 cm if nighttime reflux occurs",
    ],
    wellness: [
      "A glass of cold milk provides temporary neutralisation",
      "Chew fennel seeds after meals — natural carminative",
      "Banana and melon are alkaline fruits that help neutralise acid",
    ],
    seeDoctor: [
      "Acid reflux occurring more than twice a week consistently",
      "Difficulty swallowing or food feeling stuck",
      "Unexplained weight loss with heartburn",
      "Vomiting blood or black tarry stools",
    ],
  },
  "runny nose": {
    icon: "🤧",
    causes: [
      "Common cold or flu virus",
      "Seasonal or perennial allergies",
      "Sinus infection (sinusitis)",
      "Cold or dry air irritating nasal lining",
      "Non-allergic rhinitis",
    ],
    precautions: [
      "Avoid known allergens (pollen, dust, pet dander)",
      "Wash hands frequently to prevent viral spread",
      "Keep indoor air humidified during dry seasons",
      "Change pillowcases frequently to reduce allergen exposure",
    ],
    wellness: [
      "Saline nasal rinse (neti pot or spray) clears mucus safely",
      "Steam inhalation with menthol opens nasal passages",
      "Staying well-hydrated thins mucus and aids drainage",
    ],
    seeDoctor: [
      "Coloured or bloody nasal discharge lasting more than 10 days",
      "Severe facial pain or pressure (sinusitis signs)",
      "High fever accompanying nasal symptoms",
      "Symptoms that don't improve or keep recurring",
    ],
  },
};

const DEFAULT_INSIGHTS = {
  icon: "🩺",
  causes: [
    "Various environmental or lifestyle factors",
    "Stress or accumulated fatigue",
    "Nutritional imbalances",
    "Underlying health changes",
  ],
  precautions: [
    "Maintain a balanced, whole-food diet",
    "Get 7–9 hours of quality sleep each night",
    "Stay hydrated — aim for 2–3 litres of water daily",
    "Manage stress through regular movement and relaxation",
  ],
  wellness: [
    "Track when symptoms occur to identify patterns",
    "Note any foods, activities, or situations that correlate",
    "A symptom diary is invaluable for your doctor",
  ],
  seeDoctor: [
    "Symptoms persisting beyond 2 weeks without improvement",
    "Any sudden severe or unusual symptom",
    "Symptoms affecting your ability to work or function",
  ],
};

function getInsightForSymptom(label) {
  const lower = label.toLowerCase();
  const key = Object.keys(SYMPTOM_INSIGHTS).find(
    (k) => lower.includes(k) || k.includes(lower)
  );
  return key ? { ...SYMPTOM_INSIGHTS[key] } : { ...DEFAULT_INSIGHTS };
}

// ─── Section style config ─────────────────────────────────────────────────────
const SECTION_STYLES = {
  causes: {
    border: "1px solid rgba(239,68,68,0.25)",
    bg: "rgba(239,68,68,0.07)",
    dot: "#ef4444",
    label: "#f87171",
    iconClass: "ti-flask",
    title: "Possible Causes",
  },
  precautions: {
    border: "1px solid rgba(56,189,248,0.25)",
    bg: "rgba(56,189,248,0.07)",
    dot: "#38bdf8",
    label: "#7dd3fc",
    iconClass: "ti-shield-check",
    title: "Precautions",
  },
  wellness: {
    border: "1px solid rgba(167,139,250,0.25)",
    bg: "rgba(167,139,250,0.07)",
    dot: "#a78bfa",
    label: "#c4b5fd",
    iconClass: "ti-leaf",
    title: "Wellness Tips",
  },
  seeDoctor: {
    border: "1px solid rgba(251,191,36,0.25)",
    bg: "rgba(251,191,36,0.07)",
    dot: "#fbbf24",
    label: "#fde68a",
    iconClass: "ti-stethoscope",
    title: "When to See a Doctor",
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function todayStr() {
  return new Date().toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
}

function daysBetween(dateStr) {
  try { return Math.floor((new Date() - new Date(dateStr)) / 86400000); }
  catch { return 0; }
}

function detectFrequency(text) {
  const lower = text.toLowerCase();
  for (const [k, v] of Object.entries(FREQ_KEYWORDS)) if (lower.includes(k)) return v;
  return "As needed";
}

function detectDosage(text, medName) {
  const patterns = [
    new RegExp(`${medName}\\s*(\\d+\\s*mg)`, "i"),
    new RegExp(`(\\d+\\s*mg)\\s*${medName}`, "i"),
    /(\d+\s*mg)/i, /(\d+\s*mcg)/i, /(\d+\s*ml)/i,
  ];
  for (const p of patterns) { const m = text.match(p); if (m) return m[1].replace(/\s/g, ""); }
  return "";
}

function detectReason(text) {
  const map = {
    "fever":"Fever","cold":"Cold/Flu","flu":"Flu","cough":"Cough","pain":"Pain relief",
    "headache":"Headache","anxiety":"Anxiety","sleep":"Sleep aid","infection":"Infection",
    "blood pressure":"Blood pressure","sugar":"Blood sugar","diabetes":"Diabetes",
  };
  const lower = text.toLowerCase();
  for (const [k, v] of Object.entries(map)) if (lower.includes(k)) return v;
  return "";
}

function extractMedications(text) {
  const lower = text.toLowerCase();
  const found = new Set();
  KNOWN_MEDICINES.forEach(med => { if (lower.includes(med)) found.add(med); });
  const cp = /(?:taking|prescribed|on|started|using|took|take|given|give me)\s+([A-Za-z][A-Za-z0-9\s-]{1,30}?)(?:\s+\d+\s*mg|\s+tablet|\s+pill|[,.]|$)/gi;
  let m;
  while ((m = cp.exec(text)) !== null) {
    const c = m[1].trim();
    if (c.length > 1 && !/^(a|an|the|some|my|for|to|it|that)$/i.test(c)) found.add(c.toLowerCase());
  }
  const mp = /([A-Za-z]{3,})\s*\d+\s*mg/gi;
  while ((m = mp.exec(text)) !== null) found.add(m[1].trim().toLowerCase());
  return [...found];
}

function groupByDate(records) {
  return records.reduce((acc, r) => {
    if (!acc[r.date]) acc[r.date] = [];
    acc[r.date].push(r);
    return acc;
  }, {});
}

function deriveCommonPrecautions(symptoms) {
  const precautionCount = {};
  symptoms.forEach((s) => {
    const insight = getInsightForSymptom(s.label);
    insight.precautions.forEach((p) => {
      precautionCount[p] = (precautionCount[p] || 0) + 1;
    });
  });
  const sorted = Object.entries(precautionCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([p]) => p);
  const universal = [
    "Drink at least 8 glasses of water daily",
    "Prioritise 7–9 hours of quality sleep",
    "Take a short walk outdoors each day",
    "Avoid alcohol and excessive caffeine while symptomatic",
  ];
  return [...new Set([...sorted, ...universal])].slice(0, 6);
}

// ─── Markdown renderer ────────────────────────────────────────────────────────
function SimpleMarkdown({ text }) {
  if (!text) return null;
  return (
    <div style={{ lineHeight: "1.75", fontSize: 14 }}>
      {text.split("\n").map((line, i) => {
        if (!line.trim()) return <div key={i} style={{ height: 6 }} />;
        if (/^\*\*(.+)\*\*$/.test(line))
          return (
            <p key={i} style={{ margin: "0 0 6px", fontWeight: 700, color: "#f87171" }}>
              {line.slice(2, -2)}
            </p>
          );
        if (line.startsWith("• ") || line.startsWith("- "))
          return (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 5, alignItems: "flex-start" }}>
              <span style={{ color: "#38bdf8", fontWeight: 700, flexShrink: 0, marginTop: 1 }}>•</span>
              <span style={{ color: "#cbd5e1" }}>{renderInline(line.slice(2))}</span>
            </div>
          );
        return <p key={i} style={{ margin: "0 0 4px", color: "#cbd5e1" }}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith("**") && p.endsWith("**")
      ? <strong key={i} style={{ color: "#22d3ee" }}>{p.slice(2, -2)}</strong>
      : p
  );
}

// ─── InsightList ──────────────────────────────────────────────────────────────
function InsightList({ type, items }) {
  const s = SECTION_STYLES[type];
  return (
    <div style={{ background: s.bg, border: s.border, borderRadius: 12, overflow: "hidden" }}>
      <div style={{ padding: "8px 14px", borderBottom: s.border, display: "flex", alignItems: "center", gap: 7 }}>
        <span style={{ fontSize: 14, color: s.label }}>
          {type === "causes" ? "🔬" : type === "precautions" ? "🛡️" : type === "wellness" ? "🌿" : "🏥"}
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, color: s.label, textTransform: "uppercase", letterSpacing: ".06em" }}>
          {s.title}
        </span>
      </div>
      <div style={{ padding: "10px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
        {items.map((item, i) => (
          <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: s.dot, flexShrink: 0, marginTop: 5 }} />
            <span style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.6 }}>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Per-symptom expandable card ──────────────────────────────────────────────
function SymptomCard({ symptom }) {
  const [open, setOpen] = useState(false);
  const [aiText, setAiText] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const insight = getInsightForSymptom(symptom.label);

  const fetchAI = async (e) => {
    e.stopPropagation();
    if (aiText || aiLoading) return;
    setAiLoading(true);
    const prompt = `You are a wellness assistant. A person has the symptom: "${symptom.label}".

Give a short, practical wellness note in EXACTLY this format (no extra preamble):
• [Most important single precaution — 1 sentence]
• [Best home remedy or wellness action — 1 sentence]
• [One clear warning sign to see a doctor — 1 sentence]

Be specific, practical, and concise. Do NOT diagnose or recommend medications.`;
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 300,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const text = data.content?.map((c) => c.text || "").join("") || "• Could not load. Please try again.";
      setAiText(text);
    } catch {
      setAiText("• Could not connect. Check your network and try again.");
    }
    setAiLoading(false);
  };

  return (
    <div style={{
      background: open ? "#0d1b30" : "#0a1120",
      border: `1px solid ${open ? "#1e3a5f" : "#1a2744"}`,
      borderRadius: 16,
      overflow: "hidden",
      transition: "all .2s",
    }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          width: "100%", background: "none", border: "none",
          padding: "14px 18px", display: "flex", alignItems: "center",
          gap: 12, cursor: "pointer", textAlign: "left",
        }}
      >
        <div style={{
          width: 38, height: 38, borderRadius: 10, background: "#0c1f38",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, flexShrink: 0, border: "1px solid #1e3a5f",
        }}>
          {insight.icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#e2e8f0", textTransform: "capitalize" }}>
            {symptom.label}
          </div>
          <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>
            Logged {symptom.date}
            {symptom.resolved && (
              <span style={{
                marginLeft: 8, background: "#071d13", color: "#4ade80",
                fontSize: 10, padding: "1px 7px", borderRadius: 20, fontWeight: 700,
              }}>
                Resolved
              </span>
            )}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: symptom.resolved ? "#4ade80" : "#ef4444" }} />
          <span style={{
            fontSize: 16, color: "#475569",
            display: "inline-block",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform .25s",
          }}>▾</span>
        </div>
      </button>

      {open && (
        <div style={{ borderTop: "1px solid #1a2744", padding: "16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <InsightList type="causes" items={insight.causes} />
            <InsightList type="precautions" items={insight.precautions} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <InsightList type="wellness" items={insight.wellness} />
            <InsightList type="seeDoctor" items={insight.seeDoctor} />
          </div>

          {/* Per-symptom AI quick insight */}
          <div style={{
            background: "#070d1a", border: "1px solid #1a2744",
            borderRadius: 12, padding: "12px 14px",
          }}>
            <div style={{
              display: "flex", alignItems: "center",
              justifyContent: "space-between",
              marginBottom: aiText || aiLoading ? 10 : 0,
            }}>
              <span style={{ fontSize: 12, color: "#64748b", display: "flex", alignItems: "center", gap: 6 }}>
                ✨ AI quick insight for <em style={{ color: "#7dd3fc" }}>{symptom.label}</em>
              </span>
              {!aiText && (
                <button
                  onClick={fetchAI}
                  disabled={aiLoading}
                  style={{
                    background: aiLoading ? "#0e4f6b" : "#0891b2",
                    border: "none", color: "white", padding: "5px 12px",
                    borderRadius: 8, cursor: aiLoading ? "not-allowed" : "pointer",
                    fontSize: 11, fontWeight: 700, opacity: aiLoading ? 0.8 : 1,
                  }}
                >
                  {aiLoading ? "⏳ Loading..." : "Get AI tip"}
                </button>
              )}
            </div>
            {aiLoading && (
              <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
                {[0, 150, 300].map((d, i) => (
                  <div key={i} style={{
                    width: 6, height: 6, background: "#38bdf8", borderRadius: "50%",
                    animation: "bounce 1s infinite", animationDelay: `${d}ms`,
                  }} />
                ))}
              </div>
            )}
            {aiText && !aiLoading && (
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {aiText.split("\n").filter((l) => l.trim()).map((line, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                    <span style={{ color: "#38bdf8", fontWeight: 700, flexShrink: 0, marginTop: 1 }}>•</span>
                    <span style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.6 }}>
                      {line.replace(/^[•\-]\s*/, "")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Combined AI Analysis Panel ───────────────────────────────────────────────
function CombinedAIPanel({ activeSymptoms, activeMeds }) {
  const [aiText, setAiText] = useState(null);
  const [loading, setLoading] = useState(false);

  const runAnalysis = async () => {
    setLoading(true);
    setAiText(null);
    const symptomList = activeSymptoms.map((s) => s.label).join(", ");
    const medList = activeMeds.map((m) => `${m.medicine}${m.dosage ? " " + m.dosage : ""}`).join(", ") || "none";

    const prompt = `You are a wellness assistant. A patient has ALL of these active symptoms simultaneously: ${symptomList}. Current medications: ${medList}.

Analyse the COMBINATION of these symptoms together (not each one separately). Use EXACTLY this format:

**Pattern Recognition**
• [What pattern or syndrome these symptoms together suggest — 1–2 sentences, wellness framing only]

**Most Likely Shared Causes**
• [cause 1 applying to multiple symptoms]
• [cause 2]
• [cause 3]

**Smart Combined Precautions**
• [precaution targeting multiple symptoms at once]
• [precaution 2]
• [precaution 3]
• [precaution 4]

**Contextual Wellness Plan**
• [specific action for morning]
• [specific action for afternoon/evening]
• [dietary or hydration action]

**When to Seek Care**
• [specific warning combining these symptoms that would warrant a doctor visit]
• [second warning sign]

Rules: Do NOT diagnose. Do NOT name specific medications. Be concise — max 4 bullets per section. Focus on how the symptoms INTERACT.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 800,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const text = data.content?.map((c) => c.text || "").join("") || "Could not load analysis.";
      setAiText(text);
    } catch {
      setAiText("• Could not connect. Please check your network and try again.");
    }
    setLoading(false);
  };

  const parseSection = (text, name) => {
    if (!text) return [];
    const regex = new RegExp(`\\*\\*${name}\\*\\*([\\s\\S]*?)(?=\\*\\*|$)`);
    const match = text.match(regex);
    if (!match) return [];
    return match[1].trim().split("\n").map((l) => l.replace(/^[•\-]\s*/, "").trim()).filter(Boolean);
  };

  const parsePattern = (text) => {
    if (!text) return null;
    const regex = /\*\*Pattern Recognition\*\*([^\*]+)/;
    const match = text.match(regex);
    if (!match) return null;
    return match[1].trim().split("\n").map((l) => l.replace(/^[•\-]\s*/, "").trim()).filter(Boolean).join(" ");
  };

  const patternText = parsePattern(aiText);
  const sections = [
    { key: "Most Likely Shared Causes", type: "causes" },
    { key: "Smart Combined Precautions", type: "precautions" },
    { key: "Contextual Wellness Plan", type: "wellness" },
    { key: "When to Seek Care", type: "seeDoctor" },
  ];

  return (
    <div style={{ background: "#0d1526", border: "1px solid #1a2744", borderRadius: 16, overflow: "hidden" }}>
      <div style={{
        padding: "12px 18px", background: "#0a1120", borderBottom: "1px solid #1a2744",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 16 }}>🧩</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".05em" }}>
            Combined Symptom Analysis
          </span>
          <span style={{ background: "#0c4a6e", color: "#38bdf8", fontSize: 10, padding: "2px 8px", borderRadius: 20, fontWeight: 700 }}>
            AI Contextual Reasoning
          </span>
        </div>
        <button
          onClick={runAnalysis}
          disabled={loading || activeSymptoms.length < 2}
          style={{
            background: activeSymptoms.length < 2 ? "#1a2744" : loading ? "#0e4f6b" : aiText ? "#064e3b" : "#0891b2",
            border: "none",
            color: activeSymptoms.length < 2 ? "#334155" : "white",
            padding: "7px 16px", borderRadius: 10,
            cursor: loading || activeSymptoms.length < 2 ? "not-allowed" : "pointer",
            fontSize: 12, fontWeight: 700, transition: "all .2s",
          }}
        >
          {activeSymptoms.length < 2 ? "Need 2+ symptoms" : loading ? "⏳ Analysing..." : aiText ? "🔄 Re-Analyse" : "✨ Analyse Together"}
        </button>
      </div>
      <div style={{ padding: "18px" }}>
        {!aiText && !loading && (
          <div style={{ textAlign: "center", padding: "24px 0" }}>
            <div style={{ fontSize: 36, marginBottom: 10 }}>🧩</div>
            <p style={{ margin: "0 0 6px", fontSize: 14, color: "#475569", fontWeight: 600 }}>Contextual multi-symptom reasoning</p>
            <p style={{ margin: 0, fontSize: 12, color: "#334155", maxWidth: 360, marginInline: "auto", lineHeight: 1.7 }}>
              Analyse how your symptoms interact — shared causes, combined precautions, and a personalised wellness plan.
            </p>
          </div>
        )}
        {loading && (
          <div style={{ textAlign: "center", padding: "24px 0" }}>
            <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 12 }}>
              {[0, 150, 300].map((d, i) => (
                <div key={i} style={{ width: 8, height: 8, background: "#38bdf8", borderRadius: "50%", animation: "bounce 1s infinite", animationDelay: `${d}ms` }} />
              ))}
            </div>
            <p style={{ margin: 0, fontSize: 13, color: "#475569" }}>Reasoning across your symptoms...</p>
          </div>
        )}
        {aiText && !loading && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {patternText && (
              <div style={{
                background: "rgba(56,189,248,0.07)", border: "1px solid rgba(56,189,248,0.2)",
                borderRadius: 12, padding: "10px 14px",
              }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#38bdf8", marginBottom: 5, textTransform: "uppercase", letterSpacing: ".05em" }}>
                  📊 Pattern Recognised
                </div>
                <p style={{ margin: 0, fontSize: 13, color: "#cbd5e1", lineHeight: 1.6 }}>{patternText}</p>
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {sections.slice(0, 2).map((sec) => {
                const items = parseSection(aiText, sec.key);
                if (!items.length) return null;
                return <InsightList key={sec.key} type={sec.type} items={items} />;
              })}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {sections.slice(2).map((sec) => {
                const items = parseSection(aiText, sec.key);
                if (!items.length) return null;
                return <InsightList key={sec.key} type={sec.type} items={items} />;
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Health Insights Tab ──────────────────────────────────────────────────────
function HealthInsightsTab({ healthRecords, medications }) {
  const [showResolved, setShowResolved] = useState(false);

  const activeSymptoms = healthRecords.filter((r) => r.type === "symptom" && !r.resolved);
  const resolvedSymptoms = healthRecords.filter((r) => r.type === "symptom" && r.resolved);
  const activeMeds = medications.filter((m) => m.active);
  const displaySymptoms = showResolved ? [...activeSymptoms, ...resolvedSymptoms] : activeSymptoms;
  const commonPrecautions = deriveCommonPrecautions(activeSymptoms);

  return (
    <div style={{ flex: 1, overflowY: "auto", minHeight: 0, padding: "28px 32px", background: "#080f20" }}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>

        {/* Header */}
        <div style={{
          background: "linear-gradient(135deg, #0f2a1a, #071a2e)",
          border: "1px solid #1e4a30", borderRadius: 20, padding: "22px 28px", marginBottom: 24,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <span style={{ fontSize: 30 }}>🩺</span>
            <div>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#f1f5f9" }}>Health Insights</h2>
              <p style={{ margin: "3px 0 0", fontSize: 12, color: "#475569" }}>
                Expandable symptom cards · combined analysis · AI wellness suggestions
              </p>
            </div>
          </div>
          <div style={{ background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.2)", borderRadius: 10, padding: "8px 14px", marginTop: 10 }}>
            <span style={{ fontSize: 12, color: "#fbbf24" }}>
              ⚠️ General wellness information only. Always consult a qualified healthcare professional for medical advice.
            </span>
          </div>
        </div>

        {activeSymptoms.length === 0 && resolvedSymptoms.length === 0 ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: 16, textAlign: "center" }}>
            <div style={{ fontSize: 56 }}>🩺</div>
            <p style={{ fontSize: 16, margin: 0, color: "#475569", fontWeight: 600 }}>No symptoms to analyse yet</p>
            <p style={{ fontSize: 13, margin: 0, maxWidth: 340, lineHeight: 1.7, color: "#334155" }}>
              Mention how you're feeling in the Chat tab and your symptoms will appear here with detailed expandable insights.
            </p>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
              {[
                { label: "Active", value: activeSymptoms.length, color: "#f87171", bg: "#1c0a0a" },
                { label: "Resolved", value: resolvedSymptoms.length, color: "#4ade80", bg: "#071d13" },
                { label: "Active Meds", value: activeMeds.length, color: "#38bdf8", bg: "#071a2e" },
              ].map((s) => (
                <div key={s.label} style={{ flex: 1, minWidth: 100, background: s.bg, border: `1px solid ${s.color}33`, borderRadius: 12, padding: "12px 14px" }}>
                  <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Smart common precautions */}
            {activeSymptoms.length > 0 && commonPrecautions.length > 0 && (
              <div style={{
                background: "rgba(56,189,248,0.05)", border: "1px solid rgba(56,189,248,0.18)",
                borderRadius: 16, padding: "14px 18px", marginBottom: 20,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <span style={{ fontSize: 15 }}>🛡️</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#38bdf8", textTransform: "uppercase", letterSpacing: ".05em" }}>
                    Smart Common Precautions
                  </span>
                  <span style={{ fontSize: 11, color: "#334155", marginLeft: 4 }}>
                    — derived from your active symptoms
                  </span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 16px" }}>
                  {commonPrecautions.map((p, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                      <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#38bdf8", flexShrink: 0, marginTop: 5 }} />
                      <span style={{ fontSize: 13, color: "#7dd3fc", lineHeight: 1.55 }}>{p}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section title + toggle */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: ".05em" }}>
                  {showResolved ? "All Symptoms" : "Active Symptoms"}
                </span>
                <div style={{ height: 1, width: 40, background: "#1a2744" }} />
                <span style={{ fontSize: 11, color: "#334155" }}>Tap a card to expand</span>
              </div>
              {resolvedSymptoms.length > 0 && (
                <button
                  onClick={() => setShowResolved((v) => !v)}
                  style={{ background: "none", border: "1px solid #1e3a5f", color: "#64748b", padding: "4px 12px", borderRadius: 20, cursor: "pointer", fontSize: 11, fontWeight: 600 }}
                >
                  {showResolved ? "Hide resolved" : `+ ${resolvedSymptoms.length} resolved`}
                </button>
              )}
            </div>

            {/* Symptom cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
              {displaySymptoms.map((s) => (
                <SymptomCard key={s.id} symptom={s} />
              ))}
            </div>

            {/* Combined AI analysis */}
            {activeSymptoms.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <CombinedAIPanel activeSymptoms={activeSymptoms} activeMeds={activeMeds} />
              </div>
            )}

            {/* Daily wellness habits */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: ".05em" }}>Daily Wellness Habits</span>
                <div style={{ flex: 1, height: 1, background: "#1a2744" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                {[
                  { icon: "💧", title: "Hydration", tip: "Drink 8–10 glasses of water daily", color: "#38bdf8", bg: "#071a2e", border: "#0891b233" },
                  { icon: "😴", title: "Sleep", tip: "Aim for 7–9 hours of quality sleep", color: "#a78bfa", bg: "#130d1f", border: "#7c3aed33" },
                  { icon: "🥗", title: "Nutrition", tip: "Eat balanced meals with whole foods", color: "#4ade80", bg: "#071d13", border: "#16653433" },
                  { icon: "🚶", title: "Movement", tip: "30 minutes of light activity daily", color: "#fb923c", bg: "#1f0a00", border: "#c2410c33" },
                  { icon: "🧘", title: "Mindfulness", tip: "5 minutes of deep breathing daily", color: "#f472b6", bg: "#1f0a14", border: "#be185d33" },
                  { icon: "☀️", title: "Sunlight", tip: "10–15 min of sunlight exposure daily", color: "#fbbf24", bg: "#1f1500", border: "#b4530033" },
                ].map((card) => (
                  <div key={card.title} style={{ background: card.bg, border: `1px solid ${card.border}`, borderRadius: 14, padding: "14px 16px" }}>
                    <div style={{ fontSize: 22, marginBottom: 8 }}>{card.icon}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: card.color, marginBottom: 4 }}>{card.title}</div>
                    <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.5 }}>{card.tip}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Add Medication Modal ─────────────────────────────────────────────────────
function AddMedModal({ prefill, onSave, onClose }) {
  const [form, setForm] = useState({
    medicine:  prefill?.medicine  || "",
    dosage:    prefill?.dosage    || "",
    frequency: prefill?.frequency || "Twice daily",
    startDate: prefill?.startDate || todayStr(),
    endDate:   prefill?.endDate   || "",
    reason:    prefill?.reason    || "",
    notes:     prefill?.notes     || "",
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const freqs = ["Once daily","Twice daily","Three times daily","Four times daily","Every 4 hours","Every 6 hours","Every 8 hours","As needed","Weekly"];

  const inputStyle = {
    background: "#0f172a", border: "1px solid #334155", borderRadius: 10,
    padding: "9px 14px", color: "white", fontSize: 14, outline: "none", width: "100%",
  };

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.8)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000 }}>
      <div style={{ background:"#1e293b", border:"1px solid #334155", borderRadius:20, padding:"28px 32px", width:480, maxWidth:"95vw", display:"flex", flexDirection:"column", gap:14 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h3 style={{ margin:0, color:"#f1f5f9", fontSize:18, fontWeight:700 }}>💊 Add Medication</h3>
          <button onClick={onClose} style={{ background:"none", border:"none", color:"#64748b", fontSize:24, cursor:"pointer", lineHeight:1 }}>×</button>
        </div>

        {[
          ["Medicine Name *", "medicine", "e.g. Paracetamol"],
          ["Dosage",          "dosage",   "e.g. 500mg"],
          ["Reason",          "reason",   "e.g. Fever"],
          ["Start Date *",    "startDate","e.g. 19 May 2026"],
          ["End Date",        "endDate",  "Leave blank if ongoing"],
          ["Notes",           "notes",    "Any extra info"],
        ].map(([label, key, ph]) => (
          <div key={key}>
            <label style={{ fontSize:11, color:"#64748b", fontWeight:600, textTransform:"uppercase", letterSpacing:".06em", display:"block", marginBottom:5 }}>{label}</label>
            <input value={form[key]} onChange={e => set(key, e.target.value)} placeholder={ph}
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = "#22d3ee"}
              onBlur={e  => e.target.style.borderColor = "#334155"}
            />
          </div>
        ))}

        <div>
          <label style={{ fontSize:11, color:"#64748b", fontWeight:600, textTransform:"uppercase", letterSpacing:".06em", display:"block", marginBottom:5 }}>Frequency *</label>
          <select value={form.frequency} onChange={e => set("frequency", e.target.value)} style={inputStyle}>
            {freqs.map(f => <option key={f}>{f}</option>)}
          </select>
        </div>

        <div style={{ display:"flex", gap:10, marginTop:4 }}>
          <button onClick={onClose}
            style={{ flex:1, background:"none", border:"1px solid #334155", color:"#94a3b8", padding:"11px", borderRadius:12, cursor:"pointer", fontSize:14 }}>
            Cancel
          </button>
          <button onClick={() => { if (!form.medicine.trim()) return; onSave(form); onClose(); }}
            style={{ flex:2, background:"#0891b2", border:"none", color:"white", padding:"11px", borderRadius:12, cursor:"pointer", fontSize:14, fontWeight:700 }}>
            Save Medication
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
const WELCOME_MSG = {
  sender: "ai",
  text: "Hello 👋 I'm **CareSync AI** — your personal healthcare memory assistant.\n\n• Tell me how you're feeling or mention any symptoms.\n• Mention medications you're taking and I'll track them.\n• Ask me anything about your wellness.",
  date: todayStr(),
};

export default function App() {
  const [messages, setMessages] = useState(() => {
    try { const s = localStorage.getItem("cs_messages"); return s ? JSON.parse(s) : [WELCOME_MSG]; }
    catch { return [WELCOME_MSG]; }
  });
  const [loading,      setLoading]      = useState(false);
  const [input,        setInput]        = useState("");
  const [activeTab,    setActiveTab]    = useState("chat");
  const [showModal,    setShowModal]    = useState(false);
  const [modalPrefill, setModalPrefill] = useState(null);

  const [healthRecords, setHealthRecords] = useState(() => {
    try { const s = localStorage.getItem("cs_health"); return s ? JSON.parse(s) : []; } catch { return []; }
  });
  const [medications, setMedications] = useState(() => {
    try { const s = localStorage.getItem("cs_meds");   return s ? JSON.parse(s) : []; } catch { return []; }
  });

  const bottomRef = useRef(null);

  useEffect(() => { try { localStorage.setItem("cs_messages", JSON.stringify(messages)); } catch {} }, [messages]);
  useEffect(() => { try { localStorage.setItem("cs_health",   JSON.stringify(healthRecords)); } catch {} }, [healthRecords]);
  useEffect(() => { try { localStorage.setItem("cs_meds",     JSON.stringify(medications)); } catch {} }, [medications]);
  useEffect(() => {
    if (activeTab === "chat") bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, activeTab]);

  const openAddModal = (prefill = null) => { setModalPrefill(prefill); setShowModal(true); };

  const saveMedication = (form) => {
    setMedications(prev => {
      const exists = prev.find(m => m.medicine.toLowerCase() === form.medicine.toLowerCase());
      if (exists) return prev.map(m => m.medicine.toLowerCase() === form.medicine.toLowerCase() ? { ...m, ...form } : m);
      return [...prev, { ...form, active: true, id: Date.now() + Math.random() }];
    });
  };

  const toggleMedActive = (id) => setMedications(prev => prev.map(m => m.id === id ? { ...m, active: !m.active } : m));
  const removeMed       = (id) => setMedications(prev => prev.filter(m => m.id !== id));
  const toggleResolved  = (id) => setHealthRecords(prev => prev.map(r => r.id === id ? { ...r, resolved: !r.resolved } : r));
  const removeRecord    = (id) => setHealthRecords(prev => prev.filter(r => r.id !== id));

  const clearChat = () => {
    setMessages([WELCOME_MSG]);
    try { localStorage.setItem("cs_messages", JSON.stringify([WELCOME_MSG])); } catch {}
  };

  // ── Send message ────────────────────────────────────────────────────────────
  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const dateStr = todayStr();
    setMessages(prev => [...prev, { sender: "user", text, date: dateStr }]);
    setInput("");

    const SYMPTOM_ALIAS = {
      "nose is aching":"nose pain","nose hurts":"nose pain","nose is hurting":"nose pain",
      "nose is paining":"nose pain","nose is bleeding":"nosebleed","nose aches":"nose pain",
      "my nose aches":"nose pain","my nose hurts":"nose pain","nose feels painful":"nose pain",
      "nose feels blocked":"blocked nose","can't smell":"loss of smell","lost my smell":"loss of smell",
      "ear is aching":"ear pain","ear hurts":"ear pain","ear is hurting":"ear pain",
      "ear aches":"ear pain","my ear hurts":"ear pain","ears are ringing":"tinnitus",
      "can't hear properly":"hearing loss","hearing is muffled":"hearing loss",
      "eye hurts":"eye pain","eye is hurting":"eye pain","eye is aching":"eye pain",
      "eyes are burning":"eye pain","eyes are itchy":"itchy eyes","can't see clearly":"blurry vision",
      "vision is blurry":"blurry vision","eyes are red":"red eyes","eyes are watery":"watery eyes",
      "head hurts":"headache","head is aching":"headache","head is paining":"headache",
      "my head is pounding":"headache","head feels heavy":"headache","head is spinning":"dizziness",
      "feeling dizzy":"dizziness","room is spinning":"vertigo","feel lightheaded":"lightheadedness",
      "throat hurts":"sore throat","throat is aching":"sore throat","throat is sore":"sore throat",
      "hard to swallow":"difficulty swallowing","pain when swallowing":"difficulty swallowing",
      "tooth hurts":"toothache","teeth hurting":"toothache","gums are bleeding":"gum bleeding",
      "lost my taste":"loss of taste","can't taste":"loss of taste","jaw hurts":"jaw pain",
      "chest hurts":"chest pain","chest is aching":"chest pain","chest feels tight":"chest tightness",
      "can't breathe":"difficulty breathing","hard to breathe":"difficulty breathing",
      "short of breath":"shortness of breath","out of breath":"shortness of breath",
      "heart is racing":"heart racing","heart is pounding":"palpitations",
      "lungs hurt":"chest pain","breathing is difficult":"difficulty breathing",
      "stomach hurts":"stomach pain","tummy ache":"stomach ache","tummy pain":"stomach pain",
      "tummy hurts":"stomach pain","belly hurts":"stomach pain","belly ache":"stomach ache",
      "stomach is upset":"indigestion","feeling bloated":"bloating","feel like vomiting":"nausea",
      "want to vomit":"nausea","feel like throwing up":"nausea","threw up":"vomiting",
      "can't poop":"constipation","loose poop":"diarrhea","watery stools":"diarrhea",
      "stomach is burning":"acidity","chest is burning":"heartburn","feeling acidic":"acidity",
      "back hurts":"back pain","lower back hurts":"lower back pain","spine hurts":"back pain",
      "neck hurts":"neck pain","neck is stiff":"neck stiffness","stiff neck":"neck stiffness",
      "shoulder hurts":"shoulder pain","knee hurts":"knee pain","hip hurts":"hip pain",
      "elbow hurts":"elbow pain","wrist hurts":"wrist pain","ankle hurts":"ankle pain",
      "joints are aching":"joint pain","muscles are aching":"muscle pain","body is aching":"body ache",
      "skin is itching":"itching","skin is burning":"burning skin","skin is peeling":"skin peeling",
      "got a rash":"rash","skin broke out":"rash","skin is red":"rash",
      "burning when urinating":"burning urination","pain when peeing":"burning urination",
      "peeing too often":"frequent urination","can't hold urine":"frequent urination",
      "feeling tired":"fatigue","very tired":"fatigue","feeling weak":"weakness",
      "no energy":"fatigue","feeling drained":"exhaustion","feel exhausted":"exhaustion",
      "not sleeping":"insomnia","can't sleep":"insomnia","trouble sleeping":"insomnia",
      "sleep is poor":"poor sleep","waking up at night":"poor sleep",
      "feeling stressed":"stress","feeling anxious":"anxiety","having anxiety":"anxiety",
      "feeling depressed":"depression","feeling low":"depression","mood is bad":"mood swings",
      "no appetite":"loss of appetite","don't feel like eating":"loss of appetite",
      "feeling cold":"chills","having chills":"chills","body is shaking":"chills",
      "sweating a lot":"sweating","night sweats":"night sweats","hair is falling":"hair loss",
    };

    const newEntries = [];
    const seen = new Set();
    const lowerText = text.toLowerCase();

    Object.entries(SYMPTOM_ALIAS).forEach(([phrase, label]) => {
      if (lowerText.includes(phrase) && !seen.has(label)) {
        seen.add(label);
        newEntries.push({ type:"symptom", label, date:dateStr, resolved:false, id:Date.now()+Math.random() });
      }
    });

    SYMPTOM_KEYWORDS.forEach(s => {
      if (lowerText.includes(s) && !seen.has(s)) {
        seen.add(s);
        newEntries.push({ type:"symptom", label:s, date:dateStr, resolved:false, id:Date.now()+Math.random() });
      }
    });

    if (newEntries.length === 0) {
      BODY_PARTS.forEach(part => {
        if (lowerText.includes(part)) {
          PAIN_WORDS.forEach(pw => {
            const cleanPw = pw.replace(/^is /, "");
            if (lowerText.includes(cleanPw)) {
              const label = `${part} ${cleanPw}`;
              if (!seen.has(label)) {
                seen.add(label);
                newEntries.push({ type:"symptom", label, date:dateStr, resolved:false, id:Date.now()+Math.random() });
              }
            }
          });
        }
      });
    }

    if (newEntries.length) setHealthRecords(prev => [...prev, ...newEntries]);

    extractMedications(text).forEach(med => {
      setMedications(prev => {
        if (prev.find(m => m.medicine.toLowerCase() === med.toLowerCase())) return prev;
        return [...prev, {
          medicine:  med.charAt(0).toUpperCase() + med.slice(1),
          dosage:    detectDosage(text, med),
          frequency: detectFrequency(text),
          reason:    detectReason(text),
          startDate: dateStr,
          endDate:"", notes:"",
          active: true,
          id: Date.now() + Math.random(),
        }];
      });
    });

    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, {
        sender: "ai",
        text:   data.response,
        date:   dateStr,
        model:  data.model,
        complexity: data.complexity,
      }]);
    } catch {
      setMessages(prev => [...prev, {
        sender: "ai",
        text: "• Could not reach the backend — make sure it's running on port 8000.\n• Check that your GROQ_API_KEY is set in the .env file.\n• Try again in a moment.",
        date: dateStr,
      }]);
    }
    setLoading(false);
  };

  const activeMeds   = medications.filter(m =>  m.active);
  const inactiveMeds = medications.filter(m => !m.active);
  const grouped      = groupByDate(healthRecords);
  const activeSymptomCount = healthRecords.filter(r => r.type === "symptom" && !r.resolved).length;

  return (
    <div style={{ display:"flex", height:"100vh", maxHeight:"100vh", overflow:"hidden", background:"#070d1a", color:"white", fontFamily:"'Segoe UI',system-ui,sans-serif" }}>

      {/* ── SIDEBAR ── */}
      <div style={{ width:215, background:"#0d1526", borderRight:"1px solid #1a2744", display:"flex", flexDirection:"column", padding:"20px 14px", gap:6, flexShrink:0, overflow:"hidden" }}>
        <div style={{ marginBottom:20 }}>
          <h1 style={{ color:"#38bdf8", fontSize:19, fontWeight:800, margin:"0 0 2px" }}>CareSync AI</h1>
          <p style={{ color:"#334155", fontSize:11, margin:0 }}>Healthcare Memory Assistant</p>
        </div>

        <NavItem icon="💬" label="Chat"            active={activeTab==="chat"}     onClick={()=>setActiveTab("chat")} />
        <NavItem icon="💊" label="Medications"     active={activeTab==="meds"}     onClick={()=>setActiveTab("meds")}
          badge={activeMeds.length || null} />
        <NavItem icon="🗂️" label="Health History"  active={activeTab==="health"}   onClick={()=>setActiveTab("health")}
          badge={healthRecords.filter(r=>!r.resolved).length || null} />
        <NavItem icon="🩺" label="Health Insights" active={activeTab==="insights"} onClick={()=>setActiveTab("insights")}
          badge={activeSymptomCount || null} badgeColor="#10b981" />
        <NavItem icon="📋" label="Doctor Report"   active={activeTab==="report"}   onClick={()=>setActiveTab("report")} />

        <div style={{ flex:1 }} />
        <div style={{ padding:12, background:"#0a1120", borderRadius:12, border:"1px solid #1a2744" }}>
          <p style={{ margin:0, fontSize:11, color:"#475569", lineHeight:1.7 }}>
            💡 Symptoms & medications mentioned in chat are auto-detected and tracked.
          </p>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>

        {/* TOP BAR */}
        <div style={{ padding:"13px 20px", borderBottom:"1px solid #1a2744", display:"flex", justifyContent:"space-between", alignItems:"center", background:"#070d1a", flexShrink:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            {activeTab !== "chat" && (
              <button onClick={()=>setActiveTab("chat")}
                style={{ background:"none", border:"1px solid #1e3a5f", color:"#64748b", padding:"4px 10px", borderRadius:8, cursor:"pointer", fontSize:12 }}>
                ← Chat
              </button>
            )}
            <h2 style={{ margin:0, fontSize:16, fontWeight:700, color:"#e2e8f0" }}>
              {activeTab==="chat" ? "Healthcare Assistant"
                : activeTab==="meds" ? "Medication Manager"
                : activeTab==="health" ? "Health History"
                : activeTab==="insights" ? "Health Insights"
                : "Doctor Report"}
            </h2>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            {activeTab==="meds" && (
              <button onClick={()=>openAddModal()}
                style={{ background:"#0891b2", border:"none", color:"white", padding:"6px 14px", borderRadius:10, cursor:"pointer", fontSize:13, fontWeight:600 }}>
                + Add Med
              </button>
            )}
            {activeTab==="chat" && (
              <button onClick={clearChat}
                style={{ background:"none", border:"1px solid #1e3a5f", color:"#475569", padding:"4px 12px", borderRadius:10, cursor:"pointer", fontSize:12 }}
                onMouseEnter={e=>e.currentTarget.style.borderColor="#ef4444"}
                onMouseLeave={e=>e.currentTarget.style.borderColor="#1e3a5f"}>
                🗑 Clear Chat
              </button>
            )}
            <span style={{ background:"#16a34a", color:"#052e16", padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700 }}>Online</span>
          </div>
        </div>

        {/* ══ CHAT TAB ══ */}
        {activeTab==="chat" && (
          <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", minHeight:0 }}>
            <div style={{ flex:1, overflowY:"auto", minHeight:0, padding:"24px 20px", background:"#080f20", display:"flex", flexDirection:"column", gap:16 }}>
              {messages.map((msg, i) => {
                const showDate = msg.date && (i===0 || messages[i-1].date !== msg.date);
                return (
                  <div key={i}>
                    {showDate && (
                      <div style={{ display:"flex", alignItems:"center", gap:10, margin:"4px 0 10px" }}>
                        <div style={{ flex:1, height:1, background:"#1a2744" }} />
                        <span style={{ fontSize:11, color:"#475569", background:"#0d1526", padding:"3px 12px", borderRadius:20, border:"1px solid #1a2744", fontWeight:600 }}>
                          {msg.date}
                        </span>
                        <div style={{ flex:1, height:1, background:"#1a2744" }} />
                      </div>
                    )}
                    <div style={{ display:"flex", justifyContent:msg.sender==="user"?"flex-end":"flex-start" }}>
                      {msg.sender==="ai" && (
                        <div style={{ width:32, height:32, borderRadius:"50%", background:"#0c4a6e", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, marginRight:8, flexShrink:0, alignSelf:"flex-end" }}>
                          🤖
                        </div>
                      )}
                      <div style={{ display:"flex", flexDirection:"column", gap:4, maxWidth:"65%" }}>
                        <div style={{
                          padding:"12px 16px",
                          borderRadius: msg.sender==="user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                          background:  msg.sender==="user" ? "#1d4ed8" : "#111f38",
                          border:      msg.sender==="ai"   ? "1px solid #1e3a5f" : "none",
                          boxShadow:   "0 2px 12px rgba(0,0,0,.4)",
                        }}>
                          <SimpleMarkdown text={msg.text} />
                        </div>
                        {msg.sender==="ai" && msg.model && (
                          <span style={{ fontSize:10, color:"#334155", background:"#0d1526", border:"1px solid #1a2744", padding:"2px 8px", borderRadius:10, fontFamily:"monospace", alignSelf:"flex-start", marginLeft:4 }}>
                            {msg.complexity==="complex" ? "⚡" : "✦"} {msg.model}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <div style={{ width:32, height:32, borderRadius:"50%", background:"#0c4a6e", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15 }}>🤖</div>
                  <div style={{ background:"#111f38", border:"1px solid #1e3a5f", padding:"14px 18px", borderRadius:18, display:"flex", gap:6, alignItems:"center" }}>
                    {[0, 150, 300].map((d, i) => (
                      <div key={i} style={{ width:8, height:8, background:"#38bdf8", borderRadius:"50%", animation:"bounce 1s infinite", animationDelay:`${d}ms` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <div style={{ padding:"8px 20px 4px", background:"#080f20", display:"flex", gap:8, flexWrap:"wrap", flexShrink:0 }}>
              {QUICK_PROMPTS.map(q => (
                <button key={q} onClick={() => setInput(q)}
                  style={{ background:"#0d1b2e", border:"1px solid #1e3a5f", color:"#64748b", padding:"5px 13px", borderRadius:20, fontSize:12, cursor:"pointer", whiteSpace:"nowrap" }}>
                  {q}
                </button>
              ))}
            </div>

            <div style={{ padding:"12px 20px", borderTop:"1px solid #1a2744", background:"#070d1a", flexShrink:0 }}>
              <div style={{ display:"flex", gap:10 }}>
                <input
                  type="text"
                  placeholder="How are you feeling? Mention symptoms or medications..."
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key==="Enter" && sendMessage()}
                  style={{ flex:1, background:"#111f38", color:"white", padding:"13px 18px", borderRadius:24, border:"1px solid #1e3a5f", outline:"none", fontSize:14 }}
                  onFocus={e => e.target.style.borderColor="#38bdf8"}
                  onBlur={e  => e.target.style.borderColor="#1e3a5f"}
                />
                <button onClick={sendMessage} disabled={loading}
                  style={{ background:loading?"#0e4f6b":"#0891b2", border:"none", color:"white", padding:"13px 24px", borderRadius:24, fontWeight:700, cursor:loading?"not-allowed":"pointer", fontSize:14, opacity:loading?0.7:1, transition:"all .2s" }}>
                  {loading ? "···" : "Send"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ══ MEDICATIONS TAB ══ */}
        {activeTab==="meds" && (
          <div style={{ flex:1, overflowY:"auto", minHeight:0, padding:"28px 32px", background:"#080f20" }}>
            <div style={{ display:"flex", gap:14, marginBottom:28 }}>
              {[
                { label:"Active Meds",     value:activeMeds.length,                                      color:"#38bdf8", bg:"#071a2e" },
                { label:"Completed",       value:inactiveMeds.length,                                    color:"#4ade80", bg:"#071d13" },
                { label:"Total Tracked",   value:medications.length,                                     color:"#c084fc", bg:"#130d1f" },
                { label:"Symptoms Logged", value:healthRecords.filter(r=>r.type==="symptom").length,     color:"#fb923c", bg:"#1f0d07" },
              ].map(s => (
                <div key={s.label} style={{ flex:1, background:s.bg, border:`1px solid ${s.color}33`, borderRadius:14, padding:"14px 16px" }}>
                  <div style={{ fontSize:26, fontWeight:800, color:s.color }}>{s.value}</div>
                  <div style={{ fontSize:12, color:"#475569", marginTop:2 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {medications.length===0 ? (
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"50%", gap:16, textAlign:"center" }}>
                <div style={{ fontSize:52 }}>💊</div>
                <p style={{ fontSize:16, margin:0, color:"#475569" }}>No medications tracked yet</p>
                <p style={{ fontSize:13, margin:0, maxWidth:300, lineHeight:1.7, color:"#334155" }}>
                  Mention a medicine in chat or click <strong style={{ color:"#38bdf8" }}>+ Add Med</strong> above.
                </p>
              </div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:32, maxWidth:820 }}>
                {activeMeds.length > 0 && (
                  <div>
                    <SectionTitle title="🟢 Active Medications" count={activeMeds.length} />
                    <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                      {activeMeds.map(med => (
                        <MedCard key={med.id} med={med}
                          onToggle={()=>toggleMedActive(med.id)}
                          onRemove={()=>removeMed(med.id)}
                          onEdit={()=>openAddModal(med)} />
                      ))}
                    </div>
                  </div>
                )}
                {inactiveMeds.length > 0 && (
                  <div>
                    <SectionTitle title="✅ Completed / Stopped" count={inactiveMeds.length} />
                    <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                      {inactiveMeds.map(med => (
                        <MedCard key={med.id} med={med} inactive
                          onToggle={()=>toggleMedActive(med.id)}
                          onRemove={()=>removeMed(med.id)}
                          onEdit={()=>openAddModal(med)} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ══ HEALTH HISTORY TAB ══ */}
        {activeTab==="health" && (
          <div style={{ flex:1, overflowY:"auto", minHeight:0, padding:"28px 32px", background:"#080f20" }}>
            {healthRecords.length===0 ? (
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"70%", gap:14, textAlign:"center" }}>
                <div style={{ fontSize:52 }}>🏥</div>
                <p style={{ fontSize:16, margin:0, color:"#475569" }}>No health records yet</p>
                <p style={{ fontSize:13, margin:0, maxWidth:320, lineHeight:1.7, color:"#334155" }}>
                  Mention symptoms in chat and they'll be logged here automatically.
                </p>
                <button onClick={()=>setActiveTab("chat")}
                  style={{ marginTop:8, background:"#0891b2", border:"none", color:"white", padding:"10px 20px", borderRadius:12, fontWeight:600, cursor:"pointer", fontSize:14 }}>
                  Go to Chat →
                </button>
              </div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:14, maxWidth:800 }}>
                <div style={{ display:"flex", gap:12, marginBottom:14 }}>
                  {[
                    { label:"Total Entries",   value:healthRecords.length,                                           color:"#38bdf8" },
                    { label:"Active Symptoms", value:healthRecords.filter(r=>r.type==="symptom"&&!r.resolved).length, color:"#f87171" },
                    { label:"Resolved",        value:healthRecords.filter(r=>r.resolved).length,                     color:"#4ade80" },
                  ].map(s => (
                    <div key={s.label} style={{ flex:1, background:"#0d1526", border:`1px solid ${s.color}33`, borderRadius:12, padding:"12px 14px" }}>
                      <div style={{ fontSize:22, fontWeight:800, color:s.color }}>{s.value}</div>
                      <div style={{ fontSize:12, color:"#475569" }}>{s.label}</div>
                    </div>
                  ))}
                </div>

                {Object.entries(grouped).sort((a,b)=>new Date(b[0])-new Date(a[0])).map(([date,records])=>(
                  <div key={date} style={{ background:"#0d1526", border:"1px solid #1a2744", borderRadius:16, overflow:"hidden" }}>
                    <div style={{ padding:"12px 18px", background:"#0a1120", borderBottom:"1px solid #1a2744", display:"flex", alignItems:"center", gap:10 }}>
                      <span style={{ background:"#0c4a6e", color:"#38bdf8", padding:"3px 12px", borderRadius:20, fontSize:12, fontWeight:700 }}>📅 {date}</span>
                      <span style={{ color:"#334155", fontSize:12 }}>{records.length} {records.length===1?"entry":"entries"}</span>
                    </div>
                    <div style={{ padding:"16px 18px", display:"flex", flexWrap:"wrap", gap:10 }}>
                      {records.filter(r=>r.type==="symptom").map(r=>(
                        <div key={r.id} style={{ background:r.resolved?"#071d13":"#1c1117", border:`1px solid ${r.resolved?"#166534":"#7f1d1d"}`, borderRadius:12, padding:"9px 13px", display:"flex", alignItems:"center", gap:8 }}>
                          <div style={{ width:7, height:7, borderRadius:"50%", background:r.resolved?"#4ade80":"#ef4444" }} />
                          <span style={{ fontSize:13, color:r.resolved?"#86efac":"#fca5a5", textTransform:"capitalize" }}>{r.label}</span>
                          <label style={{ display:"flex", alignItems:"center", gap:4, fontSize:11, color:"#64748b", cursor:"pointer" }}>
                            <input type="checkbox" checked={r.resolved} onChange={()=>toggleResolved(r.id)} style={{ accentColor:"#22c55e" }} />
                            {r.resolved?"Resolved":"Active"}
                          </label>
                          <button onClick={()=>removeRecord(r.id)} style={{ background:"none", border:"none", color:"#334155", cursor:"pointer", fontSize:16, padding:0, lineHeight:1 }}>×</button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══ HEALTH INSIGHTS TAB ══ */}
        {activeTab==="insights" && (
          <HealthInsightsTab healthRecords={healthRecords} medications={medications} />
        )}

        {/* ══ DOCTOR REPORT TAB ══ */}
        {activeTab==="report" && (
          <DoctorReport healthRecords={healthRecords} medications={medications} messages={messages} />
        )}
      </div>

      {showModal && <AddMedModal prefill={modalPrefill} onSave={saveMedication} onClose={()=>setShowModal(false)} />}

      <style>{`
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
        * { box-sizing:border-box; }
        html, body, #root { height: 100%; max-height: 100vh; overflow: hidden; }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-thumb { background:#1a2744; border-radius:4px; }
        select option { background:#0f172a; color:white; }
      `}</style>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function NavItem({ icon, label, active, onClick, badge, badgeColor }) {
  return (
    <button onClick={onClick} style={{
      display:"flex", alignItems:"center", gap:10, padding:"9px 12px", borderRadius:10,
      border:"none", background:active?"#0c2a4a":"transparent",
      color:active?"#38bdf8":"#4b5563", cursor:"pointer",
      fontWeight:active?700:400, fontSize:14, textAlign:"left",
      borderLeft:active?"3px solid #0891b2":"3px solid transparent", transition:"all .15s",
    }}
      onMouseEnter={e=>{ if(!active) e.currentTarget.style.background="#111f38"; }}
      onMouseLeave={e=>{ if(!active) e.currentTarget.style.background="transparent"; }}>
      <span>{icon}</span>
      <span style={{ flex:1 }}>{label}</span>
      {badge && <span style={{ background: badgeColor || "#ef4444", color:"white", fontSize:10, fontWeight:700, padding:"1px 6px", borderRadius:10 }}>{badge}</span>}
    </button>
  );
}

function SectionTitle({ title, count }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
      <span style={{ fontSize:14, fontWeight:700, color:"#94a3b8" }}>{title}</span>
      <span style={{ background:"#1e3a5f", color:"#38bdf8", fontSize:11, padding:"2px 8px", borderRadius:10, fontWeight:700 }}>{count}</span>
      <div style={{ flex:1, height:1, background:"#1a2744" }} />
    </div>
  );
}

function MedCard({ med, inactive, onToggle, onRemove, onEdit }) {
  const days = med.startDate ? daysBetween(med.startDate) : null;
  return (
    <div style={{ background:inactive?"#0a1120":"#0d1b30", border:`1px solid ${inactive?"#1a2744":"#1e3a5f"}`, borderRadius:16, padding:"16px 20px", opacity:inactive?0.75:1, transition:"all .2s" }}>
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:12 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ width:40, height:40, borderRadius:12, background:inactive?"#1a2744":"#0c4a6e", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>💊</div>
          <div>
            <div style={{ fontSize:16, fontWeight:700, color:inactive?"#64748b":"#e2e8f0", textTransform:"capitalize" }}>
              {med.medicine}
              {med.dosage && <span style={{ fontSize:13, color:"#38bdf8", marginLeft:6 }}>{med.dosage}</span>}
            </div>
            <div style={{ fontSize:12, color:"#475569", marginTop:3, display:"flex", gap:10, flexWrap:"wrap" }}>
              <span>⏱ {med.frequency}</span>
              {med.reason    && <span>🩺 {med.reason}</span>}
              {med.startDate && <span>📅 {med.startDate}</span>}
              {med.endDate   && <span>🔚 Until {med.endDate}</span>}
              {days!==null && days>=0 && !inactive && <span style={{ color:"#38bdf8" }}>Day {days+1}</span>}
            </div>
            {med.notes && <div style={{ fontSize:12, color:"#334155", marginTop:4 }}>📝 {med.notes}</div>}
          </div>
        </div>
        <div style={{ display:"flex", gap:8, flexShrink:0 }}>
          <button onClick={onEdit}   style={{ background:"none", border:"1px solid #1e3a5f", color:"#64748b", padding:"5px 10px", borderRadius:8, cursor:"pointer", fontSize:12 }}>Edit</button>
          <button onClick={onToggle} style={{ background:inactive?"#064e3b":"#1a2744", border:"none", color:inactive?"#4ade80":"#64748b", padding:"5px 12px", borderRadius:8, cursor:"pointer", fontSize:12, fontWeight:600 }}>
            {inactive?"Restart":"Mark Done"}
          </button>
          <button onClick={onRemove} style={{ background:"none", border:"none", color:"#475569", cursor:"pointer", fontSize:20, lineHeight:1 }}>×</button>
        </div>
      </div>
    </div>
  );
}

// ─── Professional PDF Export ───────────────────────────────────────────────────
async function exportToPDF({
  patientName, patientAge, reportDate,
  activeSymptoms, resolvedSymptoms,
  activeMeds, inactiveMeds, allSymptoms,
  medications, messages, insights,
  timelineByDate, timelineDates,
}) {
  const loadScript = (src) => new Promise((res, rej) => {
    if (document.querySelector(`script[src="${src}"]`)) { res(); return; }
    const s = document.createElement("script");
    s.src = src; s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
  await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  const PW = 210, PH = 297, ML = 20, MR = 20, CW = PW - ML - MR, BOTTOM_LIMIT = 272;
  const NAVY=[15,40,80],TEAL=[0,140,160],RED=[200,50,50],GREEN=[30,140,70],
        GREY=[100,110,125],LGREY=[220,225,232],WHITE=[255,255,255],BLACK=[20,20,20],AMBER=[180,100,20];

  let y = 0, pageNum = 0;

  function addPage() {
    if (pageNum > 0) doc.addPage();
    pageNum++;
    doc.setFillColor(...WHITE); doc.rect(0,0,PW,PH,"F");
    drawHeader(); drawFooter();
    y = pageNum === 1 ? 32 : 38;
  }

  function drawHeader() {
    doc.setFillColor(...NAVY); doc.rect(0,0,PW,18,"F");
    doc.setFont("helvetica","bold"); doc.setFontSize(11); doc.setTextColor(...WHITE);
    doc.text("CareSync AI",ML,11);
    doc.setFont("helvetica","normal"); doc.setFontSize(8); doc.setTextColor(180,210,230);
    doc.text("Patient Health Report",PW-MR,11,{align:"right"});
    doc.setFillColor(...TEAL); doc.rect(0,18,PW,1.5,"F");
    if (pageNum > 1) {
      doc.setFont("helvetica","italic"); doc.setFontSize(7.5); doc.setTextColor(...GREY);
      if (patientName) doc.text(`Patient: ${patientName}${patientAge?", Age "+patientAge:""}`,ML,26);
      doc.text(`Generated: ${reportDate}`,PW-MR,26,{align:"right"});
      doc.setDrawColor(...LGREY); doc.setLineWidth(0.3); doc.line(ML,30,PW-MR,30);
    }
  }

  function drawFooter() {
    doc.setDrawColor(...LGREY); doc.setLineWidth(0.3); doc.line(ML,283,PW-MR,283);
    doc.setFont("helvetica","italic"); doc.setFontSize(7); doc.setTextColor(...GREY);
    doc.text("This report is AI-generated for informational purposes only. Always consult a qualified healthcare professional.",ML,288);
    doc.text(`Page ${pageNum}`,PW-MR,288,{align:"right"});
  }

  function checkY(needed=10) { if (y+needed>BOTTOM_LIMIT) addPage(); }

  function sectionTitle(title) {
    checkY(16);
    doc.setFillColor(...TEAL); doc.rect(ML,y,3,8,"F");
    doc.setFont("helvetica","bold"); doc.setFontSize(10); doc.setTextColor(...NAVY);
    doc.text(title.toUpperCase(),ML+7,y+6); y+=13;
  }

  function rule() {
    doc.setDrawColor(...LGREY); doc.setLineWidth(0.25); doc.line(ML,y,PW-MR,y); y+=6;
  }

  function pill(txt,x,py,bgColor,textColor) {
    doc.setFontSize(7.5); doc.setFont("helvetica","bold");
    const tw=doc.getTextWidth(txt),pw2=tw+6;
    doc.setFillColor(...bgColor); doc.roundedRect(x,py-4,pw2,5.5,1.5,1.5,"F");
    doc.setTextColor(...textColor); doc.text(txt,x+3,py+0.2);
    return pw2+3;
  }

  function statBox(lbl,value,x,by,w,h,valueColor) {
    doc.setDrawColor(...LGREY); doc.setLineWidth(0.4); doc.roundedRect(x,by,w,h,2,2,"S");
    doc.setFont("helvetica","bold"); doc.setFontSize(18); doc.setTextColor(...valueColor);
    doc.text(String(value),x+w/2,by+h/2+1,{align:"center"});
    doc.setFont("helvetica","normal"); doc.setFontSize(7); doc.setTextColor(...GREY);
    doc.text(lbl,x+w/2,by+h-3.5,{align:"center"});
  }

  function tableHeader(cols) {
    doc.setFillColor(245,247,250); doc.rect(ML,y,CW,7,"F");
    cols.forEach(([lbl,x])=>{
      doc.setFont("helvetica","bold"); doc.setFontSize(7); doc.setTextColor(...GREY);
      doc.text(lbl.toUpperCase(),x,y+5);
    });
    y+=8; doc.setDrawColor(...LGREY); doc.setLineWidth(0.2); doc.line(ML,y,PW-MR,y); y+=2;
  }

  addPage();
  doc.setFont("helvetica","bold"); doc.setFontSize(20); doc.setTextColor(...NAVY);
  doc.text("Patient Health Report",PW/2,y+6,{align:"center"}); y+=10;
  doc.setFont("helvetica","normal"); doc.setFontSize(9); doc.setTextColor(...GREY);
  doc.text(`Generated on ${reportDate}`,PW/2,y+4,{align:"center"}); y+=12;
  rule();

  if (patientName||patientAge) {
    doc.setFillColor(248,250,252); doc.setDrawColor(...LGREY); doc.setLineWidth(0.4);
    doc.roundedRect(ML,y,CW,22,3,3,"FD");
    doc.setFont("helvetica","bold"); doc.setFontSize(7); doc.setTextColor(...GREY);
    doc.text("PATIENT NAME",ML+6,y+7);
    doc.setFont("helvetica","bold"); doc.setFontSize(13); doc.setTextColor(...NAVY);
    doc.text(patientName||"—",ML+6,y+16);
    if (patientAge) {
      doc.setFont("helvetica","bold"); doc.setFontSize(7); doc.setTextColor(...GREY);
      doc.text("AGE",PW-MR-30,y+7);
      doc.setFontSize(13); doc.setTextColor(...NAVY);
      doc.text(patientAge+" yrs",PW-MR-30,y+16);
    }
    y+=28;
  }

  const statData=[
    {label:"Active Symptoms",value:activeSymptoms.length,color:RED},
    {label:"Resolved Symptoms",value:resolvedSymptoms.length,color:GREEN},
    {label:"Active Meds",value:activeMeds.length,color:TEAL},
    {label:"Past Meds",value:inactiveMeds.length,color:GREY},
    {label:"Total Symptoms",value:allSymptoms.length,color:NAVY},
    {label:"Chat Messages",value:messages.filter(m=>m.sender==="user").length,color:AMBER},
  ];
  const boxW=(CW-10)/3,boxH=26,boxGap=5;
  statData.forEach((s,i)=>{
    const col=i%3,row=Math.floor(i/3);
    statBox(s.label,s.value,ML+col*(boxW+boxGap),y+row*(boxH+boxGap),boxW,boxH,s.color);
  });
  y+=2*(boxH+boxGap)+8; rule();

  doc.setFillColor(255,248,235); doc.setDrawColor(220,170,60); doc.setLineWidth(0.4);
  doc.roundedRect(ML,y,CW,18,2,2,"FD");
  doc.setFont("helvetica","bold"); doc.setFontSize(8); doc.setTextColor(150,90,0);
  doc.text("Important Notice",ML+5,y+6);
  doc.setFont("helvetica","normal"); doc.setFontSize(7.5); doc.setTextColor(110,75,10);
  const disc="This report is AI-generated based on self-reported data and is not a substitute for professional medical advice, diagnosis, or treatment. Always consult a licensed healthcare provider for any health concerns.";
  const discLines=doc.splitTextToSize(disc,CW-10);
  discLines.forEach((l,i)=>doc.text(l,ML+5,y+12+i*4));

  addPage(); sectionTitle("Current / Active Symptoms");
  if (activeSymptoms.length===0) {
    doc.setFont("helvetica","italic"); doc.setFontSize(9); doc.setTextColor(...GREY);
    doc.text("No active symptoms recorded.",ML,y); y+=10;
  } else {
    tableHeader([["Symptom",ML+3],["Date Logged",ML+110],["Status",ML+152]]);
    activeSymptoms.forEach((r,idx)=>{
      checkY(8);
      if(idx%2===0){doc.setFillColor(250,251,254);doc.rect(ML,y-1,CW,7,"F");}
      doc.setFillColor(...RED);doc.circle(ML+4,y+2.5,1.5,"F");
      doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(...BLACK);
      doc.text(r.label.charAt(0).toUpperCase()+r.label.slice(1),ML+9,y+5);
      doc.setTextColor(...GREY);doc.setFontSize(8.5);
      doc.text(r.date||"—",ML+110,y+5);
      pill("Active",ML+152,y+5,[255,235,235],RED); y+=7;
    });
    y+=5;
  }

  rule(); sectionTitle("Resolved Symptoms");
  if (resolvedSymptoms.length===0) {
    doc.setFont("helvetica","italic");doc.setFontSize(9);doc.setTextColor(...GREY);
    doc.text("No resolved symptoms yet.",ML,y);y+=10;
  } else {
    tableHeader([["Symptom",ML+3],["Date Logged",ML+110],["Status",ML+152]]);
    resolvedSymptoms.forEach((r,idx)=>{
      checkY(8);
      if(idx%2===0){doc.setFillColor(250,254,251);doc.rect(ML,y-1,CW,7,"F");}
      doc.setFillColor(...GREEN);doc.circle(ML+4,y+2.5,1.5,"F");
      doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(...BLACK);
      doc.text(r.label.charAt(0).toUpperCase()+r.label.slice(1),ML+9,y+5);
      doc.setTextColor(...GREY);doc.setFontSize(8.5);
      doc.text(r.date||"—",ML+110,y+5);
      pill("Resolved",ML+152,y+5,[230,247,237],GREEN); y+=7;
    });
    y+=5;
  }

  addPage(); sectionTitle("Current Medications");
  if (activeMeds.length===0) {
    doc.setFont("helvetica","italic");doc.setFontSize(9);doc.setTextColor(...GREY);
    doc.text("No active medications tracked.",ML,y);y+=10;
  } else {
    activeMeds.forEach((m,idx)=>{
      const cardH=m.notes?28:22; checkY(cardH+4);
      doc.setFillColor(idx%2===0?248:252,250,254);
      doc.setDrawColor(...LGREY);doc.setLineWidth(0.3);
      doc.roundedRect(ML,y,CW,cardH,2,2,"FD");
      doc.setFillColor(...TEAL);doc.rect(ML,y,3,cardH,"F");
      const name=m.medicine.charAt(0).toUpperCase()+m.medicine.slice(1);
      doc.setFont("helvetica","bold");doc.setFontSize(10);doc.setTextColor(...NAVY);
      doc.text(name,ML+7,y+8);
      if(m.dosage){doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(...TEAL);doc.text(m.dosage,ML+7+doc.getTextWidth(name)+3,y+8);}
      if(m.reason){doc.setFont("helvetica","italic");doc.setFontSize(8);doc.setTextColor(...GREY);doc.text(`For: ${m.reason}`,ML+7,y+15);}
      doc.setFont("helvetica","normal");doc.setFontSize(8);doc.setTextColor(...GREY);
      doc.text(m.frequency||"",PW-MR-2,y+8,{align:"right"});
      if(m.startDate)doc.text(`Since ${m.startDate}`,PW-MR-2,y+15,{align:"right"});
      if(m.notes){doc.setFont("helvetica","italic");doc.setFontSize(7.5);doc.setTextColor(130,140,155);doc.text(`Note: ${m.notes}`,ML+7,y+22);}
      y+=cardH+4;
    });
  }

  y+=4;rule();sectionTitle("Past Medications");
  if (inactiveMeds.length===0) {
    doc.setFont("helvetica","italic");doc.setFontSize(9);doc.setTextColor(...GREY);
    doc.text("No past medications recorded.",ML,y);y+=10;
  } else {
    tableHeader([["Medicine",ML+3],["Dosage",ML+70],["Period",ML+110]]);
    inactiveMeds.forEach((m,idx)=>{
      checkY(8);
      if(idx%2===0){doc.setFillColor(250,251,254);doc.rect(ML,y-1,CW,7,"F");}
      doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(...BLACK);
      doc.text(m.medicine.charAt(0).toUpperCase()+m.medicine.slice(1),ML+3,y+5);
      doc.setTextColor(...GREY);doc.text(m.dosage||"—",ML+70,y+5);
      const period=m.startDate?`${m.startDate}${m.endDate?" – "+m.endDate:" – ongoing"}`:"—";
      doc.text(period,ML+110,y+5);y+=7;
    });
  }

  if (timelineDates.length>0) {
    addPage();sectionTitle("Consultation Timeline");
    doc.setFont("helvetica","italic");doc.setFontSize(8.5);doc.setTextColor(...GREY);
    doc.text("A chronological record of symptoms and concerns raised during consultations.",ML,y);y+=9;
    timelineDates.forEach(date=>{
      const msgs=timelineByDate[date];checkY(18);
      doc.setFillColor(235,245,255);doc.setDrawColor(180,210,235);doc.setLineWidth(0.3);
      doc.roundedRect(ML,y,CW,9,2,2,"FD");
      doc.setFont("helvetica","bold");doc.setFontSize(8.5);doc.setTextColor(...NAVY);
      doc.text(date,ML+5,y+6);
      doc.setFont("helvetica","normal");doc.setFontSize(7.5);doc.setTextColor(...GREY);
      doc.text(`${msgs.length} entr${msgs.length>1?"ies":"y"}`,PW-MR-3,y+6,{align:"right"});
      y+=12;
      msgs.forEach(text=>{
        const lines=doc.splitTextToSize(text,CW-12);const blockH=lines.length*5+6;
        checkY(blockH+3);
        doc.setFillColor(...TEAL);doc.circle(ML+4,y+3.5,1.2,"F");
        doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(...BLACK);
        lines.forEach((line,li)=>doc.text(line,ML+10,y+5+li*5));
        y+=blockH;
      });
      y+=5;
    });
  }

  if (insights) {
    addPage();sectionTitle("General Health Insights (AI-Powered)");
    doc.setFillColor(235,248,255);doc.setDrawColor(150,210,235);doc.setLineWidth(0.3);
    doc.roundedRect(ML,y,CW,9,2,2,"FD");
    doc.setFont("helvetica","italic");doc.setFontSize(7.5);doc.setTextColor(30,100,140);
    doc.text("The following insights are AI-generated based on reported data. They are not a diagnosis.",ML+5,y+6);y+=14;

    insights.replace(/\*\*/g,"").split("\n").forEach(line=>{
      if(!line.trim()){y+=3;return;}checkY(12);
      if(/^[🔁⚠️🌿💡📊🧠]/.test(line.trim())) {
        y+=2;const cleanLine=line.trim().replace(/^\S+\s/,"");
        doc.setFont("helvetica","bold");doc.setFontSize(10);doc.setTextColor(...NAVY);
        doc.text(cleanLine,ML,y);y+=3;
        doc.setDrawColor(...TEAL);doc.setLineWidth(0.5);
        doc.line(ML,y,ML+Math.min(doc.getTextWidth(cleanLine),80),y);y+=5;
      } else if(line.startsWith("- ")||line.startsWith("• ")) {
        const content=line.slice(2).trim();const wrapped=doc.splitTextToSize(content,CW-10);
        checkY(wrapped.length*5+4);
        doc.setFillColor(...TEAL);doc.circle(ML+3,y+1.5,1.2,"F");
        doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(...BLACK);
        wrapped.forEach((wl,wi)=>doc.text(wl,ML+8,y+4+wi*5));y+=wrapped.length*5+3;
      } else {
        const wrapped=doc.splitTextToSize(line.trim(),CW-4);checkY(wrapped.length*5+2);
        doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(...GREY);
        wrapped.forEach((wl,wi)=>doc.text(wl,ML,y+4+wi*5));y+=wrapped.length*5+3;
      }
    });
  }

  doc.save(`CareSync_Report_${reportDate.replace(/\s/g,"_")}.pdf`);
}

// ─── Doctor Report Component ───────────────────────────────────────────────────
function DoctorReport({ healthRecords, medications, messages }) {
  const [patientName,     setPatientName]     = useState("");
  const [patientAge,      setPatientAge]      = useState("");
  const [copied,          setCopied]          = useState(false);
  const [pdfLoading,      setPdfLoading]      = useState(false);
  const [pdfDone,         setPdfDone]         = useState(false);
  const [openDates,       setOpenDates]       = useState({});
  const [insights,        setInsights]        = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const activeMeds       = medications.filter(m =>  m.active);
  const inactiveMeds     = medications.filter(m => !m.active);
  const activeSymptoms   = healthRecords.filter(r => r.type==="symptom"&&!r.resolved);
  const resolvedSymptoms = healthRecords.filter(r => r.type==="symptom"&& r.resolved);
  const allSymptoms      = healthRecords.filter(r => r.type==="symptom");

  const cleanMessage = (text) => {
    let t=text.trim().toLowerCase();
    const nonHealth=["hi","hello","hey","ok","okay","thanks","thank you","how can you help","what can you do","help me","who are you"];
    if(nonHealth.some(n=>t===n||t===n+"?"))return null;
    const fillers=["i am suffereing from","i am suffering from","i am experiencing","i have been having","i am facing","i'm facing","i am having","i'm having","i'm suffering from","i'm experiencing","i have been","i've been having","i've got","i've been","i have a","i have an","i have","i feel","i am feeling","i'm feeling","suffering from","experiencing","facing","feeling","having","also ","and i have","and i am","and i","got","there is","there's","my "];
    for(const f of fillers){if(t.startsWith(f)){t=t.slice(f.length).trim();break;}}
    t=t.replace(/,?\s*(what (urgent|should|can|do).*)?$/i,"");
    t=t.replace(/\s*(from last \w+ \w+|since \w+|for \w+ days?|for \w+ weeks?|now|today|recently|again)$/i,"");
    t=t.replace(/[?.!\\]+$/,"").trim();
    const metaPatterns=[/^what (all|are|health|issues|problems)/,/^do you recall/,/^mention/,/^can you/,/^tell me/,/^how /];
    if(metaPatterns.some(p=>p.test(t)))return null;
    if(t.length<3)return null;
    return t.charAt(0).toUpperCase()+t.slice(1);
  };

  const isDuplicate=(cleaned,seen)=>{
    const t=cleaned.toLowerCase();
    for(const existing of seen){
      const e=existing.toLowerCase();
      if(t===e||e.includes(t)||t.includes(e))return true;
      const tWords=t.split(/\s+/).filter(w=>w.length>=4);
      const eWords=e.split(/\s+/).filter(w=>w.length>=4);
      if(tWords.filter(w=>eWords.includes(w)).length>=1&&tWords.length<=3)return true;
    }
    return false;
  };

  const timelineByDate=messages.filter(m=>m.sender==="user").reduce((acc,m)=>{
    const cleaned=cleanMessage(m.text);
    if(!cleaned)return acc;
    if(!acc[m.date])acc[m.date]=[];
    if(!isDuplicate(cleaned,acc[m.date]))acc[m.date].push(cleaned);
    return acc;
  },{});

  const timelineDates=Object.keys(timelineByDate).sort((a,b)=>new Date(b)-new Date(a));
  const toggleDate=(date)=>setOpenDates(prev=>({...prev,[date]:!prev[date]}));

  const symptomFreq=allSymptoms.reduce((acc,r)=>{
    const key=r.label.toLowerCase();acc[key]=(acc[key]||0)+1;return acc;
  },{});
  const recurringSymptoms=Object.entries(symptomFreq).filter(([,count])=>count>=2).sort((a,b)=>b[1]-a[1]);

  const fetchInsights=async()=>{
    setLoadingInsights(true);setInsights(null);
    const symptomList=allSymptoms.map(r=>`${r.label} (${r.date})`).join(", ")||"none";
    const medList=medications.map(m=>`${m.medicine}${m.dosage?" "+m.dosage:""}${m.reason?" for "+m.reason:""}`).join(", ")||"none";
    const chatHistory=messages.filter(m=>m.sender==="user").map(m=>m.text).join(" | ");
    const prompt=`You are a medical analysis AI. Analyze this patient's health data and provide a concise General Health Insights report.

Patient data:
- All symptoms logged (with dates): ${symptomList}
- Medications taken: ${medList}
- Chat history: ${chatHistory}

Generate a structured report with these exact sections:

**🔁 Recurring Issues**
List symptoms that appear more than once, and how frequently.

**⚠️ Potentially Serious Patterns**
Flag any combinations or patterns that warrant medical attention.

**🌿 Likely Chronic / Long-term Concerns**
Based on frequency and type, identify anything that may be chronic.

**💡 Wellness Recommendations**
3 short, practical lifestyle tips based on the pattern of symptoms.

**📊 Health Score**
Give a general wellness score out of 10 with one line explanation. Format: "Score: X/10 — reason"

Keep each section to 2-4 bullet points. Be specific to the actual data. Do NOT diagnose. Do NOT recommend specific medicines.`;

    try {
      const res=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:prompt}]}),
      });
      const data=await res.json();
      const text=data.content?.map(c=>c.text||"").join("")||"No insights available.";
      setInsights(text);
    } catch { setInsights("• Could not load insights. Make sure you are connected.\n• Try again in a moment."); }
    setLoadingInsights(false);
  };

  const reportDate=new Date().toLocaleDateString("en-IN",{day:"2-digit",month:"long",year:"numeric"});

  const buildPlainText=()=>{
    const timelineLines=timelineDates.flatMap(date=>[`  📅 ${date}`,...timelineByDate[date].map(t=>`    → ${t}`),""] );
    return [
      "════════════════════════════════════════",
      "        CARESYNC AI — PATIENT REPORT    ",
      "════════════════════════════════════════",
      `Report Date : ${reportDate}`,
      patientName?`Patient Name: ${patientName}`:"",
      patientAge ?`Age         : ${patientAge}` :"",
      "",
      "── CURRENT SYMPTOMS ─────────────────────",
      activeSymptoms.length?activeSymptoms.map(r=>`  • ${r.label} (${r.date})`).join("\n"):"  None reported",
      "",
      "── RESOLVED SYMPTOMS ────────────────────",
      resolvedSymptoms.length?resolvedSymptoms.map(r=>`  ✓ ${r.label} (${r.date})`).join("\n"):"  None",
      "",
      "── ACTIVE MEDICATIONS ───────────────────",
      activeMeds.length?activeMeds.map(m=>`  • ${m.medicine}${m.dosage?" "+m.dosage:""} — ${m.frequency}${m.reason?" ("+m.reason+")":""}`).join("\n"):"  None",
      "",
      "── PAST MEDICATIONS ─────────────────────",
      inactiveMeds.length?inactiveMeds.map(m=>`  • ${m.medicine}${m.dosage?" "+m.dosage:""} — ${m.startDate}${m.endDate?" to "+m.endDate:""}`).join("\n"):"  None",
      "",
      "── CONSULTATION TIMELINE ────────────────",
      ...timelineLines,
      "── GENERAL HEALTH INSIGHTS ──────────────",
      insights?insights.replace(/\*\*/g,""):"  Not yet generated.",
      "",
      "────────────────────────────────────────",
      "Generated by CareSync AI · For informational use only.",
      "Please consult a qualified doctor for medical advice.",
      "════════════════════════════════════════",
    ].filter(Boolean).join("\n");
  };

  const handleCopy=()=>{
    navigator.clipboard.writeText(buildPlainText()).then(()=>{ setCopied(true); setTimeout(()=>setCopied(false),2500); });
  };

  const handleExportPDF=async()=>{
    setPdfLoading(true);setPdfDone(false);
    try {
      await exportToPDF({patientName,patientAge,reportDate,activeSymptoms,resolvedSymptoms,activeMeds,inactiveMeds,allSymptoms,medications,messages,insights,timelineByDate,timelineDates});
      setPdfDone(true);setTimeout(()=>setPdfDone(false),3000);
    } catch(err){ console.error("PDF export failed:",err);alert("PDF export failed. Please try again."); }
    setPdfLoading(false);
  };

  const inputStyle={background:"#0f172a",border:"1px solid #334155",borderRadius:10,padding:"9px 14px",color:"white",fontSize:14,outline:"none",width:"100%"};

  const Section=({title,icon,children})=>(
    <div style={{background:"#0d1526",border:"1px solid #1a2744",borderRadius:16,overflow:"hidden",marginBottom:16}}>
      <div style={{padding:"11px 18px",background:"#0a1120",borderBottom:"1px solid #1a2744",display:"flex",alignItems:"center",gap:8}}>
        <span style={{fontSize:15}}>{icon}</span>
        <span style={{fontSize:13,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:".05em"}}>{title}</span>
      </div>
      <div style={{padding:"16px 18px"}}>{children}</div>
    </div>
  );

  const EmptyNote=({text})=>(<p style={{margin:0,fontSize:13,color:"#334155",fontStyle:"italic"}}>{text}</p>);

  return (
    <div style={{flex:1,overflowY:"auto",minHeight:0,padding:"28px 32px",background:"#080f20"}}>
      <div style={{maxWidth:820,margin:"0 auto"}}>

        <div style={{background:"linear-gradient(135deg,#0c2a4a,#071a2e)",border:"1px solid #1e3a5f",borderRadius:20,padding:"24px 28px",marginBottom:24,display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:16}}>
          <div>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:6}}>
              <span style={{fontSize:28}}>🩺</span>
              <h2 style={{margin:0,fontSize:22,fontWeight:800,color:"#f1f5f9"}}>Patient Report</h2>
            </div>
            <p style={{margin:0,fontSize:13,color:"#475569"}}>Generated by CareSync AI · {reportDate}</p>
            <p style={{margin:"4px 0 0",fontSize:11,color:"#334155"}}>For informational use only. Always consult a qualified doctor.</p>
          </div>
          <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
            <button onClick={handleCopy}
              style={{background:copied?"#065f46":"#0f172a",border:`1px solid ${copied?"#065f46":"#1e3a5f"}`,color:copied?"#4ade80":"#94a3b8",padding:"9px 16px",borderRadius:12,cursor:"pointer",fontSize:13,fontWeight:600,transition:"all .3s",display:"flex",alignItems:"center",gap:7}}>
              {copied?"✅ Copied!":"📋 Copy Summary"}
            </button>
            <button onClick={handleExportPDF} disabled={pdfLoading}
              style={{background:pdfDone?"linear-gradient(135deg,#065f46,#047857)":pdfLoading?"linear-gradient(135deg,#0e4f6b,#065e82)":"linear-gradient(135deg,#0891b2,#0e7490)",border:"none",color:"white",padding:"9px 20px",borderRadius:12,cursor:pdfLoading?"not-allowed":"pointer",fontSize:13,fontWeight:700,boxShadow:pdfLoading?"none":"0 0 20px rgba(8,145,178,0.4)",transition:"all .3s",display:"flex",alignItems:"center",gap:8,opacity:pdfLoading?0.85:1}}>
              {pdfLoading?(<><span style={{display:"inline-block",width:13,height:13,border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"white",borderRadius:"50%",animation:"spin 0.7s linear infinite"}}/>Generating PDF...</>):pdfDone?<>✅ PDF Downloaded!</>:<>⬇️ Download PDF</>}
            </button>
          </div>
        </div>

        <div style={{background:"#0d1526",border:"1px solid #1a2744",borderRadius:16,padding:"18px 20px",marginBottom:16,display:"flex",gap:14}}>
          <div style={{flex:1}}>
            <label style={{fontSize:11,color:"#64748b",fontWeight:600,textTransform:"uppercase",letterSpacing:".06em",display:"block",marginBottom:6}}>Patient Name (optional)</label>
            <input value={patientName} onChange={e=>setPatientName(e.target.value)} placeholder="Enter patient name"
              style={inputStyle} onFocus={e=>e.target.style.borderColor="#22d3ee"} onBlur={e=>e.target.style.borderColor="#334155"} />
          </div>
          <div style={{width:140}}>
            <label style={{fontSize:11,color:"#64748b",fontWeight:600,textTransform:"uppercase",letterSpacing:".06em",display:"block",marginBottom:6}}>Age</label>
            <input value={patientAge} onChange={e=>setPatientAge(e.target.value)} placeholder="e.g. 28"
              style={inputStyle} onFocus={e=>e.target.style.borderColor="#22d3ee"} onBlur={e=>e.target.style.borderColor="#334155"} />
          </div>
        </div>

        <div style={{display:"flex",gap:12,marginBottom:20,flexWrap:"wrap"}}>
          {[
            {label:"Active Symptoms",value:activeSymptoms.length,color:"#f87171",bg:"#1c0a0a"},
            {label:"Resolved",value:resolvedSymptoms.length,color:"#4ade80",bg:"#071d13"},
            {label:"Active Meds",value:activeMeds.length,color:"#38bdf8",bg:"#071a2e"},
            {label:"Past Meds",value:inactiveMeds.length,color:"#c084fc",bg:"#130d1f"},
            {label:"Chat Messages",value:messages.filter(m=>m.sender==="user").length,color:"#fb923c",bg:"#1f0d07"},
          ].map(s=>(
            <div key={s.label} style={{flex:1,minWidth:110,background:s.bg,border:`1px solid ${s.color}33`,borderRadius:14,padding:"12px 14px"}}>
              <div style={{fontSize:24,fontWeight:800,color:s.color}}>{s.value}</div>
              <div style={{fontSize:11,color:"#475569",marginTop:2}}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{background:"linear-gradient(135deg,#071a2e,#062033)",border:"1px solid #1e3a5f",borderRadius:12,padding:"12px 18px",marginBottom:20,display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:20}}>📄</span>
          <div>
            <p style={{margin:0,fontSize:12,fontWeight:700,color:"#7dd3fc"}}>Export a professional PDF report</p>
            <p style={{margin:"2px 0 0",fontSize:11,color:"#475569"}}>Clean white A4 format with cover page, symptom tables, medication cards, timeline, and AI insights.</p>
          </div>
          <button onClick={handleExportPDF} disabled={pdfLoading}
            style={{marginLeft:"auto",flexShrink:0,background:"#0891b2",border:"none",color:"white",padding:"7px 16px",borderRadius:10,cursor:pdfLoading?"not-allowed":"pointer",fontSize:12,fontWeight:700}}>
            {pdfLoading?"⏳":"⬇️ PDF"}
          </button>
        </div>

        <Section title="Current / Active Symptoms" icon="🔴">
          {activeSymptoms.length===0?<EmptyNote text="No active symptoms recorded."/>:(
            <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
              {activeSymptoms.map(r=>(
                <div key={r.id} style={{background:"#1c0a0a",border:"1px solid #7f1d1d",borderRadius:20,padding:"5px 14px",display:"flex",alignItems:"center",gap:6}}>
                  <div style={{width:6,height:6,borderRadius:"50%",background:"#ef4444",flexShrink:0}}/>
                  <span style={{fontSize:13,color:"#fca5a5",textTransform:"capitalize",fontWeight:600}}>{r.label}</span>
                  <span style={{fontSize:11,color:"#475569"}}>· {r.date}</span>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title="Resolved Symptoms" icon="✅">
          {resolvedSymptoms.length===0?<EmptyNote text="No resolved symptoms yet."/>:(
            <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
              {resolvedSymptoms.map(r=>(
                <div key={r.id} style={{background:"#071d13",border:"1px solid #166534",borderRadius:20,padding:"5px 14px",display:"flex",alignItems:"center",gap:6}}>
                  <div style={{width:6,height:6,borderRadius:"50%",background:"#4ade80",flexShrink:0}}/>
                  <span style={{fontSize:13,color:"#86efac",textTransform:"capitalize",fontWeight:600}}>{r.label}</span>
                  <span style={{fontSize:11,color:"#475569"}}>· {r.date}</span>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title="Current Medications" icon="💊">
          {activeMeds.length===0?<EmptyNote text="No active medications tracked."/>:(
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {activeMeds.map(m=>(
                <div key={m.id} style={{background:"#071a2e",border:"1px solid #1e3a5f",borderRadius:12,padding:"11px 16px",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
                  <div>
                    <span style={{fontSize:14,fontWeight:700,color:"#e2e8f0",textTransform:"capitalize"}}>{m.medicine}</span>
                    {m.dosage&&<span style={{fontSize:13,color:"#38bdf8",marginLeft:8}}>{m.dosage}</span>}
                    {m.reason&&<span style={{fontSize:12,color:"#64748b",marginLeft:8}}>· {m.reason}</span>}
                  </div>
                  <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                    <span style={{background:"#0c2a4a",color:"#7dd3fc",fontSize:11,padding:"2px 10px",borderRadius:20}}>⏱ {m.frequency}</span>
                    {m.startDate&&<span style={{background:"#0c2a4a",color:"#7dd3fc",fontSize:11,padding:"2px 10px",borderRadius:20}}>📅 Since {m.startDate}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>

        {inactiveMeds.length>0&&(
          <Section title="Past Medications" icon="📁">
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {inactiveMeds.map(m=>(
                <div key={m.id} style={{background:"#0a0f1a",border:"1px solid #1a2744",borderRadius:12,padding:"10px 16px",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8,opacity:0.8}}>
                  <span style={{fontSize:13,color:"#64748b",textTransform:"capitalize"}}>{m.medicine}{m.dosage&&` ${m.dosage}`}</span>
                  <span style={{fontSize:11,color:"#334155"}}>{m.startDate}{m.endDate&&` → ${m.endDate}`}</span>
                </div>
              ))}
            </div>
          </Section>
        )}

        <Section title="Consultation Timeline" icon="📋">
          {timelineDates.length===0?<EmptyNote text="No chat history available."/>:(
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {timelineDates.map((date,di)=>{
                const msgs=timelineByDate[date];const isOpen=openDates[date]??(di===0);
                return (
                  <div key={date} style={{border:"1px solid #1e3a5f",borderRadius:12,overflow:"hidden"}}>
                    <button onClick={()=>toggleDate(date)}
                      style={{width:"100%",background:"#0a1829",border:"none",padding:"10px 16px",display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer"}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <span style={{background:"#0c4a6e",color:"#38bdf8",fontSize:11,fontWeight:700,padding:"2px 10px",borderRadius:20}}>📅 {date}</span>
                        <span style={{color:"#475569",fontSize:12}}>{msgs.length} message{msgs.length>1?"s":""}</span>
                      </div>
                      <span style={{color:"#38bdf8",fontSize:16,transform:isOpen?"rotate(180deg)":"rotate(0deg)",transition:"transform .2s",display:"inline-block"}}>▼</span>
                    </button>
                    {isOpen&&(
                      <div style={{background:"#080f20",borderTop:"1px solid #1a2744",padding:"12px 16px",display:"flex",flexDirection:"column",gap:8}}>
                        {msgs.map((text,mi)=>(
                          <div key={mi} style={{display:"flex",gap:10,alignItems:"flex-start"}}>
                            <div style={{width:6,height:6,borderRadius:"50%",background:"#0891b2",flexShrink:0,marginTop:6}}/>
                            <span style={{fontSize:13,color:"#cbd5e1",lineHeight:1.6}}>{text}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Section>

        <div style={{background:"#0d1526",border:"1px solid #1a2744",borderRadius:16,overflow:"hidden",marginBottom:16}}>
          <div style={{padding:"11px 18px",background:"#0a1120",borderBottom:"1px solid #1a2744",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontSize:15}}>🧠</span>
              <span style={{fontSize:13,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:".05em"}}>General Health Insights</span>
              <span style={{background:"#0c4a6e",color:"#38bdf8",fontSize:10,padding:"2px 8px",borderRadius:20,fontWeight:700}}>AI Powered</span>
            </div>
            <button onClick={fetchInsights} disabled={loadingInsights||allSymptoms.length===0}
              style={{background:loadingInsights?"#0e4f6b":allSymptoms.length===0?"#1a2744":"#0891b2",border:"none",color:allSymptoms.length===0?"#334155":"white",padding:"6px 16px",borderRadius:10,cursor:allSymptoms.length===0?"not-allowed":"pointer",fontSize:12,fontWeight:700,transition:"all .2s"}}>
              {loadingInsights?"⏳ Analysing...":insights?"🔄 Re-Analyse":"✨ Analyse Health"}
            </button>
          </div>
          <div style={{padding:"18px"}}>
            {recurringSymptoms.length>0&&(
              <div style={{marginBottom:16}}>
                <p style={{margin:"0 0 8px",fontSize:11,color:"#64748b",fontWeight:600,textTransform:"uppercase",letterSpacing:".05em"}}>Detected Recurring Symptoms</p>
                <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                  {recurringSymptoms.map(([symptom,count])=>(
                    <div key={symptom} style={{background:"#1f0a00",border:"1px solid #c2410c",borderRadius:20,padding:"4px 12px",display:"flex",alignItems:"center",gap:6}}>
                      <span style={{fontSize:12,color:"#fb923c",textTransform:"capitalize",fontWeight:600}}>{symptom}</span>
                      <span style={{background:"#c2410c",color:"white",fontSize:10,fontWeight:700,padding:"1px 6px",borderRadius:10}}>×{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {!insights&&!loadingInsights&&(
              <div style={{textAlign:"center",padding:"28px 0"}}>
                <div style={{fontSize:40,marginBottom:10}}>🧠</div>
                <p style={{margin:"0 0 6px",fontSize:14,color:"#475569",fontWeight:600}}>AI Health Pattern Analysis</p>
                <p style={{margin:0,fontSize:12,color:"#334155",maxWidth:340,marginInline:"auto",lineHeight:1.7}}>
                  Click <strong style={{color:"#38bdf8"}}>Analyse Health</strong> to get AI insights on patterns, flags, and a wellness score.
                </p>
              </div>
            )}
            {loadingInsights&&(
              <div style={{textAlign:"center",padding:"28px 0"}}>
                <div style={{display:"flex",justifyContent:"center",gap:6,marginBottom:12}}>
                  {[0,150,300].map((d,i)=>(<div key={i} style={{width:8,height:8,background:"#38bdf8",borderRadius:"50%",animation:"bounce 1s infinite",animationDelay:`${d}ms`}}/>))}
                </div>
                <p style={{margin:0,fontSize:13,color:"#475569"}}>Analysing your health patterns...</p>
              </div>
            )}
            {insights&&!loadingInsights&&(
              <div style={{lineHeight:1.8,fontSize:13}}>
                {insights.split("\n").map((line,i)=>{
                  if(!line.trim())return <div key={i} style={{height:6}}/>;
                  if(/^\*\*(.+)\*\*$/.test(line))return <p key={i} style={{margin:"12px 0 6px",fontWeight:700,color:"#38bdf8",fontSize:14}}>{line.replace(/\*\*/g,"")}</p>;
                  if(line.startsWith("- ")||line.startsWith("• "))return(
                    <div key={i} style={{display:"flex",gap:8,marginBottom:5,alignItems:"flex-start"}}>
                      <span style={{color:"#0891b2",fontWeight:700,flexShrink:0,marginTop:2}}>•</span>
                      <span style={{color:"#cbd5e1"}}>{line.slice(2).replace(/\*\*([^*]+)\*\*/g,(_,t)=>t)}</span>
                    </div>
                  );
                  return <p key={i} style={{margin:"0 0 4px",color:"#94a3b8"}}>{line.replace(/\*\*/g,"")}</p>;
                })}
              </div>
            )}
          </div>
        </div>

        <Section title="Doctor's Notes (editable)" icon="✏️">
          <textarea
            placeholder="Space for doctor to add notes, diagnosis, or follow-up instructions..."
            style={{width:"100%",minHeight:100,background:"#080f20",border:"1px solid #1e3a5f",borderRadius:10,padding:"12px 14px",color:"#cbd5e1",fontSize:13,outline:"none",resize:"vertical",lineHeight:1.6}}
            onFocus={e=>e.target.style.borderColor="#38bdf8"}
            onBlur={e=>e.target.style.borderColor="#1e3a5f"}
          />
        </Section>

        <div style={{background:"#0a1120",border:"1px solid #1a2744",borderRadius:12,padding:"12px 16px",marginTop:8,display:"flex",gap:10,alignItems:"flex-start"}}>
          <span style={{fontSize:16,flexShrink:0}}>⚠️</span>
          <p style={{margin:0,fontSize:12,color:"#475569",lineHeight:1.7}}>
            This report is AI-generated based on self-reported symptoms and should not replace professional medical advice.
            Always consult a licensed healthcare provider for diagnosis and treatment.
          </p>
        </div>
      </div>
    </div>
  );
}