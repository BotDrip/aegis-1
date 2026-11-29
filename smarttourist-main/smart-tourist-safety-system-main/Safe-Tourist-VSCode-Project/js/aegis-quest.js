'use strict';
/* ============================================================================
   AEGISTRAVEL v9 · EXPLORER QUEST ENGINE & AWWWARDS INTERACTION LAYER
   ----------------------------------------------------------------------------
   Playful, gamified, fully functional tourist experience layered cleanly over
   the tactical command console, Leaflet map, Pan-India MLRisk engine and
   SHA-256 evidence ledger.
   ========================================================================== */
(function () {
  const $ = (id) => document.getElementById(id);
  const txt = (v) => (typeof esc === 'function' ? esc(v) : String(v == null ? '' : v));
  const QUEST_KEY = 'sts_aegis_quest_v1';

  /* ------------------------------------------------------------- level math */
  const LEVELS = [
    { level: 1, min: 0,    title: 'Backpacker' },
    { level: 2, min: 150,  title: 'Pathseeker' },
    { level: 3, min: 380,  title: 'Trailblazer' },
    { level: 4, min: 700,  title: 'Compass Guardian' },
    { level: 5, min: 1150, title: 'Meridian Legend' },
    { level: 6, min: 1700, title: 'Apex Voyager' }
  ];

  function levelInfo(xp) {
    let cur = LEVELS[0];
    let next = LEVELS[1];
    for (let i = 0; i < LEVELS.length; i++) {
      if (xp >= LEVELS[i].min) {
        cur = LEVELS[i];
        next = LEVELS[i + 1] || null;
      }
    }
    const span = next ? Math.max(1, next.min - cur.min) : 500;
    const progress = next ? Math.min(100, Math.round(((xp - cur.min) / span) * 100)) : 100;
    return { level: cur.level, title: cur.title, min: cur.min, nextMin: next ? next.min : cur.min, progress, isMax: !next };
  }

  /* --------------------------------------------------------------- datasets */
  const HERO_PREVIEWS = {
    mumbai: {
      lat: 18.9220, lng: 72.8347,
      title: 'QUEST PREVIEW · MUMBAI COASTAL WALK',
      coords: '18.9220, 72.8347 · RISK 88',
      quest: 'Mumbai Walk', xp: '+120 XP', desc: '4 checkpoints · 1 scam check',
      score: '88 / 100', haven: 'Gateway Safe Haven 90 m',
      unit: 'unit MUM-04 standing by', sla: '38 s'
    },
    goa: {
      lat: 15.5439, lng: 73.7553,
      title: 'QUEST PREVIEW · GOA SUNSET COASTAL RUN',
      coords: '15.5439, 73.7553 · RISK 84',
      quest: 'Goa Coastal', xp: '+150 XP', desc: '4 checkpoints · beach patrol',
      score: '84 / 100', haven: 'Calangute Haven 140 m',
      unit: 'unit GOA-02 coastal squad', sla: '42 s'
    },
    ladakh: {
      lat: 34.1526, lng: 77.5771,
      title: 'QUEST PREVIEW · LADAKH HIGH-ALTITUDE CONVOY',
      coords: '34.1526, 77.5771 · RISK 61',
      quest: 'Ladakh Convoy', xp: '+220 XP', desc: '4 checkpoints · 3,500 m alt',
      score: '61 / 100', haven: 'Leh Rescue Post 620 m',
      unit: 'unit LAD-01 mountain EMS', sla: '54 s'
    },
    jaipur: {
      lat: 26.9239, lng: 75.8267,
      title: 'QUEST PREVIEW · JAIPUR ROYAL BAZAAR TRAIL',
      coords: '26.9239, 75.8267 · RISK 79',
      quest: 'Jaipur Trail', xp: '+140 XP', desc: '4 checkpoints · bazaar scam guard',
      score: '79 / 100', haven: 'City Palace Kiosk 110 m',
      unit: 'unit JAI-03 heritage patrol', sla: '36 s'
    },
    hampi: {
      lat: 15.3350, lng: 76.4600,
      title: 'QUEST PREVIEW · HAMPI HERITAGE RIVER RUN',
      coords: '15.3350, 76.4600 · RISK 86',
      quest: 'Hampi Ruins', xp: '+180 XP', desc: '4 checkpoints · coracle crossing',
      score: '86 / 100', haven: 'Virupaksha Post 180 m',
      unit: 'unit HMP-02 ranger unit', sla: '44 s'
    }
  };

  const AEGIS_QUESTS = [
    {
      id: 'mumbai',
      city: 'Mumbai',
      state: 'Maharashtra',
      stampCode: 'MUM',
      title: 'Mumbai Heritage Safe-Walk',
      subtitle: 'Iconic harbourfront promenade, scam checkpoints & marine corridor',
      difficulty: 'Easy',
      duration: '12 min',
      xpReward: 120,
      coinReward: 60,
      accent: '#00F0FF',
      zoom: 14,
      checkpoints: [
        {
          name: 'Gateway of India Plaza',
          lat: 18.9220, lng: 72.8347,
          tag: 'START · SAFE ZONE',
          story: 'You arrive at the basalt arch overlooking the Arabian Sea. Footfall is lively and police patrol visibility is high.',
          prompt: 'A tout offers a "VIP speedboat shortcut" to Elephanta Caves for ₹2,500 cash instead of the official ₹150 jetty ticket.',
          choices: [
            { label: 'Decline & buy at the official MTDC jetty counter', safe: true, xp: 35, feedback: 'Smart move! Official MTDC ferries have regulated fares, lifejackets, and manifest logs.' },
            { label: 'Pay ₹2,500 cash to skip the queue', safe: false, xp: 10, feedback: 'Watch out — unscheduled private boats lack safety manifests and inflate fares 10×.' }
          ]
        },
        {
          name: 'Colaba Causeway Arcade',
          lat: 18.9186, lng: 72.8304,
          tag: 'MARKET CHECKPOINT',
          story: 'Bustling street stalls, vintage cafes, and dense evening traffic. Community Scam Radar flags occasional meter-refusal cabs here.',
          prompt: 'You hail a cab toward Marine Drive. The driver says the meter is "broken" and quotes ₹600 flat.',
          choices: [
            { label: 'Step out & book a metered cab or verified app ride', safe: true, xp: 35, feedback: 'Correct! Standard minimum metered fare for this 2 km hop is under ₹50.' },
            { label: 'Accept ₹600 to save 2 minutes', safe: false, xp: 10, feedback: 'Overcharging hotspot confirmed — always insist on the digital meter or verified ride.' }
          ]
        },
        {
          name: 'Colaba Tourist Police Kiosk',
          lat: 18.9266, lng: 72.8317,
          tag: 'SAFE HAVEN VERIFIED',
          story: '24/7 bilingual tourist assistance desk with drinking water, first aid, and instant QR Digital ID verification.',
          prompt: 'Checkpoint scan: How do you sync your Digital Tourist Passport with the responder grid?',
          choices: [
            { label: 'Flash rotating 9-second QR + tap "I’m Safe" pulse', safe: true, xp: 30, feedback: 'Verified! Your SHA-256 identity hash and pulse timestamp are anchored.' },
            { label: 'Write down your card PIN for identification', safe: false, xp: 5, feedback: 'Never share financial PINs — Aegis QR uses zero-knowledge rotating tokens.' }
          ]
        },
        {
          name: 'Marine Drive Queen’s Necklace',
          lat: 18.9433, lng: 72.8235,
          tag: 'FINALE · SUNSET PROMENADE',
          story: 'Golden hour along the sweeping C-shaped bay. Coastal sea breeze, well-lit promenade, and active crowd guardianship.',
          prompt: 'High tide waves are splashing over the tetrapods during sunset surge. Final move?',
          choices: [
            { label: 'Enjoy sunset from the main paved promenade & seal log', safe: true, xp: 40, feedback: 'Quest complete! Zero anomalies logged and your Mumbai Passport Stamp is sealed.' },
            { label: 'Climb onto the wet tetrapod rocks for a selfie', safe: false, xp: 15, feedback: 'Wet tetrapods cause frequent ankle injuries during tide surges — stay on the promenade.' }
          ]
        }
      ]
    },
    {
      id: 'goa',
      city: 'Panaji',
      state: 'Goa',
      stampCode: 'GOA',
      title: 'Goa Sunset Coastal Run',
      subtitle: 'Beach patrol corridor, cliff viewpoints & Latin Quarter haven',
      difficulty: 'Easy',
      duration: '14 min',
      xpReward: 150,
      coinReward: 80,
      accent: '#FFB020',
      zoom: 12,
      checkpoints: [
        {
          name: 'Calangute Lifeguard Tower',
          lat: 15.5439, lng: 73.7553,
          tag: 'COASTAL START',
          story: 'Warm Arabian Sea surf and red-yellow flags fluttering on the shoreline indicate strong rip currents.',
          prompt: 'Red flags are posted on this stretch of beach, yet a group nearby wades waist-deep. Your call?',
          choices: [
            { label: 'Stay in the flagged safe swim zone near lifeguards', safe: true, xp: 40, feedback: 'Rip currents pull silently offshore — Drishti lifeguards mark safe lanes for a reason.' },
            { label: 'Swim beyond the buoys for better waves', safe: false, xp: 10, feedback: 'Red flags mean zero swimming. Always respect coastal patrol advisories.' }
          ]
        },
        {
          name: 'Anjuna Cliff Trail',
          lat: 15.5736, lng: 73.7407,
          tag: 'SCENIC RIDGE',
          story: 'Laterite cliffs overlooking the sea. Dusk settles fast and unlit dirt shortcuts drop toward rocky coves.',
          prompt: 'It is 19:15 and you want to return to your rented scooter. Which path do you choose?',
          choices: [
            { label: 'Take the lit main cafe lane & arm 15-min Safety Pulse', safe: true, xp: 40, feedback: 'Dead-man Safety Pulse + well-lit paths cut night exposure penalty by 70%.' },
            { label: 'Cut across the dark unlit cliff shortcut alone', safe: false, xp: 10, feedback: 'Unlit laterite drops + low telecom signal spike night risk.' }
          ]
        },
        {
          name: 'Fontainhas Latin Quarter',
          lat: 15.4979, lng: 73.8304,
          tag: 'HERITAGE HAVEN',
          story: 'Pastel Portuguese-era lanes, boutique bakeries, and verified CCTV heritage corridor.',
          prompt: 'A café Wi-Fi asks you to install a "certificate profile" to access free internet.',
          choices: [
            { label: 'Decline profile install & use cellular or verified hotspot', safe: true, xp: 35, feedback: 'Great cyber-hygiene! Rogue Wi-Fi profiles can intercept session tokens.' },
            { label: 'Install the unknown certificate anyway', safe: false, xp: 10, feedback: 'Never install untrusted root certificates on public travel Wi-Fi.' }
          ]
        },
        {
          name: 'Panaji Mandovi Promenade',
          lat: 15.4989, lng: 73.8278,
          tag: 'FINALE · SAFE HARBOUR',
          story: 'Riverfront lights shimmer across the Mandovi. Your coastal transit is verified clean.',
          prompt: 'Seal your Goa coastal log and claim your holographic Goa stamp?',
          choices: [
            { label: 'Seal SHA-256 trip block & stamp Passport', safe: true, xp: 45, feedback: 'Stamped! Goa Coastal Guardian added to your traveler dossier.' }
          ]
        }
      ]
    },
    {
      id: 'ladakh',
      city: 'Leh',
      state: 'Ladakh',
      stampCode: 'LAD',
      title: 'Ladakh High-Altitude Convoy',
      subtitle: '3,500 m acclimatization route, dead-zone beacon & mountain rescue',
      difficulty: 'Challenging',
      duration: '16 min',
      xpReward: 220,
      coinReward: 120,
      accent: '#25E6A5',
      zoom: 12,
      checkpoints: [
        {
          name: 'Leh Main Bazaar',
          lat: 34.1642, lng: 77.5848,
          tag: '3,500 M BASE',
          story: 'Crisp Himalayan air at 3,500 m. Telecom towers are strong in town, but mountain passes ahead have frequent dead-zones.',
          prompt: 'Day 1 arrival in Leh: you feel a mild headache and want to ride up Khardung La (5,359 m) immediately.',
          choices: [
            { label: 'Rest 24–48h to acclimatize, hydrate & cache offline SOS', safe: true, xp: 55, feedback: 'Textbook acclimatization! Caching offline beacons ensures zero-signal readiness.' },
            { label: 'Sprint straight to 5,359 m on Day 1', safe: false, xp: 15, feedback: 'Acute Mountain Sickness (AMS) escalates rapidly above 3,500 m without rest.' }
          ]
        },
        {
          name: 'Shanti Stupa Ridge',
          lat: 34.1742, lng: 77.5754,
          tag: 'ALTITUDE CHECK',
          story: 'Panoramic view of the Indus valley. Temperatures drop 12°C within 20 minutes after sunset.',
          prompt: 'Phone battery drops to 18% in the freezing wind while navigating back.',
          choices: [
            { label: 'Engage Stealth Low-Power + cache offline GPS beacon', safe: true, xp: 55, feedback: 'Stealth mode disables heavy shaders and stores an IndexedDB emergency beacon!' },
            { label: 'Keep max screen brightness & 4K video streaming', safe: false, xp: 15, feedback: 'Cold lithium batteries fail suddenly below 20% — preserve power early.' }
          ]
        },
        {
          name: 'Hall of Fame Rescue Post',
          lat: 34.1566, lng: 77.5473,
          tag: 'HIGH-ALTITUDE HAVEN',
          story: 'Medical oxygen station and highway convoy checkpoint staffed by mountain responders.',
          prompt: 'Your convoy notices a companion showing dizziness and slurred speech.',
          choices: [
            { label: 'Descend immediately & alert Rescue Post oxygen bay', safe: true, xp: 55, feedback: 'Immediate descent + oxygen is the gold standard for severe altitude illness.' },
            { label: 'Give them coffee and keep climbing higher', safe: false, xp: 10, feedback: 'Never ascend with neurological AMS symptoms — descend at once.' }
          ]
        },
        {
          name: 'Magnetic Hill Lookout',
          lat: 34.1704, lng: 77.3522,
          tag: 'FINALE · INDUS CORRIDOR',
          story: 'Optical illusion valley road framed by ochre peaks. Your offline beacon synced cleanly upon signal return.',
          prompt: 'Complete the Ladakh Convoy mission and seal your expedition stamp?',
          choices: [
            { label: 'Complete expedition & claim Ladakh Stamp', safe: true, xp: 60, feedback: 'High-Altitude Nomad unlocked! +220 XP expedition bonus awarded.' }
          ]
        }
      ]
    },
    {
      id: 'jaipur',
      city: 'Jaipur',
      state: 'Rajasthan',
      stampCode: 'JAI',
      title: 'Jaipur Royal Bazaar Trail',
      subtitle: 'Pink City gates, gem-scam defense & hilltop fort safe corridor',
      difficulty: 'Medium',
      duration: '13 min',
      xpReward: 140,
      coinReward: 75,
      accent: '#FF6B9E',
      zoom: 13,
      checkpoints: [
        {
          name: 'Hawa Mahal Facade',
          lat: 26.9239, lng: 75.8267,
          tag: 'PINK CITY START',
          story: 'Morning light hits 953 sandstone jharokhas. Crowds gather along Sireh Deori Bazaar.',
          prompt: 'Someone tells you Hawa Mahal is "closed for a private royal ceremony" and offers a ride to a "relative’s gem factory" instead.',
          choices: [
            { label: 'Check official monument hours & ignore the detour', safe: true, xp: 40, feedback: 'Classic "closed attraction" diversion spotted! You kept your route clean.' },
            { label: 'Follow them to the gem showroom', safe: false, xp: 10, feedback: 'Diversion scam detected — Isolation Forest flags off-corridor factory detours.' }
          ]
        },
        {
          name: 'Johari Bazaar Arcade',
          lat: 26.9182, lng: 75.8261,
          tag: 'SCAM RADAR ACTIVE',
          story: 'Famous jewelry and textile quarter. High footfall calls for smart bag & payment habits.',
          prompt: 'A vendor urges you to pay via a handwritten QR sticker taped over the counter terminal.',
          choices: [
            { label: 'Verify merchant name in UPI/POS & keep receipt', safe: true, xp: 40, feedback: 'Always confirm the verified merchant ID before authorizing any tap or QR scan.' },
            { label: 'Scan the loose sticker without checking', safe: false, xp: 10, feedback: 'Tampered QR stickers redirect funds to fraud accounts.' }
          ]
        },
        {
          name: 'City Palace Tourist Desk',
          lat: 26.9258, lng: 75.8237,
          tag: 'SAFE HAVEN',
          story: 'Certified heritage security hub with multilingual support and shaded rest courtyard.',
          prompt: 'Share your planned fort ascent with your Safety Pulse?',
          choices: [
            { label: 'Arm 30-min Safety Pulse before heading up the ridge', safe: true, xp: 35, feedback: 'Armed! Auto-SOS protects you on the winding hill climb.' }
          ]
        },
        {
          name: 'Nahargarh Sunset Ridge',
          lat: 26.9373, lng: 75.8155,
          tag: 'FINALE · ARAVALLI OVERLOOK',
          story: 'The entire Pink City glows amber below the ramparts as dusk settles.',
          prompt: 'Seal your Royal Bazaar trail on the blockchain ledger?',
          choices: [
            { label: 'Seal trail & unlock Jaipur Stamp', safe: true, xp: 45, feedback: 'Jaipur Pink City Scout stamp unlocked!' }
          ]
        }
      ]
    },
    {
      id: 'hampi',
      city: 'Hampi',
      state: 'Karnataka',
      stampCode: 'HMP',
      title: 'Hampi Ruins & River Crossing',
      subtitle: 'UNESCO boulder temples, sunrise ridge & Tungabhadra coracle haven',
      difficulty: 'Medium',
      duration: '15 min',
      xpReward: 180,
      coinReward: 95,
      accent: '#8B5CF6',
      zoom: 14,
      checkpoints: [
        {
          name: 'Virupaksha Temple Gopuram',
          lat: 15.3350, lng: 76.4600,
          tag: 'HERITAGE START',
          story: 'Ancient granite colonnades and towering gopuram rising above the Hampi Bazaar.',
          prompt: 'A stranger hands you a flower garland and insists on a ₹500 "mandatory temple blessing fee".',
          choices: [
            { label: 'Politely decline unsolicited items & use official counters', safe: true, xp: 45, feedback: 'Boundary respected! Official temple receipts are clearly posted.' },
            { label: 'Hand over ₹500 out of pressure', safe: false, xp: 10, feedback: 'Unsolicited "gift" pressure is a classic tourist trap.' }
          ]
        },
        {
          name: 'Hemakuta Hill Boulders',
          lat: 15.3324, lng: 76.4583,
          tag: 'TERRAIN CHECK',
          story: 'Granite slabs warm in the afternoon sun with steep drop-offs and wandering macaques.',
          prompt: 'Monkeys eye the open snack pouch on the side of your daypack.',
          choices: [
            { label: 'Zip snacks inside bag & stay on marked stone steps', safe: true, xp: 45, feedback: 'Zero wildlife snatching and safe footing on granite slabs!' },
            { label: 'Hold out food for a close-up photo', safe: false, xp: 10, feedback: 'Feeding wildlife triggers aggressive grabbing and scratches.' }
          ]
        },
        {
          name: 'Tungabhadra Coracle Jetty',
          lat: 15.3369, lng: 76.4622,
          tag: 'RIVER SAFE HAVEN',
          story: 'Round bamboo coracles ferry travelers across the river under clear sightlines.',
          prompt: 'Before stepping into a coracle across the river, what is the safety check?',
          choices: [
            { label: 'Confirm lifejacket availability & daytime crossing schedule', safe: true, xp: 45, feedback: 'Verified! River crossings are safe during daylight with proper gear.' },
            { label: 'Cross in pitch darkness without lights or vests', safe: false, xp: 10, feedback: 'Submerged boulders make night crossings hazardous.' }
          ]
        },
        {
          name: 'Vittala Stone Chariot',
          lat: 15.3422, lng: 76.4754,
          tag: 'FINALE · UNESCO MARVEL',
          story: 'Musical pillars and the iconic stone chariot bathed in late-afternoon gold.',
          prompt: 'Claim your Hampi Heritage Seeker Passport Stamp?',
          choices: [
            { label: 'Seal expedition & stamp Passport', safe: true, xp: 55, feedback: 'Hampi Heritage Seeker stamp sealed in your Digital Passport!' }
          ]
        }
      ]
    }
  ];

  const AEGIS_ARCADE = [
    {
      id: 'arc-1',
      city: 'Delhi · Airport Arrival',
      tag: 'TRANSIT SCAM',
      question: 'A "helpful" driver outside Terminal 3 claims your hotel area is "under curfew / flooded" and offers to take you to a "government tourist office" instead.',
      options: [
        { text: 'Call your hotel directly & use official prepaid taxi counter', ok: true, xp: 45, why: 'The "hotel closed / street flooded" routine is the #1 arrival diversion scam. Always verify directly with your hotel.' },
        { text: 'Follow them to the private tourist office for rebooking', ok: false, xp: 10, why: 'Unofficial "tourist offices" sell wildly overpriced packages or fake bookings.' }
      ]
    },
    {
      id: 'arc-2',
      city: 'Mumbai · Colaba',
      tag: 'DIGITAL SAFETY',
      question: 'Your phone is at 12% battery in an unfamiliar neighborhood at 22:30. What gives you maximum survival safety?',
      options: [
        { text: 'Enable Aegis Stealth Mode + cache offline SOS beacon + walk to nearest Safe Haven', ok: true, xp: 50, why: 'Stealth mode cuts power draw and locks your exact coordinates in IndexedDB before the battery dies.' },
        { text: 'Keep GPS + brightness at 100% and hope you reach the hotel', ok: false, xp: 10, why: 'If the phone dies mid-route without a cached beacon, responders lose your last location.' }
      ]
    },
    {
      id: 'arc-3',
      city: 'Aurangabad · Ajanta Caves',
      tag: 'FAKE GUIDES',
      question: 'Outside the monument gate, someone flashes an unnumbered lanyard and demands ₹1,800 for a "mandatory fast-track pass".',
      options: [
        { text: 'Verify official ASI QR ticket booth & check Scam Radar', ok: true, xp: 45, why: 'ASI monuments use official counters or online QR tickets — never unnumbered cash lanyards.' },
        { text: 'Pay cash so you do not miss entry', ok: false, xp: 10, why: 'Scammers bank on urgency. Official counters never charge surprise cash premiums.' }
      ]
    },
    {
      id: 'arc-4',
      city: 'Bhandardara · Monsoon',
      tag: 'TERRAIN HAZARD',
      question: 'Aegis geofence flashes RED ("Restricted Zone: Dam Overflow Area") while clouds gather upstream, though the riverbed looks dry right now.',
      options: [
        { text: 'Exit the riverbed immediately to higher ground', ok: true, xp: 50, why: 'Dam sluice releases raise water levels within minutes even when skies directly overhead are clear.' },
        { text: 'Stay another 15 minutes for drone footage', ok: false, xp: 10, why: 'Flash surges leave almost zero escape time from low riverbeds.' }
      ]
    },
    {
      id: 'arc-5',
      city: 'Bengaluru · Cab Transit',
      tag: 'ROUTE INTEGRITY',
      question: 'At 23:40 your cab takes an unexpected 400 m turn away from the main highway and slows down. Aegis Isolation Forest alerts +0.72.',
      options: [
        { text: 'Verify route with driver, share live Aegis payload with kin & stay near lit shops', ok: true, xp: 55, why: 'Early deviation awareness + instant emergency payload sharing deters escalation.' },
        { text: 'Mute notifications and put headphones back on', ok: false, xp: 10, why: 'Never ignore late-night trajectory anomalies without verifying.' }
      ]
    },
    {
      id: 'arc-6',
      city: 'Ladakh · Nubra Valley',
      tag: 'TELECOM DEAD-ZONE',
      question: 'You are entering a 60 km valley with zero cellular signal for the next 2 hours.',
      options: [
        { text: 'Arm Safety Pulse for 120 min & pre-copy compressed SMS SOS payload', ok: true, xp: 50, why: 'If you fail to check in once signal returns or deadline hits, Tier-1 dispatch triggers automatically.' },
        { text: 'Turn off location services completely', ok: false, xp: 10, why: 'GPS satellites work without cellular data — keep GPS breadcrumbs logging locally.' }
      ]
    }
  ];

  const AEGIS_BADGES = [
    { id: 'first_ping',   icon: '♡', title: 'First Pulse',      desc: 'Confirm safe with the Dead-Man Safety Pulse', xp: 40 },
    { id: 'scam_buster',  icon: '⚡', title: 'Scam Buster',      desc: 'Ace 3+ challenges in the Scam Buster Arcade', xp: 60 },
    { id: 'quest_hero',   icon: '★', title: 'Trail Finisher',   desc: 'Complete any interactive City Quest', xp: 80 },
    { id: 'nomad_3',      icon: '◈', title: 'Pan-India Nomad',  desc: 'Collect 3+ India Passport Stamps', xp: 75 },
    { id: 'explorer_6',   icon: '❖', title: 'Grand Explorer',   desc: 'Collect 6+ India Passport Stamps', xp: 120 },
    { id: 'night_owl',    icon: '☾', title: 'Night Watch',      desc: 'Run a Night-Shift ML risk assessment', xp: 35 },
    { id: 'crypto_guard', icon: '◆', title: 'Ledger Auditor',   desc: 'Verify SHA-256 chain integrity in ID Vault', xp: 40 },
    { id: 'community',    icon: '▲', title: 'Radar Scout',      desc: 'Submit or upvote a Scam Radar report', xp: 40 }
  ];

  const LEADERBOARD_SEED = [
    { name: 'Diya Sharma',    city: 'Goa',       xp: 940, stamps: 7, title: 'Compass Guardian' },
    { name: 'Kabir Malhotra', city: 'Ladakh',    xp: 680, stamps: 5, title: 'Trailblazer' },
    { name: 'Saanvi Iyer',    city: 'Mumbai',    xp: 430, stamps: 4, title: 'Trailblazer' },
    { name: 'Vivaan Nair',    city: 'Hampi',     xp: 240, stamps: 2, title: 'Pathseeker' },
    { name: 'Riya Bose',      city: 'Jaipur',    xp: 110, stamps: 1, title: 'Backpacker' }
  ];

  /* ----------------------------------------------------------- state & save */
  const Q = {
    xp: 40,
    coins: 20,
    streak: 1,
    combo: 0,
    bestCombo: 0,
    sound: true,
    stamps: [],          // [{ code, name, region, score, ts, hash }]
    badges: [],          // ['first_ping', ...]
    completedQuests: [], // ['mumbai', ...]
    answeredArcade: {},  // { 'arc-1': true/false }
    checkedPrep: {},     // { 'prep-key': true }
    nightTested: false,
    ledgerVerified: false,
    radarActions: 0,
    pulseCount: 0,
    tab: 'quests',       // 'quests' | 'arcade' | 'passport' | 'prep'
    activeQuest: null,   // { id, step, moving, answers: [], startedAt }
    questLayers: null,
    heroDest: 'mumbai',
    landingQuizDone: false
  };

  function saveQ() {
    try {
      localStorage.setItem(QUEST_KEY, JSON.stringify({
        xp: Q.xp, coins: Q.coins, streak: Q.streak, combo: Q.combo, bestCombo: Q.bestCombo,
        sound: Q.sound, stamps: Q.stamps, badges: Q.badges, completedQuests: Q.completedQuests,
        answeredArcade: Q.answeredArcade, checkedPrep: Q.checkedPrep,
        nightTested: Q.nightTested, ledgerVerified: Q.ledgerVerified,
        radarActions: Q.radarActions, pulseCount: Q.pulseCount,
        tab: Q.tab, activeQuest: Q.activeQuest
      }));
    } catch (e) {}
  }

  function loadQ() {
    try {
      const s = JSON.parse(localStorage.getItem(QUEST_KEY) || 'null');
      if (s && typeof s === 'object') Object.assign(Q, s);
    } catch (e) {}
  }
  loadQ();

  /* --------------------------------------------------------------- audio fx */
  function playSfx(kind) {
    if (!Q.sound || typeof aegisBlip !== 'function') return;
    try {
      if (kind === 'click') aegisBlip(640, 0.05, 'sine', 0.03);
      else if (kind === 'xp') {
        aegisBlip(740, 0.08, 'triangle', 0.05);
        setTimeout(() => aegisBlip(988, 0.11, 'triangle', 0.05), 65);
      } else if (kind === 'stamp') {
        aegisBlip(220, 0.09, 'square', 0.06);
        setTimeout(() => aegisBlip(880, 0.14, 'sine', 0.06), 75);
      } else if (kind === 'success') {
        [523, 659, 784].forEach((f, i) => setTimeout(() => aegisBlip(f, 0.12, 'triangle', 0.05), i * 65));
      } else if (kind === 'levelup') {
        [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => aegisBlip(f, 0.16, 'triangle', 0.06), i * 80));
      } else if (kind === 'warn') {
        aegisBlip(260, 0.14, 'sawtooth', 0.04);
      }
    } catch (e) {}
  }

  window.aegisToggleSound = function () {
    Q.sound = !Q.sound;
    saveQ();
    paintSoundButtons();
    if (Q.sound) playSfx('xp');
    if (typeof toast === 'function') toast(Q.sound ? 'Tactile sound FX enabled' : 'Sound FX muted', 'info');
  };

  function paintSoundButtons() {
    ['sfxToggle', 'landingSfxToggle'].forEach((id) => {
      const b = $(id);
      if (!b) return;
      b.textContent = Q.sound ? '🔊 SFX' : '🔇 Muted';
      b.setAttribute('aria-pressed', Q.sound ? 'true' : 'false');
    });
  }

  /* ---------------------------------------------------------- confetti + xp */
  function confettiBurst(count) {
    if (document.body.classList.contains('lite')) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = $('fxConfetti');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth, h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#00F0FF', '#25E6A5', '#FFB020', '#8B5CF6', '#FF6B9E', '#FFFFFF'];
    const n = count || 68;
    const parts = [];
    for (let i = 0; i < n; i++) {
      const angle = (Math.random() * Math.PI) - Math.PI / 2;
      const spd = 4 + Math.random() * 9;
      parts.push({
        x: w * (0.3 + Math.random() * 0.4),
        y: h * 0.36,
        vx: Math.sin(angle) * spd * (Math.random() > 0.5 ? 1 : -1) * 1.4,
        vy: -Math.cos(angle) * spd - 2,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        col: colors[i % colors.length],
        life: 1
      });
    }
    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.28; p.vx *= 0.99; p.rot += p.vrot;
        p.life -= 0.014;
        if (p.life <= 0 || p.y > h + 20) continue;
        alive++;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive > 0 && frame < 140) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, w, h);
    }
    requestAnimationFrame(tick);
  }

  function floatXP(text, tone) {
    const host = $('xpFloatLayer');
    if (!host) return;
    const el = document.createElement('div');
    el.className = 'xp-float ' + (tone || 'cyan');
    el.textContent = text;
    el.style.left = (46 + (Math.random() * 12 - 6)) + '%';
    host.appendChild(el);
    setTimeout(() => { try { el.remove(); } catch (e) {} }, 1700);
  }

  function awardXP(amount, reason, coins) {
    const before = levelInfo(Q.xp).level;
    Q.xp += Math.max(0, Math.round(amount));
    if (coins) Q.coins += Math.round(coins);
    const after = levelInfo(Q.xp);
    saveQ();
    paintQuestChrome();
    floatXP('+' + Math.round(amount) + ' XP' + (reason ? ' · ' + reason : ''), 'cyan');
    if (after.level > before) {
      playSfx('levelup');
      confettiBurst(90);
      setTimeout(() => floatXP('LEVEL ' + after.level + ' · ' + after.title.toUpperCase() + '!', 'gold'), 260);
      if (typeof toast === 'function') toast('Level Up! You are now Level ' + after.level + ' ' + after.title, 'success');
      if (typeof aegisLedgerAppend === 'function') {
        aegisLedgerAppend('EXPLORER_LEVEL_UP', 'Explorer reached Level ' + after.level, { level: after.level, title: after.title, xp: Q.xp });
      }
    } else {
      playSfx('xp');
    }
    evaluateBadges();
  }

  function unlockBadge(id) {
    if (Q.badges.includes(id)) return;
    const b = AEGIS_BADGES.find(x => x.id === id);
    if (!b) return;
    Q.badges.push(id);
    Q.xp += b.xp;
    saveQ();
    playSfx('success');
    confettiBurst(55);
    floatXP('BADGE: ' + b.title.toUpperCase() + ' (+' + b.xp + ' XP)', 'mint');
    if (typeof aegisNotify === 'function') aegisNotify('ok', 'Badge unlocked · ' + b.title, b.desc);
    paintQuestChrome();
  }

  function evaluateBadges() {
    if (Q.pulseCount >= 1) unlockBadge('first_ping');
    const arcadeCorrect = Object.values(Q.answeredArcade).filter(Boolean).length;
    if (arcadeCorrect >= 3) unlockBadge('scam_buster');
    if (Q.completedQuests.length >= 1) unlockBadge('quest_hero');
    if (Q.stamps.length >= 3) unlockBadge('nomad_3');
    if (Q.stamps.length >= 6) unlockBadge('explorer_6');
    if (Q.nightTested) unlockBadge('night_owl');
    if (Q.ledgerVerified) unlockBadge('crypto_guard');
    if (Q.radarActions >= 1) unlockBadge('community');
  }

  function unlockStamp(code, name, region, score) {
    const key = String(code || name).toUpperCase().slice(0, 6);
    if (Q.stamps.some(s => s.code === key && s.name === name)) return false;
    const stamp = {
      code: key,
      name: name || region || 'India',
      region: region || 'India',
      score: Math.round(score != null ? score : 85),
      ts: new Date().toISOString(),
      hash: (typeof sha256HexSync === 'function' ? sha256HexSync(key + '|' + name + '|' + Date.now()).slice(0, 10) : Math.random().toString(16).slice(2, 12)).toUpperCase()
    };
    Q.stamps.unshift(stamp);
    saveQ();
    playSfx('stamp');
    confettiBurst(64);
    floatXP('STAMP UNLOCKED · ' + stamp.name.toUpperCase(), 'gold');
    if (typeof aegisNotify === 'function') aegisNotify('ok', 'Passport Stamp Unlocked!', stamp.name + ' (' + stamp.region + ') · Safety ' + stamp.score + '/100');
    awardXP(60, 'New Stamp', 30);
    evaluateBadges();
    return true;
  }

  /* ----------------------------------------------------------- chrome paint */
  function paintQuestChrome() {
    const info = levelInfo(Q.xp);
    const lvl = $('xpLvlText');
    const bar = $('xpBarMini');
    const num = $('xpNumText');
    if (lvl) lvl.textContent = 'LVL ' + info.level;
    if (bar) bar.style.width = info.progress + '%';
    if (num) num.textContent = Q.xp + ' XP';
    paintSoundButtons();
  }

  /* ------------------------------------------------- landing interactivity */
  window.aegisHeroPreview = function (key, silent) {
    const d = HERO_PREVIEWS[key];
    if (!d) return;
    Q.heroDest = key;
    if (!silent) playSfx('click');
    document.querySelectorAll('#heroDestPills .dest-pill').forEach(b => {
      b.classList.toggle('active', b.dataset.dest === key);
    });
    let liveScore = d.score;
    let liveHaven = d.haven;
    let liveCoords = d.coords;
    let liveAdvisory = 'SHA-256 verified badge';
    let liveStatus = 'UNLOCKABLE';
    if (typeof MLRisk !== 'undefined' && typeof MLRisk.classifyAt === 'function' && d.lat != null) {
      try {
        const ml = MLRisk.classifyAt(d.lat, d.lng);
        liveScore = ml.score + ' / 100';
        liveCoords = d.lat.toFixed(4) + ', ' + d.lng.toFixed(4) + ' · ' + ml.label + ' (' + ml.score + ')';
        if (ml.havens && ml.havens[0]) {
          liveHaven = ml.havens[0].name + ' · ' + ml.havens[0].distance + ' m';
        }
        if (ml.factors && ml.factors[0]) {
          liveAdvisory = ml.factors[0].label + ' (' + ml.confidence + '% conf)';
        }
        liveStatus = ml.label;
      } catch (e) {}
    }
    const set = (id, html) => { const el = $(id); if (el) el.innerHTML = html; };
    set('heroChipA', '<span>EXPLORER QUEST</span><b>' + txt(d.quest) + ' <span class="up">' + txt(d.xp) + '</span></b><span>' + txt(d.desc) + '</span>');
    set('heroChipB', '<span>SAFETY SCORE</span><b class="mono">' + txt(liveScore) + '</b><span>' + txt(liveHaven) + '</span>');
    set('heroChipC', '<span>ML ADVISORY</span><b class="up">' + txt(liveStatus) + '</b><span>' + txt(liveAdvisory) + '</span>');
    set('heroChipD', '<span>LIVE TELEMETRY</span><b>' + txt(d.sla) + ' <span class="up">▲</span></b><span>' + txt(d.unit) + '</span>');
    const st = $('heroStageTitle'), sc = $('heroStageCoords');
    if (st) st.textContent = d.title;
    if (sc) sc.textContent = liveCoords;
    const stage = $('heroStage');
    if (stage) {
      stage.setAttribute('data-atmosphere', key);
      stage.classList.remove('pulse-flash');
      void stage.offsetWidth;
      stage.classList.add('pulse-flash');
    }
  };

  window.aegisLandingQuizPick = function (btn, isSafe) {
    const fb = $('landingQuizFeedback');
    const wrap = $('landingMiniQuiz');
    if (wrap) {
      wrap.querySelectorAll('button').forEach(b => b.classList.remove('selected-ok', 'selected-bad'));
      if (btn) btn.classList.add(isSafe ? 'selected-ok' : 'selected-bad');
    }
    if (isSafe) {
      playSfx('success');
      confettiBurst(45);
      if (fb) fb.innerHTML = '<b style="color:var(--mint)">✓ Spot on! +75 XP pre-loaded.</b> Official MTDC jetties have fixed tariffs and safety manifests.';
      if (!Q.landingQuizDone) {
        Q.landingQuizDone = true;
        Q.xp += 75;
        saveQ();
      }
    } else {
      playSfx('warn');
      if (fb) fb.innerHTML = '<b style="color:#FF8DAB">▲ Tourist trap!</b> Private touts inflate fares 10× and skip Coast Guard passenger logs. Try the official counter!';
    }
  };

  window.aegisLandingQuickChallenge = function () {
    const fb = $('landingQuizFeedback');
    if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  window.aegisStartGuestQuest = function (questId) {
    playSfx('success');
    if (typeof loginGuest === 'function') {
      loginGuest();
    }
    const qid = questId || Q.heroDest || 'mumbai';
    setTimeout(() => {
      if (typeof aegisBoot === 'function') aegisBoot();
      aegisStartCityQuest(qid, false);
      if (typeof aegisGoto === 'function') aegisGoto('quests');
    }, 80);
  };

  /* --------------------------------------------------- magnetic reticle fx */
  function initReticle() {
    const ret = $('fxReticle');
    const lbl = $('fxReticleLabel');
    if (!ret) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let tx = -200, ty = -200, cx = -200, cy = -200, visible = false, raf = 0;

    function loop() {
      raf = 0;
      if (document.body.classList.contains('lite') || !visible) {
        ret.classList.remove('on');
        return;
      }
      cx += (tx - cx) * 0.24;
      cy += (ty - cy) * 0.24;
      ret.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      if (Math.abs(tx - cx) > 0.4 || Math.abs(ty - cy) > 0.4) {
        raf = requestAnimationFrame(loop);
      }
    }

    document.addEventListener('pointermove', (ev) => {
      if (ev.pointerType === 'touch' || document.body.classList.contains('lite')) {
        ret.classList.remove('on');
        return;
      }
      tx = ev.clientX;
      ty = ev.clientY;
      visible = true;
      ret.classList.add('on');
      const target = ev.target && ev.target.closest ? ev.target.closest('[data-cursor], button, a, .quest-card, .stamp-card') : null;
      if (target) {
        const label = target.getAttribute('data-cursor') || '';
        ret.classList.add('active');
        if (lbl) lbl.textContent = label;
        ret.classList.toggle('has-label', !!label);
      } else {
        ret.classList.remove('active', 'has-label');
        if (lbl) lbl.textContent = '';
      }
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      visible = false;
      ret.classList.remove('on');
    });
  }

  /* ----------------------------------------------------- scroll choreography */
  function initScrollReveal() {
    if (!('IntersectionObserver' in window)) return;
    const els = document.querySelectorAll('.landing-section, .feature-card, .price-card, .quest-showcase-card');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach((el) => {
      el.classList.add('reveal-ready');
      io.observe(el);
    });
  }

  /* -------------------------------------------------------- playable quests */
  function getQuest(id) {
    return AEGIS_QUESTS.find(q => q.id === id) || AEGIS_QUESTS[0];
  }

  window.aegisStartCityQuest = function (questId, goCommand) {
    const q = getQuest(questId);
    Q.activeQuest = {
      id: q.id,
      step: 0,
      answers: [],
      startedAt: new Date().toISOString()
    };
    saveQ();
    playSfx('success');
    const cp0 = q.checkpoints[0];
    if (typeof aegisFlyTo === 'function' && cp0) {
      aegisFlyTo(cp0.lat, cp0.lng, q.city);
    }
    if (typeof aegisLedgerAppend === 'function') {
      aegisLedgerAppend('QUEST_STARTED', 'Explorer Quest started · ' + q.title, { quest: q.id, city: q.city });
    }
    if (typeof aegisNotify === 'function') {
      aegisNotify('ok', 'Quest active · ' + q.title, 'Navigate all ' + q.checkpoints.length + ' checkpoints to earn +' + q.xpReward + ' XP & the ' + q.city + ' Stamp.');
    }
    if (goCommand && typeof aegisGoto === 'function') {
      aegisGoto('command');
    } else if (typeof render === 'function' && S.page === 'quests') {
      render();
    }
    setTimeout(() => drawQuestMapLayer(), 180);
  };

  function ensureQuestLayer() {
    if (!window.L || typeof CMAP === 'undefined' || !CMAP || !CMAP.m) return null;
    if (!Q.questLayers || Q.questLayers._map !== CMAP.m) {
      Q.questLayers = L.layerGroup().addTo(CMAP.m);
    }
    return Q.questLayers;
  }

  function drawQuestMapLayer() {
    const grp = ensureQuestLayer();
    if (!grp) return;
    grp.clearLayers();
    if (!Q.activeQuest) return;
    const q = getQuest(Q.activeQuest.id);
    const pts = q.checkpoints.map(c => [c.lat, c.lng]);
    L.polyline(pts, { color: q.accent || '#00F0FF', weight: 3, dashArray: '8 8', opacity: 0.9 }).addTo(grp);

    q.checkpoints.forEach((cp, idx) => {
      const done = idx < Q.activeQuest.step;
      const current = idx === Q.activeQuest.step;
      const color = done ? '#25E6A5' : current ? '#FFB020' : '#00F0FF';
      const html = '<div class="q-pin ' + (done ? 'done' : current ? 'cur' : '') + '" style="--qc:' + color + '"><span>' + (done ? '✓' : (idx + 1)) + '</span></div>';
      const mk = L.marker([cp.lat, cp.lng], {
        icon: L.divIcon({ className: 'quest-div-icon', html, iconSize: [28, 28], iconAnchor: [14, 14] })
      }).addTo(grp);
      mk.bindTooltip('<b>' + (idx + 1) + '. ' + txt(cp.name) + '</b><br/>' + (done ? 'Completed' : current ? 'Active checkpoint — click to interact!' : 'Upcoming'), { direction: 'top' });
      mk.on('click', () => {
        if (idx <= Q.activeQuest.step) aegisOpenCheckpointModal(idx);
        else if (typeof toast === 'function') toast('Complete checkpoint ' + (Q.activeQuest.step + 1) + ' first!', 'info');
      });
    });
  }

  window.aegisAdvanceQuestOnMap = function () {
    if (!Q.activeQuest) {
      aegisStartCityQuest('mumbai', true);
      return;
    }
    const q = getQuest(Q.activeQuest.id);
    const step = Math.min(Q.activeQuest.step, q.checkpoints.length - 1);
    const cp = q.checkpoints[step];
    if (cp && typeof CMAP !== 'undefined' && CMAP && CMAP.m) {
      const subj = typeof aegisSubject === 'function' ? aegisSubject() : null;
      if (subj) { subj.lat = cp.lat; subj.lng = cp.lng; subj.accuracy = 12; subj.locationSource = 'gps'; }
      try { S.loc = { lat: cp.lat, lng: cp.lng, accuracy: 12 }; } catch (e) {}
      CMAP.m.flyTo([cp.lat, cp.lng], q.zoom || 14, { animate: true, duration: 0.7 });
      if (typeof aegisDrawSubject === 'function') aegisDrawSubject();
      if (typeof aegisPaintLive === 'function') aegisPaintLive();
    }
    aegisOpenCheckpointModal(step);
  };

  window.aegisOpenCheckpointModal = function (stepIdx) {
    if (!Q.activeQuest || typeof openModal !== 'function') return;
    const q = getQuest(Q.activeQuest.id);
    const idx = stepIdx != null ? stepIdx : Q.activeQuest.step;
    const cp = q.checkpoints[idx];
    if (!cp) return;
    playSfx('click');
    openModal(
      '<button class="icon-btn modal-x" onclick="closeModal()" aria-label="Close">✕</button>' +
      '<div class="hstack" style="gap:8px;margin-bottom:6px">' +
        '<span class="badge cyan">CHECKPOINT ' + (idx + 1) + ' / ' + q.checkpoints.length + '</span>' +
        '<span class="kicker">' + txt(cp.tag) + '</span>' +
      '</div>' +
      '<h2 style="margin:4px 0 6px">' + txt(cp.name) + '</h2>' +
      '<p class="lead-sm" style="margin:0 0 12px">' + txt(cp.story) + '</p>' +
      '<div class="quest-encounter-box">' +
        '<div class="kicker" style="color:var(--amber-ink)">TOURIST DECISION</div>' +
        '<p style="margin:6px 0 12px;font-weight:600;font-size:13.5px">' + txt(cp.prompt) + '</p>' +
        '<div class="stack" style="gap:8px">' +
          cp.choices.map((c, ci) =>
            '<button class="btn quest-choice-btn" onclick="aegisResolveCheckpoint(' + idx + ',' + ci + ')">' +
              '<span>' + txt(c.label) + '</span><span class="chip">+' + c.xp + ' XP</span>' +
            '</button>'
          ).join('') +
        '</div>' +
      '</div>' +
      '<div id="cpResultArea"></div>'
    );
  };

  window.aegisResolveCheckpoint = function (idx, choiceIdx) {
    if (!Q.activeQuest) return;
    const q = getQuest(Q.activeQuest.id);
    const cp = q.checkpoints[idx];
    const ch = cp && cp.choices[choiceIdx];
    if (!ch) return;

    const alreadyPassed = idx < Q.activeQuest.step;
    const resEl = $('cpResultArea');
    if (resEl) {
      resEl.innerHTML =
        '<div class="notice ' + (ch.safe ? 'safe' : 'warning') + '" style="margin-top:12px">' +
          '<b>' + (ch.safe ? '✓ Smart Explorer Choice!' : '▲ Heads Up — Safety Tip') + '</b><br/>' + txt(ch.feedback) +
        '</div>' +
        '<div class="actions" style="justify-content:flex-end;margin-top:12px">' +
          '<button class="btn primary" onclick="closeModal();aegisContinueAfterCheckpoint()">' +
            (idx + 1 >= q.checkpoints.length ? 'Finish Quest &amp; Claim Stamp →' : 'Walk to Next Checkpoint →') +
          '</button>' +
        '</div>';
    }

    if (!alreadyPassed) {
      Q.activeQuest.answers.push({ idx, safe: ch.safe });
      Q.activeQuest.step = idx + 1;
      saveQ();
      awardXP(ch.xp, ch.safe ? 'Smart Choice' : 'Checkpoint', ch.safe ? 15 : 5);

      const nextCp = q.checkpoints[Q.activeQuest.step];
      if (nextCp) {
        const subj = typeof aegisSubject === 'function' ? aegisSubject() : null;
        if (subj) { subj.lat = nextCp.lat; subj.lng = nextCp.lng; }
        try { S.loc = { lat: nextCp.lat, lng: nextCp.lng, accuracy: 14 }; } catch (e) {}
      }

      if (Q.activeQuest.step >= q.checkpoints.length) {
        if (!Q.completedQuests.includes(q.id)) Q.completedQuests.push(q.id);
        awardXP(q.xpReward, q.city + ' Quest Bonus', q.coinReward);
        unlockStamp(q.stampCode, q.city, q.state, 92);
        if (typeof aegisLedgerAppend === 'function') {
          aegisLedgerAppend('QUEST_COMPLETED', 'Completed ' + q.title, { quest: q.id, xp: q.xpReward, stamp: q.stampCode });
        }
        Q.activeQuest = null;
        saveQ();
      }
      drawQuestMapLayer();
      paintQuestHudBar();
      if (S.page === 'quests' && typeof render === 'function') render();
    }
  };

  window.aegisContinueAfterCheckpoint = function () {
    if (Q.activeQuest && S.page === 'command') {
      const q = getQuest(Q.activeQuest.id);
      const cp = q.checkpoints[Q.activeQuest.step];
      if (cp && typeof CMAP !== 'undefined' && CMAP && CMAP.m) {
        CMAP.m.flyTo([cp.lat, cp.lng], q.zoom || 14, { animate: true, duration: 0.8 });
        if (typeof aegisDrawSubject === 'function') aegisDrawSubject();
      }
    }
    paintQuestHudBar();
    if (S.page === 'quests' && typeof render === 'function') render();
  };

  window.aegisQuitQuest = function () {
    Q.activeQuest = null;
    saveQ();
    drawQuestMapLayer();
    paintQuestHudBar();
    if (S.page === 'quests' && typeof render === 'function') render();
  };

  /* --------------------------------------------------- scam buster arcade */
  window.aegisAnswerArcade = function (id, optIdx) {
    const item = AEGIS_ARCADE.find(a => a.id === id);
    if (!item) return;
    const opt = item.options[optIdx];
    if (!opt) return;
    const firstTry = Q.answeredArcade[id] === undefined;
    if (firstTry) {
      Q.answeredArcade[id] = !!opt.ok;
      if (opt.ok) {
        Q.combo += 1;
        Q.bestCombo = Math.max(Q.bestCombo, Q.combo);
        const mult = Q.combo >= 4 ? 2 : Q.combo >= 2 ? 1.5 : 1;
        awardXP(Math.round(opt.xp * mult), 'Arcade ' + mult + 'x', 20);
      } else {
        Q.combo = 0;
        playSfx('warn');
        awardXP(opt.xp, 'Lesson Learned', 5);
      }
      saveQ();
    } else {
      playSfx(opt.ok ? 'success' : 'warn');
    }
    const host = $('arcadeFb-' + id);
    if (host) {
      host.innerHTML = '<div class="notice ' + (opt.ok ? 'safe' : 'warning') + '" style="margin-top:8px;font-size:11.5px">' +
        '<b>' + (opt.ok ? '✓ Correct Defense!' : '▲ Scam Trap Triggered') + '</b> · ' + txt(opt.why) + '</div>';
    }
    if (S.page === 'quests') {
      const stats = $('arcadeComboChip');
      if (stats) stats.textContent = 'COMBO ' + Q.combo + 'x · BEST ' + Q.bestCombo + 'x';
      const aced = $('arcadeAcedBadge');
      if (aced) {
        const right = Object.values(Q.answeredArcade).filter(Boolean).length;
        aced.textContent = right + ' / ' + AEGIS_ARCADE.length + ' ACED';
      }
    }
  };

  /* --------------------------------------------------- checklist readiness */
  function buildDynamicChecklist() {
    const p = (typeof aegisPoint === 'function') ? aegisPoint() : { lat: 19.076, lng: 72.8777 };
    const ml = (typeof MLRisk !== 'undefined') ? MLRisk : null;
    const cls = ml ? ml.classifyAt(p.lat, p.lng, { hour: 13 }) : { city: 'Mumbai', region: 'Maharashtra', score: 85, features: {} };
    const nr = ml ? ml.nearestRegion(p.lat, p.lng) : null;
    const f = (nr && nr.region && nr.region.f) || { te: 35, ni: 40, tc: 25, cw: 60, alt: 50 };

    const items = [
      { id: 'prep-id', title: 'Generate & cache SHA-256 Digital ID QR', tag: 'CORE', xp: 20 },
      { id: 'prep-pulse', title: 'Arm Dead-Man Safety Pulse before solo transit', tag: 'PULSE', xp: 25 },
      { id: 'prep-beacon', title: 'Cache offline IndexedDB emergency coordinates', tag: 'OFFLINE', xp: 20 }
    ];
    if (f.alt >= 1200 || f.te >= 65) {
      items.push({ id: 'prep-alt', title: 'High-terrain / altitude gear, hydration & 24h rest plan', tag: 'TERRAIN', xp: 30 });
    }
    if (f.tc >= 45) {
      items.push({ id: 'prep-deadzone', title: 'Copy compressed SMS SOS payload for telecom dead-zones', tag: 'DEAD-ZONE', xp: 30 });
    }
    if (f.cw >= 55) {
      items.push({ id: 'prep-scam', title: 'Review local Scam Radar & official prepaid transit counters', tag: 'SCAM GUARD', xp: 25 });
    }
    if (f.ni >= 45) {
      items.push({ id: 'prep-night', title: 'Test Night-Shift ML risk prior & mark nearest Safe Haven', tag: 'NIGHT', xp: 25 });
    }
    return { cls, items };
  }

  window.aegisTogglePrep = function (id, xp) {
    const was = !!Q.checkedPrep[id];
    Q.checkedPrep[id] = !was;
    saveQ();
    if (!was) awardXP(xp || 20, 'Trip Ready', 10);
    else playSfx('click');
    if (S.page === 'quests' && typeof render === 'function') render();
  };

  /* --------------------------------------------------- quests page builder */
  window.aegisQuestTab = function (tab) {
    Q.tab = tab;
    saveQ();
    playSfx('click');
    if (typeof render === 'function') render();
  };

  function questTabQuestsHTML() {
    const active = Q.activeQuest;
    const activeQ = active ? getQuest(active.id) : null;
    const activeHTML = activeQ ? (
      '<div class="card active-quest-banner">' +
        '<div class="between">' +
          '<div><span class="badge cyan">ACTIVE MISSION</span><h3 style="margin:6px 0 2px">' + txt(activeQ.title) + '</h3>' +
          '<div class="muted" style="font-size:12px">Checkpoint ' + (active.step + 1) + ' of ' + activeQ.checkpoints.length + ' · ' + txt(activeQ.checkpoints[Math.min(active.step, activeQ.checkpoints.length - 1)].name) + '</div></div>' +
          '<div class="hstack">' +
            '<button class="btn primary" onclick="aegisOpenCheckpointModal(' + active.step + ')">Play Checkpoint ' + (active.step + 1) + ' →</button>' +
            '<button class="btn" onclick="aegisGoto(\'command\');setTimeout(aegisAdvanceQuestOnMap,260)">View on Live Map</button>' +
            '<button class="btn tiny ghost" onclick="aegisQuitQuest()">Abandon</button>' +
          '</div>' +
        '</div>' +
        '<div class="quest-progress-track"><i style="width:' + Math.round((active.step / activeQ.checkpoints.length) * 100) + '%"></i></div>' +
      '</div>'
    ) : '';

    const cards = AEGIS_QUESTS.map((q) => {
      const done = Q.completedQuests.includes(q.id);
      const isCur = active && active.id === q.id;
      return '<article class="quest-card ' + (done ? 'completed' : '') + (isCur ? ' running' : '') + '">' +
        '<div class="between" style="margin-bottom:8px">' +
          '<span class="badge ' + (done ? 'safe' : 'cyan') + '">' + (done ? '✓ STAMPED' : txt(q.difficulty.toUpperCase())) + '</span>' +
          '<span class="xp-chip">+' + q.xpReward + ' XP · ' + q.coinReward + ' COINS</span>' +
        '</div>' +
        '<h3>' + txt(q.title) + '</h3>' +
        '<p class="muted" style="font-size:12px;margin:4px 0 12px">' + txt(q.subtitle) + '</p>' +
        '<div class="quest-stops">' +
          q.checkpoints.map((c, i) => '<span><i>' + (i + 1) + '</i>' + txt(c.name) + '</span>').join('') +
        '</div>' +
        '<div class="hstack" style="margin-top:14px;justify-content:space-between">' +
          '<span class="kicker">' + txt(q.city) + ' · ' + txt(q.duration) + '</span>' +
          '<div class="hstack">' +
            '<button class="btn tiny" onclick="aegisStartCityQuest(\'' + q.id + '\', false);setTimeout(()=>aegisOpenCheckpointModal(0),140)">Play Here</button>' +
            '<button class="btn tiny primary" onclick="aegisStartCityQuest(\'' + q.id + '\', true)">Launch on Map →</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');

    return activeHTML + '<div class="quest-grid">' + cards + '</div>';
  }

  function questTabArcadeHTML() {
    const total = AEGIS_ARCADE.length;
    const solved = Object.keys(Q.answeredArcade).length;
    const right = Object.values(Q.answeredArcade).filter(Boolean).length;
    return '<div class="card" style="margin-bottom:14px">' +
      '<div class="between">' +
        '<div><span class="eyebrow no-rule">Street-smart simulator</span><h3 style="margin:4px 0 2px">Scam Buster Arcade</h3>' +
        '<p class="muted" style="font-size:12px;margin:0">Spot real Indian travel traps before they happen. Chain consecutive right answers for up to 2× XP multiplier!</p></div>' +
        '<div class="hstack">' +
          '<span class="chip" id="arcadeComboChip">COMBO ' + Q.combo + 'x · BEST ' + Q.bestCombo + 'x</span>' +
          '<span class="badge safe" id="arcadeAcedBadge">' + right + ' / ' + total + ' ACED</span>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="arcade-grid">' +
      AEGIS_ARCADE.map((a) => {
        const ans = Q.answeredArcade[a.id];
        const safeOpt = a.options.find(o => o.ok) || a.options[0];
        const savedFb = ans !== undefined
          ? '<div class="notice ' + (ans ? 'safe' : 'warning') + '" style="margin-top:8px;font-size:11.5px"><b>' + (ans ? '✓ Correct Defense!' : '▲ Review Tip') + '</b> · ' + txt(safeOpt.why) + '</div>'
          : '';
        return '<article class="card arcade-card">' +
          '<div class="between" style="margin-bottom:6px"><span class="badge ' + (ans === true ? 'safe' : ans === false ? 'warning' : 'cyan') + '">' + txt(a.tag) + '</span><span class="kicker">' + txt(a.city) + '</span></div>' +
          '<p style="font-size:13px;font-weight:600;margin:6px 0 12px">' + txt(a.question) + '</p>' +
          '<div class="stack" style="gap:7px">' +
            a.options.map((o, oi) => '<button class="btn tiny wide arcade-opt" onclick="aegisAnswerArcade(\'' + a.id + '\',' + oi + ')">' + txt(o.text) + '</button>').join('') +
          '</div>' +
          '<div id="arcadeFb-' + a.id + '">' + savedFb + '</div>' +
        '</article>';
      }).join('') +
    '</div>';
  }

  function questTabPassportHTML() {
    const stampsHTML = Q.stamps.length
      ? Q.stamps.map((s) =>
        '<div class="stamp-card unlocked">' +
          '<div class="stamp-seal"><b>' + txt(s.code) + '</b><span>AEGIS VERIFIED</span></div>' +
          '<div class="stamp-meta"><b>' + txt(s.name) + '</b><small>' + txt(s.region) + ' · Risk ' + s.score + '/100</small><code>#' + txt(s.hash) + '</code></div>' +
        '</div>'
      ).join('')
      : '<div class="feed-empty" style="grid-column:1/-1">No stamps sealed yet. Fly to any Indian city in Command Center or complete a Quest!</div>';

    const badgesHTML = AEGIS_BADGES.map((b) => {
      const got = Q.badges.includes(b.id);
      return '<div class="badge-tile ' + (got ? 'got' : '') + '">' +
        '<div class="bt-ico">' + b.icon + '</div>' +
        '<div><b>' + txt(b.title) + '</b><small>' + txt(b.desc) + '</small></div>' +
        '<span class="chip">' + (got ? '✓ UNLOCKED' : '+' + b.xp + ' XP') + '</span>' +
      '</div>';
    }).join('');

    return '<div class="split-2">' +
      '<div class="card">' +
        '<div class="panel-title"><h4>India Destination Passport</h4><span class="chip">' + Q.stamps.length + ' / 36+ stamps</span></div>' +
        '<p class="lead-sm" style="margin-top:0">Discover any Indian state or city via Pan-India Search or finish a City Quest to stamp your cryptographic passport.</p>' +
        '<div class="hstack" style="margin-bottom:12px">' +
          '<button class="btn tiny primary" onclick="aegisRandomExplore()">🎲 Surprise Destination Stamp</button>' +
          '<button class="btn tiny" onclick="aegisGoto(\'command\')">Open India Map →</button>' +
        '</div>' +
        '<div class="stamp-grid">' + stampsHTML + '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="panel-title"><h4>Explorer Achievement Badges</h4><span class="chip">' + Q.badges.length + ' / ' + AEGIS_BADGES.length + '</span></div>' +
        '<div class="stack" style="gap:8px">' + badgesHTML + '</div>' +
      '</div>' +
    '</div>';
  }

  function questTabPrepHTML() {
    const { cls, items } = buildDynamicChecklist();
    const doneCount = items.filter(i => Q.checkedPrep[i.id]).length;
    const pct = Math.round((doneCount / Math.max(1, items.length)) * 100);

    const meName = (S.user && S.user.name) || 'Guest Explorer';
    const board = LEADERBOARD_SEED.concat([{ name: meName + ' (You)', city: cls.city || cls.region || 'India', xp: Q.xp, stamps: Q.stamps.length, title: levelInfo(Q.xp).title, isMe: true }])
      .sort((a, b) => b.xp - a.xp);

    return '<div class="split-2">' +
      '<div class="card">' +
        '<div class="between"><div><span class="eyebrow no-rule">ML-adapted checklist</span><h3 style="margin:4px 0 2px">Readiness for ' + txt(cls.city || cls.region) + '</h3></div><span class="badge ' + (pct === 100 ? 'safe' : 'cyan') + '">' + pct + '% READY</span></div>' +
        '<p class="muted" style="font-size:12px;margin:4px 0 12px">Dynamically generated from ' + txt(cls.region) + ' terrain, telecom dead-zone, night visibility &amp; crowd priors.</p>' +
        '<div class="quest-progress-track" style="margin-bottom:12px"><i style="width:' + pct + '%"></i></div>' +
        '<div class="stack" style="gap:8px">' +
          items.map((it) => {
            const on = !!Q.checkedPrep[it.id];
            return '<label class="prep-item ' + (on ? 'done' : '') + '" onclick="aegisTogglePrep(\'' + it.id + '\',' + it.xp + ')">' +
              '<span class="prep-box">' + (on ? '✓' : '') + '</span>' +
              '<span class="prep-text"><b>' + txt(it.title) + '</b><small>' + txt(it.tag) + ' · +' + it.xp + ' XP</small></span>' +
            '</label>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="panel-title"><h4>Explorer Leaderboard</h4><span class="chip">LIVE RANKING</span></div>' +
        '<div class="stack" style="gap:7px">' +
          board.map((row, idx) =>
            '<div class="lb-row ' + (row.isMe ? 'me' : '') + '">' +
              '<span class="lb-rank">#' + (idx + 1) + '</span>' +
              '<div style="flex:1;min-width:0"><b>' + txt(row.name) + '</b><small>' + txt(row.title) + ' · ' + txt(row.city) + ' · ' + row.stamps + ' stamps</small></div>' +
              '<span class="xp-chip">' + row.xp + ' XP</span>' +
            '</div>'
          ).join('') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  window.aegisRandomExplore = function () {
    if (typeof MLRisk === 'undefined' || !MLRisk.cities || !MLRisk.cities.length) return;
    const pick = MLRisk.cities[Math.floor(Math.random() * MLRisk.cities.length)];
    const reg = MLRisk.regions.find(r => r.code === pick.r);
    if (typeof aegisFlyTo === 'function') {
      aegisFlyTo(pick.lat, pick.lng, pick.n);
    }
    if (S.page === 'quests' && typeof render === 'function') render();
    if (typeof toast === 'function') toast('Teleported to ' + pick.n + (reg ? ', ' + reg.name : '') + '!', 'success');
  };

  function aegisQuestsPage() {
    const info = levelInfo(Q.xp);
    const tabs = [
      ['quests', '★ City Quests'],
      ['arcade', '⚡ Scam Buster Arcade'],
      ['passport', '◈ Passport Stamps (' + Q.stamps.length + ')'],
      ['prep', '✓ Readiness & Ranks']
    ];
    return '<div class="stack" style="gap:14px">' +
      '<div class="card quest-hero">' +
        '<div class="between" style="gap:16px;align-items:center">' +
          '<div>' +
            '<span class="eyebrow no-rule">Interactive Tourist Adventure</span>' +
            '<h2 style="margin:4px 0 4px;font-size:24px">Level ' + info.level + ' · ' + txt(info.title) + '</h2>' +
            '<div class="hstack" style="gap:8px;margin-top:6px">' +
              '<span class="chip">XP <b>' + Q.xp + '</b>' + (info.isMax ? ' MAX' : ' / ' + info.nextMin) + '</span>' +
              '<span class="chip">COINS <b>' + Q.coins + '</b></span>' +
              '<span class="chip">STAMPS <b>' + Q.stamps.length + '</b></span>' +
              '<span class="chip">STREAK <b>' + Q.streak + 'd</b></span>' +
            '</div>' +
          '</div>' +
          '<div class="hstack">' +
            '<button class="btn" onclick="aegisRandomExplore()">🎲 Teleport India</button>' +
            '<button class="btn primary" onclick="aegisStartCityQuest(\'mumbai\', true)">Play on Live Map →</button>' +
          '</div>' +
        '</div>' +
        '<div class="quest-progress-track" style="margin-top:14px"><i style="width:' + info.progress + '%"></i></div>' +
      '</div>' +
      '<div class="tabrow quest-tabs">' +
        tabs.map(([id, label]) => '<button class="' + (Q.tab === id ? 'active' : '') + '" onclick="aegisQuestTab(\'' + id + '\')">' + label + '</button>').join('') +
      '</div>' +
      (Q.tab === 'quests' ? questTabQuestsHTML()
        : Q.tab === 'arcade' ? questTabArcadeHTML()
        : Q.tab === 'passport' ? questTabPassportHTML()
        : questTabPrepHTML()) +
    '</div>';
  }

  /* --------------------------------------------------- command map quest hud */
  function paintQuestHudBar() {
    const dock = $('simDock');
    const host = dock || document.querySelector('#cmdRoot .mapwrap');
    if (!host) return;
    let bar = $('questMapHud');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'questMapHud';
      bar.className = 'quest-map-hud' + (dock ? ' docked' : '');
      if (dock) dock.prepend(bar);
      else host.appendChild(bar);
    }
    if (Q.activeQuest) {
      const q = getQuest(Q.activeQuest.id);
      const cp = q.checkpoints[Math.min(Q.activeQuest.step, q.checkpoints.length - 1)];
      bar.classList.add('active');
      bar.innerHTML =
        '<span class="qmh-dot"></span>' +
        '<div class="qmh-copy"><b>' + txt(q.city) + ' Quest (' + (Q.activeQuest.step + 1) + '/' + q.checkpoints.length + ')</b>' +
        '<small>' + txt(cp ? cp.name : 'Complete') + '</small></div>' +
        '<div class="hstack" style="gap:6px;flex:none">' +
          '<button class="btn tiny primary" onclick="aegisAdvanceQuestOnMap()">Next Checkpoint →</button>' +
          '<button class="icon-btn" onclick="aegisQuitQuest()" title="Close quest" style="width:26px;height:26px;font-size:11px">✕</button>' +
        '</div>';
    } else {
      bar.classList.remove('active');
      bar.innerHTML =
        '<div class="qmh-copy"><b>Explorer Mode</b><small>' + Q.stamps.length + ' stamps · ' + Q.xp + ' XP</small></div>' +
        '<div class="hstack" style="gap:6px;flex:none">' +
          '<button class="btn tiny primary" onclick="aegisStartCityQuest(\'mumbai\', true);setTimeout(()=>aegisOpenCheckpointModal(0),260)">★ Play City Quest</button>' +
          '<button class="btn tiny" onclick="aegisRandomExplore()" title="Jump to a random Indian destination">🎲 Discover</button>' +
        '</div>';
    }
  }

  /* ------------------------------------------------------- hook integration */
  // 1. Add Explorer Quests to nav & titles
  if (typeof AEGIS_TITLES !== 'undefined') AEGIS_TITLES.quests = 'Explorer Quests';
  if (typeof AEGIS_ICONS !== 'undefined') AEGIS_ICONS.quests = '★';
  if (typeof titles !== 'undefined') titles.quests = 'Explorer Quests';

  const origNav = window.renderNav;
  window.renderNav = function () {
    if (typeof origNav === 'function') origNav();
    const nav = $('nav');
    if (!nav || S.role !== 'tourist') return;
    if (!nav.querySelector('[data-page="quests"]')) {
      const btn = document.createElement('button');
      btn.setAttribute('data-page', 'quests');
      btn.className = S.page === 'quests' ? 'active' : '';
      btn.setAttribute('onclick', "aegisGoto('quests')");
      btn.title = 'Explorer Quests & Passport Stamps';
      btn.innerHTML = '<span class="ni">★</span><span class="label">Explorer Quests</span><span class="pill pro">LVL ' + levelInfo(Q.xp).level + '</span>';
      const firstLabel = nav.querySelector('.nav-label');
      if (firstLabel && firstLabel.nextElementSibling) {
        firstLabel.nextElementSibling.insertAdjacentElement('afterend', btn);
      } else {
        nav.prepend(btn);
      }
    }
  };

  // 2. Render hook for 'quests'
  const origRender = window.aegisRender;
  window.aegisRender = function (page) {
    if (page === 'quests') {
      try { return aegisQuestsPage(); } catch (e) { console.error('[Quest] render', e); return null; }
    }
    return typeof origRender === 'function' ? origRender(page) : null;
  };

  // 3. AfterRender hook: draw quest map layer, quest HUD, Vault stamp summary
  const origAfter = window.aegisAfterRender;
  window.aegisAfterRender = function (page) {
    if (typeof origAfter === 'function') origAfter(page);
    if (page === 'command') {
      paintQuestHudBar();
      setTimeout(() => drawQuestMapLayer(), 140);
    }
    if (page === 'vault') {
      const host = document.querySelector('#content .split-2 .stack');
      if (host && !$('vaultStampBridge')) {
        const card = document.createElement('div');
        card.id = 'vaultStampBridge';
        card.className = 'card';
        const info = levelInfo(Q.xp);
        card.innerHTML =
          '<div class="panel-title"><h4>Explorer Passport Stamps</h4><span class="badge cyan">LVL ' + info.level + ' · ' + txt(info.title) + '</span></div>' +
          '<p class="lead-sm" style="margin-top:0">You have unlocked <b>' + Q.stamps.length + '</b> India destination stamp(s) and <b>' + Q.badges.length + '/' + AEGIS_BADGES.length + '</b> badges (' + Q.xp + ' XP).</p>' +
          '<div class="stamp-mini-row" style="margin-top:8px">' +
            (Q.stamps.slice(0, 6).map(s => '<span class="mini-stamp"><i>' + txt(s.code) + '</i>' + txt(s.name) + '</span>').join('') || '<span class="faint" style="font-size:11px">Explore any city to stamp your passport</span>') +
          '</div>' +
          '<div class="actions" style="margin-top:10px"><button class="btn tiny primary" onclick="aegisQuestTab(\'passport\');aegisGoto(\'quests\')">Open Passport &amp; Quests →</button></div>';
        host.appendChild(card);
      }
    }
    paintQuestChrome();
  };

  // 4. Smart Pan-India HUD Zone fix: replace vague "Unmonitored sector" with real city/state when MLRisk knows it
  const origPaintLive = window.aegisPaintLive;
  window.aegisPaintLive = function () {
    if (typeof origPaintLive === 'function') origPaintLive();
    const zEl = $('hudZone');
    if (zEl && zEl.textContent === 'Unmonitored sector' && typeof MLRisk !== 'undefined' && typeof aegisPoint === 'function') {
      const p = aegisPoint();
      const c = MLRisk.classifyAt(p.lat, p.lng, { hour: new Date().getHours() });
      if (c && (c.city || c.region)) {
        zEl.textContent = (c.city ? c.city + ', ' : '') + (c.region || '');
      }
    }
    paintQuestChrome();
  };

  // 5. Hook real app actions for XP & Stamps!
  const origFlyTo = window.aegisFlyTo;
  if (typeof origFlyTo === 'function') {
    window.aegisFlyTo = function (lat, lng, name) {
      const res = origFlyTo.apply(this, arguments);
      try {
        if (typeof MLRisk !== 'undefined') {
          const c = MLRisk.classifyAt(Number(lat), Number(lng), { hour: new Date().getHours() });
          const code = (c && c.regionCode) || String(name || 'IND').slice(0, 3).toUpperCase();
          const stamped = unlockStamp(code, name || (c && c.city) || (c && c.region), c && c.region, c && c.score);
          if (!stamped) awardXP(15, 'Sector Scan', 5);
        }
      } catch (e) {}
      return res;
    };
  }

  const origPulseSafe = window.aegisPulseSafe;
  if (typeof origPulseSafe === 'function') {
    window.aegisPulseSafe = function () {
      const res = origPulseSafe.apply(this, arguments);
      if (res) {
        Q.pulseCount += 1;
        Q.streak += 1;
        saveQ();
        awardXP(40, 'Safe Pulse Check-In', 20);
      }
      return res;
    };
  }

  const origAddAlert = window.aegisAddCommunityAlert;
  if (typeof origAddAlert === 'function') {
    window.aegisAddCommunityAlert = function () {
      const res = origAddAlert.apply(this, arguments);
      Q.radarActions += 1;
      saveQ();
      awardXP(35, 'Radar Report', 15);
      return res;
    };
  }

  const origUpvote = window.aegisUpvoteAlert;
  if (typeof origUpvote === 'function') {
    window.aegisUpvoteAlert = function () {
      const res = origUpvote.apply(this, arguments);
      Q.radarActions += 1;
      saveQ();
      awardXP(10, 'Signal Confirmed', 5);
      return res;
    };
  }

  const origVerify = window.aegisVerifyChain;
  if (typeof origVerify === 'function') {
    window.aegisVerifyChain = function () {
      const res = origVerify.apply(this, arguments);
      if (!Q.ledgerVerified) {
        Q.ledgerVerified = true;
        saveQ();
        awardXP(25, 'Chain Audited', 10);
      }
      return res;
    };
  }

  const origDayNight = window.aegisToggleDayNight;
  if (typeof origDayNight === 'function') {
    window.aegisToggleDayNight = function () {
      const res = origDayNight.apply(this, arguments);
      if (document.body.classList.contains('is-night') && !Q.nightTested) {
        Q.nightTested = true;
        saveQ();
        awardXP(25, 'Night Prior Tested', 10);
      }
      return res;
    };
  }

  /* ------------------------------------------------------------------ boot */
  function bootQuestLayer() {
    initReticle();
    initScrollReveal();
    paintQuestChrome();
    aegisHeroPreview(Q.heroDest, true);
    document.querySelectorAll('#heroDestPills .dest-pill').forEach(btn => {
      btn.addEventListener('mouseenter', () => {
        if (btn.dataset.dest && btn.dataset.dest !== Q.heroDest) aegisHeroPreview(btn.dataset.dest, true);
      }, { passive: true });
    });
    if (typeof S !== 'undefined' && S.page === 'command') {
      paintQuestHudBar();
      drawQuestMapLayer();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootQuestLayer, { once: true });
  else bootQuestLayer();

  window.aegisQuest = {
    state: Q,
    quests: AEGIS_QUESTS,
    arcade: AEGIS_ARCADE,
    badges: AEGIS_BADGES,
    awardXP,
    unlockStamp,
    confetti: confettiBurst
  };
})();
