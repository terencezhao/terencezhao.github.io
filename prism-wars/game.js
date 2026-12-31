/* ==========================================================================
   PRISM WARS — Roguelite Geometric Reflex Arcade Engine
   Stages, Bosses, 3 Core Styles (Blade / Cannon / Construct), & Synergies
   ========================================================================== */

(function () {
  "use strict";

  const GAME_VERSION = "v1.10.7";
  const IS_LOCALHOST = ["localhost", "127.0.0.1", "[::1]"].includes(
    window.location.hostname
  );
  let debugInvuln = false;
  let debugUnlockAll = false;

  if (IS_LOCALHOST) {
    document.querySelectorAll("[data-version]").forEach((el) => {
      el.textContent = `${GAME_VERSION} · local`;
      el.hidden = false;
    });
  }

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // UI elements
  const scoreValueEl = document.getElementById("scoreValue");
  const bestValueEl = document.getElementById("bestValue");
  const shieldBarEl = document.getElementById("shieldBar");
  const stageHudEl = document.getElementById("stageHud");
  const stageLabelEl = document.getElementById("stageLabel");
  const stageProgressTextEl = document.getElementById("stageProgressText");
  const stageBarFillEl = document.getElementById("stageBarFill");
  const comboHudEl = document.getElementById("comboHud");
  const comboMultEl = document.getElementById("comboMult");
  const comboLabelEl = document.getElementById("comboLabel");
  const comboBarEl = document.getElementById("comboBar");
  const unlockAllBtn = document.getElementById("unlockAllBtn");
  const invulnBtn = document.getElementById("invulnBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const themeBtn = document.getElementById("themeBtn");
  const themeIconDark = document.getElementById("themeIconDark");
  const themeIconLight = document.getElementById("themeIconLight");
  const muteBtn = document.getElementById("muteBtn");
  const soundOnIcon = document.getElementById("soundOnIcon");
  const soundOffIcon = document.getElementById("soundOffIcon");
  const startOverlay = document.getElementById("startOverlay");
  const classGridEl = document.getElementById("classGrid");
  const classDetailEl = document.getElementById("classDetail");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const upgradeOverlay = document.getElementById("upgradeOverlay");
  const upgradeModalEl = upgradeOverlay.querySelector(".upgrade-modal");
  const upgradeEyebrowEl = document.getElementById("upgradeEyebrow");
  const upgradeTitleEl = document.getElementById("upgradeTitle");
  const upgradeSubEl = document.getElementById("upgradeSub");
  const upgradeCardsEl = document.getElementById("upgradeCards");
  const buildSummaryEl = document.getElementById("buildSummary");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const gameOverCardEl = gameOverOverlay.querySelector(".gameover-card");
  const gameOverTitleEl = document.getElementById("gameOverTitle");
  const playBtn = document.getElementById("playBtn");
  const resumeBtn = document.getElementById("resumeBtn");
  const restartFromPauseBtn = document.getElementById("restartFromPauseBtn");
  const changeClassPauseBtn = document.getElementById("changeClassPauseBtn");
  const retryBtn = document.getElementById("retryBtn");
  const changeClassOverBtn = document.getElementById("changeClassOverBtn");
  const shareBtn = document.getElementById("shareBtn");
  const newBestBadge = document.getElementById("newBestBadge");
  const finalScoreEl = document.getElementById("finalScore");
  const bestCompareEl = document.getElementById("bestCompare");
  const statStageEl = document.getElementById("statStage");
  const statMaxChainEl = document.getElementById("statMaxChain");
  const statShatteredEl = document.getElementById("statShattered");
  const statTimeEl = document.getElementById("statTime");
  const gameOverBuildEl = document.getElementById("gameOverBuild");
  const arenaWrapEl = document.getElementById("arenaWrap");
  const mobileControlsEl = document.getElementById("mobileControls");
  const mobileStickZoneEl = document.getElementById("mobileStickZone");
  const mobileStickBaseEl = document.getElementById("mobileStickBase");
  const mobileStickKnobEl = document.getElementById("mobileStickKnob");
  const mobileDashBtn = document.getElementById("mobileDashBtn");
  const mobileDashRing = document.getElementById("mobileDashRing");
  const mobileDashLabel = mobileDashBtn.querySelector(".dash-btn-label");
  const stageBannerEl = document.getElementById("stageBanner");
  const stageBannerEyebrowEl = document.getElementById("stageBannerEyebrow");
  const stageBannerTitleEl = document.getElementById("stageBannerTitle");
  const unlockToastEl = document.getElementById("unlockToast");
  const unlockToastNameEl = document.getElementById("unlockToastName");

  const DASH_RING_CIRCUMFERENCE = 251.33;
  const audio = window.PrismAudio;
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Theme palettes for canvas rendering
  const PALETTES = {
    dark: {
      bg: "#0b0e14",
      gridDot: "rgba(148, 163, 184, 0.16)",
      player: "#38bdf8",
      playerCore: "#f8fafc",
      playerTrail: "56, 189, 248",
      cooldownRing: "rgba(148, 163, 184, 0.25)",
      seeker: "#fb923c",
      tether: "#c084fc",
      lancer: "#fb7185",
      splitter: "#818cf8",
      mini: "#a5b4fc",
      sentinel: "#2dd4bf",
      solar: "#fbbf24",
      flux: "#38bdf8",
      fluxDeep: "#0ea5e9",
      boss: "#f43f5e",
      bossAccent: "#fbbf24",
      beamWarn: "rgba(192, 132, 252, 0.45)",
      beamHot: "#c084fc",
      beamCore: "#faf5ff",
      mote: "#fbbf24",
      moteOrb: "#ffffff",
      moteRim: "rgba(255, 255, 255, 0.55)",
      graze: "#38bdf8",
      bolt: "#fb7185",
      construct: "#2dd4bf",
      blade: "#fb923c",
      text: "#f8fafc",
      stunned: "#7dd3fc"
    },
    light: {
      bg: "#f6f5f0",
      gridDot: "rgba(15, 23, 42, 0.14)",
      player: "#0284c7",
      playerCore: "#ffffff",
      playerTrail: "2, 132, 199",
      cooldownRing: "rgba(15, 23, 42, 0.18)",
      seeker: "#ea580c",
      tether: "#9333ea",
      lancer: "#e11d48",
      splitter: "#4f46e5",
      mini: "#6366f1",
      sentinel: "#0d9488",
      solar: "#d97706",
      flux: "#0284c7",
      fluxDeep: "#0369a1",
      boss: "#e11d48",
      bossAccent: "#d97706",
      beamWarn: "rgba(147, 51, 234, 0.35)",
      beamHot: "#9333ea",
      beamCore: "#ffffff",
      mote: "#d97706",
      moteOrb: "#ffffff",
      moteRim: "#334155",
      graze: "#0284c7",
      bolt: "#e11d48",
      construct: "#0d9488",
      blade: "#ea580c",
      text: "#0f172a",
      stunned: "#0284c7"
    }
  };

  let currentTheme = loadTheme();
  let palette = PALETTES[currentTheme];
  applyTheme(currentTheme);

  // Viewport
  let width = window.innerWidth;
  let height = window.innerHeight;
  let worldScale = 1;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Persistent best score
  let bestScore = loadBestScore();
  bestValueEl.textContent = formatNumber(bestScore);

  // Game states
  const STATE = {
    MENU: "menu",
    PLAYING: "playing",
    STAGE_CLEAR: "stage_clear",
    UPGRADING: "upgrading",
    PAUSED: "paused",
    GAMEOVER: "gameover"
  };

  // Path metadata & SVG ship/ability icons (ROYGBIV + ∞ Circle Prime)
  const PATH_META = {
    cannon: { label: "CANNON", cssVar: "var(--coral)" },
    blade: { label: "BLADE", cssVar: "var(--orange)" },
    solar: { label: "SOLAR", cssVar: "var(--gold)" },
    construct: { label: "SENTINEL", cssVar: "var(--teal)" },
    flux: { label: "FLUX", cssVar: "var(--accent)" },
    pulse: { label: "NOVA", cssVar: "var(--indigo)" },
    tether: { label: "STRIKER", cssVar: "var(--violet)" },
    prime: { label: "PRIME", cssVar: "var(--gold)" },
    core: { label: "CORE", cssVar: "var(--violet)" }
  };

  const ICONS = {
    cannon:
      '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><path d="M25.4,14 L4.6,22.8 Q11.8,14 4.6,5.2 Z" fill="currentColor"/><polygon points="17.2,14.0 11.8,17.1 11.8,10.9" fill="#ffffff"/></svg>',
    blade:
      '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><polygon points="25.6,14 13,21.8 4.2,14 13,6.2" fill="currentColor"/><polygon points="17.1,14 13.5,17.6 9.9,14 13.5,10.4" fill="#ffffff"/></svg>',
    solar:
      '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><path d="M14,2.2 Q15,12.7 25.2,10.4 Q15.6,14.5 20.9,23.5 Q14,15.7 7.1,23.5 Q12.4,14.5 2.8,10.4 Q13,12.7 14,2.2 Z" fill="currentColor"/><polygon points="14.0,10.4 17.4,12.9 16.1,16.9 11.9,16.9 10.6,12.9" fill="#ffffff"/></svg>',
    construct:
      '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><polygon points="24.8,14 19.4,23.35 8.6,23.35 3.2,14 8.6,4.65 19.4,4.65" fill="currentColor"/><polygon points="18.5,14 16.25,17.9 11.75,17.9 9.5,14 11.75,10.1 16.25,10.1" fill="#ffffff"/></svg>',
    flux:
      '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><polygon points="25.4,7.2 15.5,11.5 19.9,14 15.5,16.5 25.4,20.8 5.3,19.9 5.3,8.1" fill="currentColor"/><polygon points="13.8,14.0 12.7,16.3 10.1,16.9 8.1,15.3 8.1,12.7 10.1,11.1 12.7,11.7" fill="#ffffff"/></svg>',
    pulse:
      '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><polygon points="24.6,14 14,24.6 3.4,14 14,3.4" fill="currentColor"/><rect x="7.5" y="7.5" width="13" height="13" fill="currentColor"/><polygon points="17.7,15.5 15.5,17.7 12.5,17.7 10.3,15.5 10.3,12.5 12.5,10.3 15.5,10.3 17.7,12.5" fill="#ffffff"/></svg>',
    tether:
      '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><polygon points="26.2,14 17.4,17.2 15.2,23.8 9.8,18.0 4.2,20.0 4.2,8.0 9.8,10.0 15.2,4.2 17.4,10.8" fill="currentColor"/><polygon points="15.1,14.0 14.4,16.0 12.5,17.1 10.5,16.7 9.1,15.1 9.1,12.9 10.4,11.3 12.5,10.9 14.4,12.0" fill="#ffffff"/></svg>',
    prime:
      '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><path d="M14,14 L14,2.6 A11.4,11.4 0 0,1 22.9,6.9 Z" fill="#fb7185"/><path d="M14,14 L22.9,6.9 A11.4,11.4 0 0,1 25.1,16.5 Z" fill="#fb923c"/><path d="M14,14 L25.1,16.5 A11.4,11.4 0 0,1 18.9,24.3 Z" fill="#fbbf24"/><path d="M14,14 L18.9,24.3 A11.4,11.4 0 0,1 9.1,24.3 Z" fill="#2dd4bf"/><path d="M14,14 L9.1,24.3 A11.4,11.4 0 0,1 2.9,16.5 Z" fill="#38bdf8"/><path d="M14,14 L2.9,16.5 A11.4,11.4 0 0,1 5.1,6.9 Z" fill="#818cf8"/><path d="M14,14 L5.1,6.9 A11.4,11.4 0 0,1 14,2.6 Z" fill="#c084fc"/><circle cx="14" cy="14" r="11.4" fill="none" stroke="#ffffff" stroke-opacity="0.92" stroke-width="1.25"/><circle cx="14" cy="14" r="4.5" fill="#ffffff"/></svg>',
    core:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 4 5v6c0 5.5 3.4 9.7 8 11 4.6-1.3 8-5.5 8-11V5l-8-3z"/></svg>',
    lock:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
  };

  // 8 Playable Prism Classes — ROYGBIV + ∞ Circle Prime (3 Starters + 5 Unlockables)
  const CLASSES = [
    {
      id: "cannon",
      name: "CANNON",
      role: "Artillery Fire",
      hp: 90,
      actionLabel: "FIRE",
      starter: true,
      unlockHint: "",
      desc: "Red 3-sided kiter (90 HP) firing explosive forward-locking Artillery Shells (+13% speed) with impact splash and a recoil hop. Turn toward threats to lock on — evolves into spread & missiles."
    },
    {
      id: "blade",
      name: "BLADE",
      role: "Plasma Slash",
      hp: 100,
      actionLabel: "SLASH",
      starter: true,
      unlockHint: "",
      desc: "Orange 4-sided melee slasher (100 HP). Sweeps a wide heavy-damage plasma cleave that slices enemy bullets — rapid cooldown reset on hit."
    },
    {
      id: "solar",
      name: "SOLAR",
      role: "Ricochet Chakram",
      hp: 100,
      actionLabel: "CHAKRAM",
      starter: true,
      unlockHint: "",
      desc: "Yellow 5-point star boomeranger (100 HP). Launches a bullet-slicing Solar Chakram that rebounds between walls & foes before whipping back — click mid-flight to recall, and catch to clear close bullets & relaunch immediately."
    },
    {
      id: "construct",
      name: "SENTINEL",
      role: "Magnetic Mines",
      hp: 140,
      actionLabel: "MINE",
      starter: false,
      unlockHint: "Defeat Stage 5 Boss",
      desc: "Green 6-sided fortress (140 HP). Tosses armed magnetic Mines that glide forward, snap onto nearby foes, and detonate in wide bullet-clearing blasts — graze to overclock drones & turrets."
    },
    {
      id: "flux",
      name: "FLUX",
      role: "Chain Lightning",
      hp: 100,
      actionLabel: "ARC",
      starter: false,
      unlockHint: "Defeat Stage 10 Boss",
      desc: "Blue 7-sided storm-weaver (100 HP). Fires crackling Chain Lightning that jumps across nearby packs with escalating damage and brief shock stuns."
    },
    {
      id: "pulse",
      name: "NOVA",
      role: "Shockwave Blast",
      hp: 100,
      actionLabel: "NOVA",
      starter: false,
      unlockHint: "Defeat Stage 15 Boss",
      desc: "Indigo 8-sided brawler (100 HP). Unleashes an expanding Nova ring that blasts nearby packs and reflects enemy projectiles back as lethal bolts."
    },
    {
      id: "tether",
      name: "STRIKER",
      role: "Charge Laser",
      hp: 80,
      actionLabel: "LASER",
      starter: false,
      unlockHint: "Defeat Stage 20 Boss",
      desc: "Violet 9-sided ultraviolet sniper (80 HP). Hold action to freeze & aim a dotted line, then release to fire a blazing full-map Laser Beam."
    },
    {
      id: "prime",
      name: "PRIME",
      role: "Apex Hybrid",
      hp: 110,
      actionLabel: "PRIME",
      starter: false,
      unlockHint: "Defeat Stage 25 Boss",
      desc: "All 7 spectral colors united in a pure prism circle (110 HP). Tap to unleash Blade + Cannon + Solar + Sentinel + Flux + Nova at once; hold to fire Striker's Laser Beam."
    }
  ];

  // Archetype-Specific Mechanic Upgrades (drafted every 5 stages: Stage 5, 10, 15, 20)
  const UPGRADE_CATALOG = [
    // ---- PHASE BLADE (Short-Range Plasma Slash Mastery) ----
    {
      id: "aftershock",
      path: "blade",
      title: "Aftershock Wake",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Every Slash plants glowing plasma charges ahead along your arc that detonate in wide blasts."
          : "Supercharges Aftershock charges with massive 115px blasts that crack multiple shields.",
      footer: "Explosive Arc"
    },
    {
      id: "ricochet_dash",
      path: "blade",
      title: "Crescent Wave",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Every Slash launches a piercing cyan energy crescent forward that rebounds off arena walls."
          : "Launches a wider hyper-velocity Crescent Wave that pierces packs and ricochets twice.",
      footer: "Flying Crescent"
    },
    {
      id: "phantom_snap",
      path: "blade",
      title: "Phantom Cleave",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Creates a gravitational prism echo in your slash zone that pulls nearby foes in and detonates."
          : "Massive slash vortex that drags enemies tightly together and shatters armored cores.",
      footer: "Slash Vortex"
    },
    {
      id: "cleave_nova",
      path: "blade",
      title: "Cleave Nova",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Multi-shattering in a single Slash (or striking a Boss) erupts a 150px Cleave Nova and boosts speed."
          : "Erupts a 205px Cleave Nova on every multi-shatter or Boss strike, shredding shields and bullets.",
      footer: "Chain Shockwave"
    },

    // ---- PRISM CANNON (Safe-Distance Kiting & Firepower Evolution) ----
    {
      id: "multi_blast",
      path: "cannon",
      title: "Multi-Shot Blast",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Evolves your single Prism Shot into a crisp 3-bolt fan blast that shreds chasing packs while kiting."
          : "Upgrades your volley into a devastating 5-bolt Prism Shotgun Nova with wider spread.",
      footer: "Spread Volley"
    },
    {
      id: "homing_missiles",
      path: "cannon",
      title: "Homing Missiles",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Launches 1 tracking Prism Missile on a 2.2s cooldown that curves into targets and detonates."
          : "Launches 2 tracking Prism Missiles per salvo (2.2s cooldown) with wider splash blasts.",
      footer: "+1 Missile · 2.2s CD"
    },
    {
      id: "ricochet_rail",
      path: "cannon",
      title: "Ricochet Rail",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Shots pierce through lines of enemies and bounce off arena walls twice, growing stronger per bounce."
          : "Hyper-velocity rail bolts pierce 5 foes and ricochet 4 times across the entire arena.",
      footer: "Piercing Pinball"
    },
    {
      id: "repulsor_shot",
      path: "cannon",
      title: "Repulsor Rounds",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Hits knock enemies back and stun them briefly, while firing pushes nearby threats away for safer kiting."
          : "Heavy shockwave rounds shove packs back hard and emit a wide defensive repulsor ring on fire.",
      footer: "Kiting Control"
    },

    // ---- CONSTRUCT CORE (Defensive Maneuvering & Autonomous Damage) ----
    {
      id: "drone_swarm",
      path: "construct",
      title: "Hunter Drones",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Deploys +1 autonomous Hunter Drone that orbits you and darts out to shatter threats."
          : "Deploys +1 additional Hunter Drone with longer seek range and armor-cracking strikes.",
      footer: "Autonomous Fleet"
    },
    {
      id: "prism_pylon",
      path: "construct",
      title: "Turret Network",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Automatically deploys up to 2 crystalline Auto-Turret Pylons that fire rapid bolts while you dodge."
          : "Deploys up to 3 rapid-fire Pylons with piercing bolts across the arena.",
      footer: "Auto-Turrets"
    },
    {
      id: "gravity_decoy",
      path: "construct",
      title: "Gravity Mine",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Your Proximity Mines pull nearby foes inward, freeze them with an EMP pulse, and detonate wider."
          : "Massive Gravity Mines drag packs right onto the trigger, EMP freeze, and obliterate armored shields.",
      footer: "Vortex Mine"
    },
    {
      id: "aegis_bastion",
      path: "construct",
      title: "Aegis Bastion",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "+25 Max HP (heals +25) and projects a Defensive Aura that pushes foes back & erases close bullets."
          : "+25 Max HP (heals +25) with a wide pulsing Bastion Aura that freezes threats near you.",
      footer: "Defensive Aura"
    },

    // ---- PULSE (Close-Quarters Shockwave Brawler) ----
    {
      id: "pulse_echo",
      path: "pulse",
      title: "Resonance Echo",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Every Nova unleashes a second wider after-pulse (+45% radius) 0.28s later."
          : "Double resonance echo with a massive +70% shockwave that obliterates armored packs.",
      footer: "Double Shockwave"
    },
    {
      id: "pulse_pull",
      path: "pulse",
      title: "Radial Volley",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Every Nova fires 8 straight violet bolts outward in all directions."
          : "Fires 12 faster piercing violet bolts in a full 360° burst on every Nova.",
      footer: "360° Straight Burst"
    },
    {
      id: "pulse_shards",
      path: "pulse",
      title: "Shatter Cascade",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Enemies shattered by your Nova erupt in smaller 74px secondary blasts shortly after."
          : "Wider 98px shield-cracking secondary blasts that can chain into one extra cascade wave.",
      footer: "Chain Mini-Blasts"
    },
    {
      id: "pulse_flare",
      path: "pulse",
      title: "Solar Flare",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Leaves a burning plasma ring around your Nova perimeter for 1.6s that shatters crossing foes."
          : "Longer 2.4s Solar Ring that burns bosses and cracks armored shields on contact.",
      footer: "Plasma Perimeter"
    },

    // ---- TETHER (Hold-to-Charge Straight Laser Zoom) ----
    {
      id: "tether_arc",
      path: "tether",
      title: "Arc Lightning",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Charged Laser Beams crackle with wider electric arcs (+14px width) cracking 2 shields at once."
          : "Supercharged +28px Arc Lasers that slice wider swaths and shred armored shields.",
      footer: "Wide Electric Beam"
    },
    {
      id: "tether_loop",
      path: "tether",
      title: "Crossfire Blast",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Crossing your own active Laser Beams detonates a 135px blast right at the intersection."
          : "Intersecting Laser Beams trigger massive 185px armor-shredding blasts that chunk Bosses.",
      footer: "Intersection Blast"
    },
    {
      id: "tether_web",
      path: "tether",
      title: "Persistent Beams",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Laser Beams stay armed longer (4.2s) with up to 5 active lines across the arena."
          : "Laser Beams endure 5.8s with up to 7 overlapping lines forming a lethal laser grid.",
      footer: "Enduring Grid"
    },
    {
      id: "tether_reach",
      path: "tether",
      title: "Overdrive Charge",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Faster charge speed, longer quick-tap reach, shorter cooldown, and beams erase enemy projectiles."
          : "Blistering charge speed, massive quick-tap reach, rapid cooldown, and complete projectile slicing.",
      footer: "Fast Charge & Slice"
    },

    // ---- SOLAR (Orange — Ricochet Boomerang Chakram) ----
    {
      id: "solar_twin",
      path: "solar",
      title: "Twin Chakram",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Carry 2 catchable Solar Chakrams at once to juggle crisscrossing boomerang lanes."
          : "Carry 3 catchable Solar Chakrams simultaneously to blanket the arena in rebounding blades.",
      footer: "Multi-Chakram"
    },
    {
      id: "solar_ricochet",
      path: "solar",
      title: "Hyper Ricochet",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "+2 wall bounces per Chakram; every rebound enlarges the disc and boosts slice damage."
          : "+4 wall bounces with superheated discs that grow massive and shatter armored shields.",
      footer: "Wall Rebound"
    },
    {
      id: "solar_blaze",
      path: "solar",
      title: "Solar Wake",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Flying Chakrams scatter scorching orange plasma embers that burn enemies along their path."
          : "Wider blazing wakes ignite packs, causing enemies slain by Solar to erupt in a fiery flare.",
      footer: "Flame Trail"
    },
    {
      id: "solar_halo",
      path: "solar",
      title: "Corona Orbit",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Catching a returning Chakram spawns an orbiting solar blade that slices close foes & bullets."
          : "Catching summons twin high-speed Corona Blades with an expanded fiery defense orbit.",
      footer: "Catch Shield"
    },

    // ---- FLUX (Indigo — Chain Lightning Storm-Weaver) ----
    {
      id: "flux_chain",
      path: "flux",
      title: "Overload Chain",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Chain Lightning jumps to +3 more enemies with wider reach and stronger bounce damage."
          : "+6 extra chain jumps with high-voltage arcs that tear straight through armored shields.",
      footer: "Extended Chain"
    },
    {
      id: "flux_rebound",
      path: "flux",
      title: "Prism Rebound",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Lightning rebounds from the final target back to your ship, blasting nearby foes."
          : "Supercharged rebound erases enemy projectiles along the return bolt and shocks wider packs.",
      footer: "Return Shock"
    },
    {
      id: "flux_conductor",
      path: "flux",
      title: "Storm Conduit",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Shocked enemies discharge a crackling lightning arc into a nearby foe when shattered."
          : "Shattered shocked enemies fire twin lethal arcs and trim your action cooldown.",
      footer: "Death Arc"
    },
    {
      id: "flux_tempest",
      path: "flux",
      title: "Static Field",
      maxLevel: 2,
      desc: (lv) =>
        lv === 1
          ? "Leaves a crackling Indigo Static Node at the final chain target that zaps nearby foes."
          : "Maintains 2 active Static Nodes that link together with a slicing live lightning tether.",
      footer: "Arc Nodes"
    },

    // ---- UNIVERSAL DEFENSIVE WILDCARD ----
    {
      id: "aegis",
      path: "core",
      title: "Aegis Plating",
      maxLevel: 2,
      desc: () =>
        "+30 Max HP, immediate +30 HP heal, and taking a hit discharges a freezing EMP shockwave.",
      footer: "Vitality & EMP"
    }
  ];

  // Run state
  let gameState = STATE.MENU;
  let score = 0;
  let displayScore = 0;
  let elapsed = 0;
  let combo = 1;
  let maxCombo = 1;
  let comboTimer = 0;
  const BASE_COMBO_DURATION = 4.4;
  const MAX_COMBO = 12;

  // Stage & Roguelite build state
  const MAX_STAGE = 25;
  let stage = 1;
  let isBossStage = false;
  let runVictory = false;
  let stageKills = 0;
  let stageQuota = 6;
  let stageClearTimer = 0;
  let bannerTimer = 0;
  let coreStyle = loadSelectedClass(); // Selected class from Start screen!
  let unlockedClasses = loadUnlockedClasses();
  let upgrades = {}; // Major mechanic upgrades { id: level }
  let activeDraftOptions = [];
  const MOTE_HEAL_AMOUNT = 2;
  let decoyCooldown = 0;
  let missileCooldown = 0;
  let pylonSpawnTimer = 4.0;
  let droneOverclockTimer = 0;
  let bladeSurgeTimer = 0;
  let bastionPulseTimer = 0;
  let cannonLockTarget = null;
  let unlockToastTimer = 0;
  let actionHeld = false;
  let actionTouchId = null;
  let primeHolding = false;
  let primeHoldTimer = 0;
  const PRIME_HOLD_THRESHOLD = 0.15;
  let tetherCharging = false;
  let tetherChargeTime = 0;
  let tetherChargeAngle = 0;
  let tetherZip = null;
  let tetherActiveTimer = 0;
  let tetherActiveMax = 1.15;
  let tetherAfterimageTick = 0;
  let tetherRibbonId = 0;
  let tetherSeq = 0;
  let tetherLastX = 0;
  let tetherLastY = 0;
  let tetherLoopCd = 0;
  let tetherBossHitCd = 0;
  let tethers = [];
  let flares = [];
  let pendingNovas = [];
  let chakrams = [];
  let solarEmbers = [];
  let solarHaloTimer = 0;
  let solarHaloAngle = 0;
  let fluxArcs = [];
  let fluxNodes = [];
  let enemyArcs = [];
  let fluxLockTarget = null;

  let shatteredCount = 0;
  let grazeCount = 0;
  let hitstopTimer = 0;
  let shakeMag = 0;
  let shakeX = 0;
  let shakeY = 0;
  let flashAlpha = 0;
  let flashColor = "#38bdf8";

  // Spawn pacing
  let spawnTimer = 0.6;
  let beamTimer = 14.0;
  let sentinelTimer = 11.5;

  // Input state
  let isTouchDevice =
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0 ||
    (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  let inputMode = isTouchDevice ? "touch" : "mouse";
  let lastTouchTime = 0;
  const pointer = { x: width / 2, y: height / 2, active: false };
  const keys = new Set();
  const joystick = {
    active: false,
    touchId: null,
    originX: 82,
    originY: height - 92,
    knobX: 82,
    knobY: height - 92,
    nx: 0,
    ny: 0,
    mag: 0,
    maxRadius: 52,
    deadzone: 6
  };
  let dashBufferTimer = 0;

  // Player
  const player = {
    x: width / 2,
    y: height / 2,
    prevX: width / 2,
    prevY: height / 2,
    vx: 0,
    vy: 0,
    angle: 0,
    spin: 0,
    radius: 13,
    hurtRadius: 8.5,
    hp: 100,
    maxHp: 100,
    empHitCd: 0,
    dashActive: false,
    dashTimer: 0,
    dashDuration: 0.135,
    dashDirX: 1,
    dashDirY: 0,
    dashSpeed: 1820,
    dashCooldown: 0,
    dashCooldownMax: 0.86,
    dashHitCount: 0,
    dashReboundsLeft: 0,
    aftershockTick: 0,
    dashOriginX: 0,
    dashOriginY: 0,
    invulnTimer: 0,
    readyFlash: 0,
    trail: [],
    afterimages: []
  };

  // World entities
  let enemies = [];
  let boss = null;
  let bossBullets = [];
  let beams = [];
  let bolts = [];
  let drones = [];
  let decoys = [];
  let pylons = [];
  let mines = [];
  let splitterBombs = [];
  let enemyMines = [];
  let slashArcs = [];
  let motes = [];
  let particles = [];
  let rings = [];
  let floaters = [];
  let ripples = [];
  let attractShapes = [];

  // ---------- Helpers for Class & Build Stats ----------
  function getClassDef(id = coreStyle) {
    return CLASSES.find((c) => c.id === id) || CLASSES[0];
  }

  function loadUnlockedClasses() {
    const base = new Set(["blade", "cannon", "solar"]);
    try {
      const raw =
        localStorage.getItem("prism_wars_unlocks") ||
        localStorage.getItem("prism_dash_unlocks");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) parsed.forEach((id) => base.add(id));
      }
    } catch {
      // ignore
    }
    return base;
  }

  function saveUnlockedClasses() {
    try {
      localStorage.setItem("prism_wars_unlocks", JSON.stringify(Array.from(unlockedClasses)));
    } catch {
      // ignore
    }
  }

  function isClassUnlocked(id) {
    if (debugUnlockAll && IS_LOCALHOST) return true;
    return unlockedClasses.has(id);
  }

  function loadSelectedClass() {
    try {
      const saved =
        localStorage.getItem("prism_wars_class") ||
        localStorage.getItem("prism_dash_class");
      if (saved && CLASSES.some((c) => c.id === saved)) return saved;
    } catch {
      // ignore
    }
    return "blade";
  }

  function saveSelectedClass(id) {
    try {
      localStorage.setItem("prism_wars_class", id);
    } catch {
      // ignore
    }
  }

  function unlockClass(id) {
    if (unlockedClasses.has(id)) return;
    const def = getClassDef(id);
    if (!def) return;
    unlockedClasses.add(id);
    saveUnlockedClasses();
    if (unlockToastEl && unlockToastNameEl) {
      unlockToastNameEl.textContent = def.name;
      unlockToastEl.hidden = false;
      unlockToastTimer = 3.4;
    }
    audio.playStageClear();
    renderClassSelector();
  }

  function getLv(id) {
    return upgrades[id] || 0;
  }

  function getStyleName() {
    return getClassDef(coreStyle).name;
  }

  function canChargeStriker() {
    return coreStyle === "tether" || coreStyle === "prime";
  }

  function isTetherSurging() {
    return canChargeStriker() && tetherZip !== null;
  }

  function getTetherChargeMax() {
    return Math.max(0.34, 0.62 - getLv("tether_reach") * 0.14);
  }

  function getTetherChargeDistance(chargeFrac) {
    const reachLv = getLv("tether_reach");
    const minDist = 175 + reachLv * 95;
    const maxDist = Math.hypot(width, height);
    return minDist + clamp(chargeFrac, 0, 1) * Math.max(0, maxDist - minDist);
  }

  function clipRayToArena(x, y, dx, dy, maxDist, pad = 24) {
    let t = maxDist;
    if (dx < -0.0001) t = Math.min(t, (pad - x) / dx);
    else if (dx > 0.0001) t = Math.min(t, (width - pad - x) / dx);
    if (dy < -0.0001) t = Math.min(t, (pad - y) / dy);
    else if (dy > 0.0001) t = Math.min(t, (height - pad - y) / dy);
    t = Math.max(0, t);
    return {
      x: clamp(x + dx * t, pad, width - pad),
      y: clamp(y + dy * t, pad, height - pad),
      dist: t
    };
  }

  function getSegmentIntersection(ax, ay, bx, by, cx, cy, dx, dy) {
    const rX = bx - ax;
    const rY = by - ay;
    const sX = dx - cx;
    const sY = dy - cy;
    const denom = rX * sY - rY * sX;
    if (Math.abs(denom) < 1e-6) return null;
    const qpx = cx - ax;
    const qpy = cy - ay;
    const t = (qpx * sY - qpy * sX) / denom;
    const u = (qpx * rY - qpy * rX) / denom;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
      return { x: ax + t * rX, y: ay + t * rY };
    }
    return null;
  }

  function getSolarMaxChakrams() {
    return 1 + getLv("solar_twin");
  }

  function hasOutboundSolarChakram() {
    return chakrams.some(
      (c) => c.phase === "out" && ((c.flightTime || 0) >= 0.28 || (c.hitsCount || 0) > 0)
    );
  }

  function recallSolarChakrams() {
    let recalledAny = false;
    for (const c of chakrams) {
      if (c.phase !== "out") continue;
      recalledAny = true;
      c.phase = "return";
      c.recalled = true;
      c.returnTime = 0;
      c.hitCooldowns.clear();
      c.bossHitCd = 0;
      const dx = player.x - c.x;
      const dy = player.y - c.y;
      const d = Math.hypot(dx, dy) || 1;
      const snapSpeed = c.speed * 1.25;
      c.vx = (dx / d) * snapSpeed;
      c.vy = (dy / d) * snapSpeed;
      addRing(c.x, c.y, palette.solar, c.radius + 24, 2.3);
      spawnSparks(c.x, c.y, palette.solar, 8);
    }
    if (recalledAny) {
      audio.playGraze();
      addRing(player.x, player.y, palette.solar, 38, 1.8);
      player.dashCooldownMax = 0.14;
      player.dashCooldown = 0.14;
    }
    return recalledAny;
  }

  function getActionCooldownMax() {
    if (coreStyle === "cannon") return 0.30;
    if (coreStyle === "blade") return 0.56;
    if (coreStyle === "solar") return 0.16;
    if (coreStyle === "flux") return 0.66;
    if (coreStyle === "construct") return 0.56;
    if (coreStyle === "pulse") return 0.82;
    if (coreStyle === "tether") return Math.max(0.46, 0.82 - getLv("tether_reach") * 0.18);
    if (coreStyle === "prime") return 0.58;
    return 0.76;
  }

  function getMoveMaxSpeed() {
    let base = 480;
    if (coreStyle === "blade") base = 500;
    if (coreStyle === "cannon") base = 545;
    if (coreStyle === "construct") base = 525;
    if (coreStyle === "solar") base = 525;
    if (coreStyle === "flux") base = 515;
    if (coreStyle === "tether") {
      base = 525;
      if (tetherActiveTimer > 0) {
        base *= 1.52 + getLv("tether_reach") * 0.16;
      }
    }
    if (coreStyle === "prime") {
      base = 520;
      if (tetherActiveTimer > 0) {
        base *= 1.38 + getLv("tether_reach") * 0.14;
      }
    }
    if (bladeSurgeTimer > 0) base *= 1.24;
    return base;
  }

  function getComboDuration() {
    return BASE_COMBO_DURATION;
  }

  function getShatterHitRadius() {
    if (coreStyle === "blade" || coreStyle === "prime") return 40;
    return 26;
  }

  function getDashDuration() {
    if (coreStyle === "blade" || coreStyle === "prime") return 0.172;
    if (coreStyle === "construct") return 0.125;
    return 0.135;
  }

  // ---------- Storage & Theme Helpers ----------
  function loadBestScore() {
    try {
      const val = parseInt(
        localStorage.getItem("prism_wars_best") ||
          localStorage.getItem("prism_dash_best") ||
          "0",
        10
      );
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch {
      return 0;
    }
  }

  function saveBestScore(val) {
    try {
      localStorage.setItem("prism_wars_best", String(Math.floor(val)));
    } catch {
      // ignore
    }
  }

  function loadTheme() {
    try {
      const saved =
        localStorage.getItem("theme") ||
        localStorage.getItem("prism_wars_theme") ||
        localStorage.getItem("prism_dash_theme");
      if (saved === "light" || saved === "dark") return saved;
    } catch {
      // ignore
    }
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
      return "light";
    }
    return "dark";
  }

  function applyTheme(theme) {
    currentTheme = theme;
    palette = PALETTES[theme];
    document.documentElement.setAttribute("data-theme", theme);
    themeIconDark.hidden = theme === "light";
    themeIconLight.hidden = theme === "dark";
    try {
      localStorage.setItem("theme", theme);
      localStorage.setItem("prism_wars_theme", theme);
    } catch {
      // ignore
    }
  }

  function syncMuteUI() {
    soundOnIcon.hidden = audio.muted;
    soundOffIcon.hidden = !audio.muted;
  }
  syncMuteUI();

  function syncInvulnUI() {
    if (!invulnBtn) return;
    invulnBtn.hidden = !IS_LOCALHOST;
    invulnBtn.classList.toggle("active", debugInvuln);
    invulnBtn.setAttribute("aria-pressed", debugInvuln ? "true" : "false");
    invulnBtn.title = debugInvuln
      ? "Invulnerable: ON (I) — localhost only"
      : "Invulnerable: OFF (I) — localhost only";
  }
  syncInvulnUI();

  function syncUnlockAllUI() {
    if (!unlockAllBtn) return;
    unlockAllBtn.hidden = !IS_LOCALHOST;
    unlockAllBtn.classList.toggle("active", debugUnlockAll);
    unlockAllBtn.setAttribute("aria-pressed", debugUnlockAll ? "true" : "false");
    unlockAllBtn.title = debugUnlockAll
      ? "All Classes Unlocked: ON (U) — localhost only"
      : "Unlock All Classes (U) — localhost only";
  }
  syncUnlockAllUI();

  function renderClassSelector() {
    if (!classGridEl || !classDetailEl) return;
    if (!isClassUnlocked(coreStyle)) coreStyle = "blade";

    classGridEl.innerHTML = CLASSES.map((cls) => {
      const unlocked = isClassUnlocked(cls.id);
      const selected = unlocked && coreStyle === cls.id;
      const meta = PATH_META[cls.id] || PATH_META.blade;
      const icon = unlocked ? ICONS[cls.id] || ICONS.blade : ICONS.lock;
      const hpTag = unlocked
        ? `<span class="class-card-hp tabular">${cls.hp} HP</span>`
        : "";
      return `
        <button
          type="button"
          class="class-card${selected ? " selected" : ""}${unlocked ? "" : " locked"}"
          data-class-id="${cls.id}"
          style="--class-accent: ${meta.cssVar}"
          role="radio"
          aria-checked="${selected ? "true" : "false"}"
        >
          <span class="class-card-icon">${icon}</span>
          <span class="class-card-name">${cls.name}</span>
          <span class="class-card-role">${unlocked ? cls.role : cls.unlockHint}</span>
          ${hpTag}
        </button>
      `;
    }).join("");

    const active = getClassDef(coreStyle);
    const meta = PATH_META[active.id] || PATH_META.blade;
    classDetailEl.style.setProperty("--class-accent", meta.cssVar);
    classDetailEl.innerHTML = `
      <div class="class-detail-head">
        <span class="class-detail-name">${active.name} · ${active.role.toUpperCase()}</span>
        <span class="class-detail-stat">${active.hp} HP · ${active.actionLabel}</span>
      </div>
      <div class="class-detail-desc">${active.desc}</div>
    `;
  }
  renderClassSelector();

  function formatNumber(n) {
    return Math.floor(n).toLocaleString("en-US");
  }

  function syncHealthUI(healed = false) {
    const hp = Math.max(0, Math.ceil(player.hp));
    const maxHp = Math.max(1, Math.ceil(player.maxHp));
    const pct = clamp((player.hp / maxHp) * 100, 0, 100);
    const stateClass = pct <= 25 ? " low" : pct <= 50 ? " mid" : "";
    shieldBarEl.className = "shield-bar health-bar" + stateClass;
    shieldBarEl.innerHTML = `
      <span class="hp-icon" aria-hidden="true"></span>
      <div class="hp-track">
        <div class="hp-fill" style="width:${pct.toFixed(1)}%"></div>
      </div>
      <span class="hp-text tabular">${hp}/${maxHp}</span>
    `;
    if (healed) {
      shieldBarEl.classList.remove("heal-pop");
      void shieldBarEl.offsetWidth;
      shieldBarEl.classList.add("heal-pop");
    }
  }

  function syncStageUI() {
    stageHudEl.classList.toggle("boss", isBossStage);
    if (isBossStage && boss) {
      const prefix = stage === MAX_STAGE ? "FINAL BOSS" : `STAGE ${stage}/${MAX_STAGE}`;
      stageLabelEl.textContent = `${prefix} · ${boss.name}`;
      stageProgressTextEl.textContent = `${Math.ceil(boss.hp)} / ${boss.maxHp} HP`;
      const pct = clamp((boss.hp / boss.maxHp) * 100, 0, 100);
      stageBarFillEl.style.width = pct + "%";
      const meta = PATH_META[boss.unlockId] || PATH_META.prime;
      stageHudEl.style.borderColor = meta.cssVar;
      stageLabelEl.style.color = meta.cssVar;
      stageBarFillEl.style.background =
        boss.archetype === "prime"
          ? "linear-gradient(90deg, var(--coral), var(--orange), var(--gold), var(--teal), var(--accent), var(--indigo), var(--violet))"
          : meta.cssVar;
    } else {
      stageHudEl.style.borderColor = "";
      stageLabelEl.style.color = "";
      stageBarFillEl.style.background = "";
      const left = Math.max(0, stageQuota - stageKills);
      stageLabelEl.textContent = `STAGE ${stage} / ${MAX_STAGE}`;
      stageProgressTextEl.textContent = `${left} LEFT`;
      const pct = clamp((stageKills / Math.max(1, stageQuota)) * 100, 0, 100);
      stageBarFillEl.style.width = pct + "%";
    }
  }

  function showStageBanner(eyebrow, title, isBoss = false) {
    stageBannerEyebrowEl.textContent = eyebrow;
    stageBannerTitleEl.textContent = title;
    stageBannerEl.classList.toggle("boss", isBoss);
    stageBannerEl.hidden = false;
    stageBannerEl.style.animation = "none";
    void stageBannerEl.offsetWidth;
    stageBannerEl.style.animation = "";
    bannerTimer = isBoss ? 1.55 : 0.95;
  }

  function syncMobileActionLabel() {
    if (mobileDashLabel) {
      mobileDashLabel.textContent = getClassDef(coreStyle).actionLabel || "DASH";
    }
    if (mobileControlsEl) {
      const meta = PATH_META[coreStyle] || PATH_META.blade;
      mobileControlsEl.style.setProperty("--deck-accent", meta.cssVar);
    }
  }

  function syncMobileControlsVisibility() {
    const showDeck =
      isTouchDevice && (gameState === STATE.PLAYING || gameState === STATE.STAGE_CLEAR);
    if (mobileControlsEl) {
      const changed = mobileControlsEl.hidden === showDeck;
      mobileControlsEl.hidden = !showDeck;
      if (changed) {
        resize();
        requestAnimationFrame(resize);
      }
    }
    syncMobileActionLabel();
  }

  // ---------- Resize & Attract Mode ----------
  function resize() {
    const rect = arenaWrapEl ? arenaWrapEl.getBoundingClientRect() : null;
    const cssW = Math.max(1, (rect && rect.width) || window.innerWidth);
    const cssH = Math.max(1, (rect && rect.height) || window.innerHeight);
    // Zoom camera out smoothly on phones/small viewports so the tactical arena feels spacious like desktop
    worldScale = clamp(Math.min(cssW, cssH) / 680, 0.54, 1);
    width = Math.max(1, Math.round(cssW / worldScale));
    height = Math.max(1, Math.round(cssH / worldScale));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
    ctx.setTransform(dpr * worldScale, 0, 0, dpr * worldScale, 0, 0);

    player.x = clamp(player.x, 24, width - 24);
    player.y = clamp(player.y, 24, height - 24);
  }
  if (typeof ResizeObserver === "function" && arenaWrapEl) {
    new ResizeObserver(() => resize()).observe(arenaWrapEl);
  }

  function initAttractShapes() {
    attractShapes = [];
    const kinds = ["seeker", "lancer", "splitter", "sentinel"];
    for (let i = 0; i < 14; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 28 + Math.random() * 52;
      attractShapes.push({
        kind: kinds[i % kinds.length],
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 1.8,
        size: 11 + Math.random() * 10
      });
    }
  }

  resize();
  initAttractShapes();
  window.addEventListener("resize", resize);

  // ---------- Math Utilities ----------
  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function distSq(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return dx * dx + dy * dy;
  }

  function pointToSegmentDistSq(px, py, x1, y1, x2, y2) {
    const l2 = distSq(x1, y1, x2, y2);
    if (l2 === 0) return distSq(px, py, x1, y1);
    let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
    t = clamp(t, 0, 1);
    return distSq(px, py, x1 + t * (x2 - x1), y1 + t * (y2 - y1));
  }

  function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
    const ccw = (p1x, p1y, p2x, p2y, p3x, p3y) =>
      (p3y - p1y) * (p2x - p1x) > (p2y - p1y) * (p3x - p1x);
    return (
      ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy) &&
      ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy)
    );
  }

  // ---------- Effects Helpers ----------
  function addShake(amount) {
    if (reducedMotionQuery.matches) return;
    shakeMag = Math.min(14, Math.max(shakeMag, amount));
  }

  function addRipple(x, y, color, maxRadius = 240, strength = 14) {
    ripples.push({ x, y, color, radius: 10, maxRadius, strength, life: 1 });
  }

  function addRing(x, y, color, maxRadius = 60, lineWidth = 2.5) {
    rings.push({ x, y, color, radius: 8, maxRadius, lineWidth, life: 1 });
  }

  function addFloater(x, y, text, color, scale = 1) {
    floaters.push({ x, y, vy: -54, text, color, scale, life: 1 });
  }

  function spawnShatterParticles(x, y, color, count = 14, baseSpeed = 280) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = baseSpeed * (0.35 + Math.random() * 0.95);
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: 3.5 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 14,
        color,
        shape: Math.random() < 0.7 ? "tri" : "diamond",
        life: 0.42 + Math.random() * 0.34,
        maxLife: 0.76
      });
    }
  }

  function spawnSparks(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 110 + Math.random() * 190;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: 2.2 + Math.random() * 2.5,
        rot: a,
        rotSpeed: 0,
        color,
        shape: "spark",
        life: 0.22 + Math.random() * 0.16,
        maxLife: 0.38
      });
    }
  }

  // ---------- Combo & Scoring ----------
  function addScore(points) {
    score += Math.round(points);
  }

  function bumpCombo(amount = 1, label = "FLOW") {
    combo = Math.min(MAX_COMBO, combo + amount);
    if (combo > maxCombo) maxCombo = combo;
    comboTimer = getComboDuration();
    comboLabelEl.textContent = label;
    comboHudEl.hidden = false;
    comboHudEl.classList.remove("pop");
    void comboHudEl.offsetWidth;
    comboHudEl.classList.add("pop");
    updateComboUI();
  }

  function refreshComboTimer(bonus = 1.6) {
    if (combo > 1) {
      comboTimer = Math.min(getComboDuration(), comboTimer + bonus);
    }
  }

  function updateComboUI() {
    comboMultEl.textContent = `×${combo}`;
    comboMultEl.classList.toggle("hot", combo >= 5 && combo < 9);
    comboMultEl.classList.toggle("blazing", combo >= 9);
    const pct = combo > 1 ? clamp((comboTimer / getComboDuration()) * 100, 0, 100) : 0;
    comboBarEl.style.width = pct + "%";
    if (combo <= 1 && comboTimer <= 0) {
      comboHudEl.hidden = true;
    }
  }

  // ---------- Roguelite Build Entities (Drones, Decoys, Pylons, Bolts/Missiles) ----------
  function syncDroneCount() {
    const desired = getLv("drone_swarm");
    while (drones.length < desired) {
      drones.push({
        angleOffset: (drones.length / Math.max(1, desired)) * Math.PI * 2,
        x: player.x,
        y: player.y,
        state: "orbit",
        strikeTimer: 0,
        targetX: player.x,
        targetY: player.y,
        attackCd: 0.25 + drones.length * 0.18
      });
    }
    drones.forEach((d, idx) => {
      d.angleOffset = (idx / Math.max(1, drones.length)) * Math.PI * 2;
    });
  }

  function spawnBolt(x, y, angle, options = {}) {
    const railLv = getLv("ricochet_rail");
    const speed = (options.speed || 940) * (1 + railLv * 0.18);
    bolts.push({
      x,
      y,
      prevX: x,
      prevY: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      angle,
      radius: options.radius || 7,
      pierceLeft:
        options.pierce !== undefined ? options.pierce : 1 + railLv * 2,
      bouncesLeft:
        options.bounces !== undefined ? options.bounces : railLv * 2,
      damage: options.damage || 1 + railLv * 0.35,
      homing: !!options.homing,
      lockTarget: options.lockTarget || null,
      isMissile: !!options.isMissile,
      isCrescent: !!options.isCrescent,
      splashRadius: options.splashRadius || 0,
      splashDamage: options.splashDamage || 0,
      knockback: options.knockback || 0,
      trail: [],
      life: options.life || (options.isMissile ? 2.4 : 1.7),
      hitIds: new Set(),
      color: options.color || palette.bolt
    });
  }

  function computeLeadAimAngle(ox, oy, target, projSpeed = 980) {
    if (!target) return 0;
    const rx = target.x - ox;
    const ry = target.y - oy;
    const tvx = target.vx || 0;
    const tvy = target.vy || 0;
    const a = tvx * tvx + tvy * tvy - projSpeed * projSpeed;
    const b = 2 * (rx * tvx + ry * tvy);
    const c = rx * rx + ry * ry;
    let t = Math.sqrt(c) / Math.max(1, projSpeed);
    if (Math.abs(a) < 1e-4) {
      if (Math.abs(b) > 1e-4) {
        const linT = -c / b;
        if (linT > 0) t = linT;
      }
    } else {
      const disc = b * b - 4 * a * c;
      if (disc >= 0) {
        const s = Math.sqrt(disc);
        const t1 = (-b - s) / (2 * a);
        const t2 = (-b + s) / (2 * a);
        const valid = [t1, t2].filter((v) => v > 0);
        if (valid.length > 0) t = Math.min(...valid);
      }
    }
    t = clamp(t, 0, 0.72);
    const predX = clamp(target.x + tvx * t, 18, width - 18);
    const predY = clamp(target.y + tvy * t, 18, height - 18);
    return Math.atan2(predY - oy, predX - ox);
  }

  function fireCannonVolley(originX, originY, baseAngle, lockTarget = null) {
    const blastLv = getLv("multi_blast");
    const missileLv = getLv("homing_missiles");
    const repulsorLv = getLv("repulsor_shot");
    const railLv = getLv("ricochet_rail");

    // 1. Main projectile progression: Heavy Artillery Shell -> 3-Bolt Multi-Blast -> 5-Bolt Nova
    const boltCount = 1 + blastLv * 2;
    const spreadStep = blastLv >= 2 ? 0.13 : 0.15;
    const half = (boltCount - 1) / 2;
    const centerIdx = Math.floor(boltCount / 2);
    const boltDamage =
      blastLv === 0
        ? 1.8 + railLv * 0.4
        : blastLv === 1
          ? 1.45 + railLv * 0.35
          : 1.3 + railLv * 0.35;
    const shellSplashR = blastLv === 0 ? 44 : 34;
    const shellSplashDmg = blastLv === 0 ? 0.8 : 0.55;
    for (let i = 0; i < boltCount; i++) {
      const a = baseAngle + (i - half) * spreadStep;
      spawnBolt(originX + Math.cos(a) * 14, originY + Math.sin(a) * 14, a, {
        speed: 980,
        radius: blastLv > 0 ? 7.4 : 8.6,
        pierce: 1 + railLv * 2,
        bounces: railLv * 2,
        damage: boltDamage,
        splashRadius: shellSplashR,
        splashDamage: shellSplashDmg,
        lockTarget: i === centerIdx ? lockTarget : null,
        knockback: repulsorLv > 0 ? 220 + repulsorLv * 110 : 0
      });
    }

    // 2. Homing Missiles evolution: +1 tracking missile per upgrade on a 2.2s salvo cooldown!
    if (missileLv > 0 && missileCooldown <= 0) {
      missileCooldown = 2.2;
      const mCount = missileLv; // Lv1 = 1 missile, Lv2 = 2 missiles
      for (let m = 0; m < mCount; m++) {
        const arc = mCount === 1 ? (Math.random() < 0.5 ? -0.45 : 0.45) : (m === 0 ? -0.55 : 0.55);
        const a = baseAngle + arc;
        spawnBolt(originX + Math.cos(a) * 12, originY + Math.sin(a) * 12, a, {
          speed: 560,
          radius: 7.2,
          pierce: 1,
          bounces: 0,
          damage: 1.2 + missileLv * 0.25,
          homing: true,
          isMissile: true,
          splashRadius: 46 + missileLv * 12,
          knockback: repulsorLv > 0 ? 160 : 0,
          color: palette.tether
        });
      }
    }

    // 3. Repulsor Rounds defensive kiting ring
    if (repulsorLv > 0) {
      const pushR = 115 + repulsorLv * 35;
      addRing(originX, originY, palette.bolt, pushR, 1.8);
      for (const e of enemies) {
        if (e.spawnTimer > 0) continue;
        const dx = e.x - originX;
        const dy = e.y - originY;
        const d = Math.hypot(dx, dy) || 1;
        if (d < pushR) {
          e.vx += (dx / d) * (200 + repulsorLv * 85);
          e.vy += (dy / d) * (200 + repulsorLv * 85);
          e.stunTimer = Math.max(e.stunTimer, 0.22 * repulsorLv);
        }
      }
    }

    audio.playBolt();
  }

  function spawnDecoy(x, y, vx = 0, vy = 0) {
    const gravLv = getLv("gravity_decoy");
    if (coreStyle !== "construct" && coreStyle !== "prime" && gravLv <= 0) return;
    if (decoys.length >= 5) decoys.shift();
    decoys.push({
      x,
      y,
      vx,
      vy,
      timer: 5.0,
      maxTimer: 5.0,
      armTimer: 0.08,
      triggerRadius: 24,
      snapRadius: 96 + gravLv * 24,
      blastRadius: 118 + gravLv * 34,
      damage: gravLv > 0 ? 3.4 + (gravLv - 1) * 0.6 : 2.8,
      gravity: gravLv > 0,
      gravityStrength: 180 + gravLv * 120,
      empOnPop: gravLv > 0,
      snapping: false,
      snapTargetX: x,
      snapTargetY: y,
      sparkTimer: 0,
      pulse: 0
    });
    addRing(x, y, palette.construct, 52, 2.2);
  }

  function spawnAftershockMine(x, y, delay = 0.26, pull = false) {
    const lv = pull ? getLv("phantom_snap") : getLv("aftershock");
    mines.push({
      x,
      y,
      timer: delay,
      maxTimer: delay,
      radius: pull ? 88 + lv * 30 : 72 + lv * 24,
      pull,
      damage: 1 + lv,
      color: pull ? palette.splitter : palette.blade
    });
  }

  function spawnPylon() {
    const lv = getLv("prism_pylon");
    const maxPylons = lv === 1 ? 2 : lv >= 2 ? 3 : 0;
    if (maxPylons <= 0 || pylons.length >= maxPylons) return;
    const pos = pickSafeSpawnPos(110);
    pylons.push({
      x: pos.x,
      y: pos.y,
      fireCd: 0.4,
      life: 12 + lv * 3,
      maxLife: 12 + lv * 3,
      rot: 0
    });
    addRing(pos.x, pos.y, palette.construct, 58, 2.2);
  }

  function triggerEmpPulse(x, y, radius = 210) {
    audio.playEmp();
    addRing(x, y, palette.sentinel, radius, 3.2);
    addRipple(x, y, palette.sentinel, radius + 90, 18);
    const rSq = radius * radius;
    for (let j = 0; j < enemies.length; j++) {
      const other = enemies[j];
      if (distSq(x, y, other.x, other.y) <= rSq) {
        other.stunTimer = Math.max(other.stunTimer, 1.55);
        spawnSparks(other.x, other.y, palette.sentinel, 5);
      }
    }
    if (boss && distSq(x, y, boss.x, boss.y) <= (radius + boss.radius) * (radius + boss.radius)) {
      damageBoss(1.5, x, y, "EMP");
    }
  }

  function blastArea(x, y, radius, color, sourceLabel = "BLAST", damage = 2) {
    const isSmall = radius < 100;
    addRing(x, y, color, radius, isSmall ? 2.2 : 3);
    addRipple(x, y, color, radius + (isSmall ? 45 : 80), isSmall ? 10 : 16);
    spawnShatterParticles(x, y, color, isSmall ? 9 : 16, isSmall ? 210 : 290);
    addShake(isSmall ? 3 : 6);

    const killed = [];
    const snapshot = enemies.slice();
    for (let i = 0; i < snapshot.length; i++) {
      if (gameState !== STATE.PLAYING) return killed;
      const e = snapshot[i];
      if (!e || e.spawnTimer > 0) continue;
      if (enemies.indexOf(e) === -1) continue;
      if (distSq(x, y, e.x, e.y) <= (radius + e.radius) * (radius + e.radius)) {
        const ex = e.x;
        const ey = e.y;
        hitEnemy(e, {
          fromDash: false,
          damage,
          sourceX: x,
          sourceY: y,
          label: sourceLabel
        });
        if (gameState !== STATE.PLAYING) return killed;
        if (enemies.indexOf(e) === -1) {
          killed.push({ x: ex, y: ey });
        }
      }
    }
    if (gameState !== STATE.PLAYING) return killed;
    if (boss && distSq(x, y, boss.x, boss.y) <= (radius + boss.radius) * (radius + boss.radius)) {
      damageBoss(damage, x, y, sourceLabel);
    }
    return killed;
  }

  // ---------- Enemy & Boss Spawning ----------
  let nextEnemyId = 1;

  function pickSafeSpawnPos(minDist = 190) {
    const margin = 48;
    for (let attempt = 0; attempt < 24; attempt++) {
      const x = margin + Math.random() * Math.max(40, width - margin * 2);
      const y = margin + Math.random() * Math.max(40, height - margin * 2);
      if (distSq(x, y, player.x, player.y) >= minDist * minDist) {
        return { x, y };
      }
    }
    return {
      x: player.x < width / 2 ? width - 64 : 64,
      y: player.y < height / 2 ? height - 64 : 64
    };
  }

  function rollEnemyStats(kind, forceTough = null) {
    const baseTable = {
      mini: 8,
      seeker: 14,
      lancer: 14,
      striker: 18,
      splitter: 22,
      sentinel: 22,
      coil: 22,
      spinner: 24
    };
    const baseHp = baseTable[kind] || 16;
    if (kind === "mini") {
      return { maxHp: baseHp, tough: false, elite: false, ptsMult: 1 };
    }
    const stageMult = stage <= 8 ? 1 : 1 + (stage - 8) * 0.095;
    let tough = false;
    let elite = false;
    if (forceTough !== null) {
      tough = forceTough > 0;
    } else if (kind !== "sentinel" && stage >= 9) {
      if (stage === 9) {
        tough = Math.random() < 0.65;
      } else {
        const toughChance = Math.min(0.76, 0.36 + (stage - 9) * 0.026);
        if (Math.random() < toughChance) {
          tough = true;
          const eliteChance = stage >= 11 ? Math.min(0.24, 0.08 + (stage - 11) * 0.015) : 0;
          elite = Math.random() < eliteChance;
        }
      }
    }
    const tierMult = elite ? 2.35 : tough ? 1.65 : 1;
    const maxHp = Math.round(baseHp * stageMult * tierMult);
    const ptsMult = elite ? 2.2 : tough ? 1.45 : 1;
    return { maxHp, tough, elite, ptsMult };
  }

  function spawnEnemy(kind, customPos = null, forceTough = null) {
    const pos = customPos || pickSafeSpawnPos(195);
    // Gentle onboarding speeds across stages 1-5, then smooth infinite ramp
    const diff = 1 - Math.exp(-Math.max(0, stage - 1) * 0.14);
    const stats = rollEnemyStats(kind, forceTough);
    const sizeBoost = stats.elite ? 1.2 : stats.tough ? 1.08 : 1;
    const ptsBoost = stats.ptsMult;

    if (kind === "seeker") {
      enemies.push({
        id: nextEnemyId++,
        kind: "seeker",
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        angle: Math.atan2(player.y - pos.y, player.x - pos.x),
        radius: 14 * sizeBoost,
        speed: stage === 1 ? 128 : 142 + diff * 130,
        turnRate: stage === 1 ? 2.6 : 3.0 + diff * 1.4,
        slashWindup: 0,
        slashWindupMax: 0.42,
        slashCd: 0.4,
        slashAngle: 0,
        slashRange: 96,
        spawnTimer: 0.52,
        stunTimer: 0,
        grazeCd: 0,
        hp: stats.maxHp,
        maxHp: stats.maxHp,
        tough: stats.tough,
        elite: stats.elite,
        hitFlash: 0,
        hitCd: 0,
        points: Math.round(100 * ptsBoost)
      });
    } else if (kind === "lancer") {
      const cruiseAngle = Math.random() * Math.PI * 2;
      const moveSpeed = (stage === 2 ? 120 : 138) + diff * 62;
      enemies.push({
        id: nextEnemyId++,
        kind: "lancer",
        x: pos.x,
        y: pos.y,
        vx: Math.cos(cruiseAngle) * moveSpeed,
        vy: Math.sin(cruiseAngle) * moveSpeed,
        angle: cruiseAngle,
        cruiseAngle,
        wanderTurn: (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.45),
        radius: 13 * sizeBoost,
        phase: "cruise",
        phaseTimer: 0.9 + Math.random() * 0.7,
        aimDuration: Math.max(0.58, (stage === 2 ? 0.92 : 0.82) - diff * 0.22),
        cruiseDuration: Math.max(1.25, 1.85 - diff * 0.45),
        moveSpeed,
        shotSpeed: (stage === 2 ? 360 : 400) + diff * 135,
        spawnTimer: 0.45,
        stunTimer: 0,
        grazeCd: 0,
        hp: stats.maxHp,
        maxHp: stats.maxHp,
        tough: stats.tough,
        elite: stats.elite,
        hitFlash: 0,
        hitCd: 0,
        points: Math.round(140 * ptsBoost)
      });
    } else if (kind === "splitter") {
      const a = Math.random() * Math.PI * 2;
      const sp = 85 + diff * 62;
      enemies.push({
        id: nextEnemyId++,
        kind: "splitter",
        x: pos.x,
        y: pos.y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        angle: Math.random() * Math.PI * 2,
        rotSpeed: 1.6,
        radius: 19 * sizeBoost,
        pulseCd: 2.0 + Math.random() * 1.3,
        pulseCharge: 0,
        pulseChargeMax: 0.95,
        pulseRadius: 88,
        pulseResetBase: Math.max(2.4, 3.8 - diff * 1.1),
        spawnTimer: 0.58,
        stunTimer: 0,
        grazeCd: 0,
        hp: stats.maxHp,
        maxHp: stats.maxHp,
        tough: stats.tough,
        elite: stats.elite,
        hitFlash: 0,
        hitCd: 0,
        points: Math.round(160 * ptsBoost)
      });
    } else if (kind === "sentinel") {
      const a = Math.random() * Math.PI * 2;
      const sp = 68;
      enemies.push({
        id: nextEnemyId++,
        kind: "sentinel",
        x: pos.x,
        y: pos.y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        angle: 0,
        radius: 17,
        spawnTimer: 0.52,
        stunTimer: 0,
        grazeCd: 0,
        hp: stats.maxHp,
        maxHp: stats.maxHp,
        tough: false,
        elite: false,
        hitFlash: 0,
        hitCd: 0,
        points: 200,
        life: 11.5,
        mineCd: 1.15
      });
    } else if (kind === "striker") {
      const a = Math.random() * Math.PI * 2;
      enemies.push({
        id: nextEnemyId++,
        kind: "striker",
        x: pos.x,
        y: pos.y,
        vx: Math.cos(a) * 65,
        vy: Math.sin(a) * 65,
        angle: Math.atan2(player.y - pos.y, player.x - pos.x),
        radius: 14 * sizeBoost,
        phase: "wait",
        phaseTimer: 0.75 + Math.random() * 0.45,
        chargeDuration: Math.max(1.22, 1.55 - diff * 0.3),
        waitDuration: Math.max(1.3, 1.9 - diff * 0.45),
        zipStartX: pos.x,
        zipStartY: pos.y,
        zipEndX: pos.x,
        zipEndY: pos.y,
        zipDuration: 0.28,
        sparkTick: 0,
        spawnTimer: 0.5,
        stunTimer: 0,
        grazeCd: 0,
        hp: stats.maxHp,
        maxHp: stats.maxHp,
        tough: stats.tough,
        elite: stats.elite,
        hitFlash: 0,
        hitCd: 0,
        points: Math.round(180 * ptsBoost)
      });
    } else if (kind === "spinner") {
      // Orange Solar Spinner: cruises smoothly, spins up, and hurls wall-bouncing orange chakrams!
      const cruiseAngle = Math.random() * Math.PI * 2;
      const sp = 115 + diff * 55;
      enemies.push({
        id: nextEnemyId++,
        kind: "spinner",
        x: pos.x,
        y: pos.y,
        vx: Math.cos(cruiseAngle) * sp,
        vy: Math.sin(cruiseAngle) * sp,
        angle: cruiseAngle,
        spin: 0,
        radius: 15 * sizeBoost,
        moveSpeed: sp,
        phase: "cruise",
        phaseTimer: 1.1 + Math.random() * 0.65,
        windupDuration: Math.max(0.55, 0.72 - diff * 0.14),
        cruiseDuration: Math.max(1.5, 2.15 - diff * 0.45),
        aimAngle: Math.atan2(player.y - pos.y, player.x - pos.x),
        spawnTimer: 0.5,
        stunTimer: 0,
        grazeCd: 0,
        hp: stats.maxHp,
        maxHp: stats.maxHp,
        tough: stats.tough,
        elite: stats.elite,
        hitFlash: 0,
        hitCd: 0,
        points: Math.round(165 * ptsBoost)
      });
    } else if (kind === "coil") {
      // Indigo Flux Coil: pairs with nearby allies to project live crackling electric links!
      const cruiseAngle = Math.random() * Math.PI * 2;
      const sp = 95 + diff * 48;
      enemies.push({
        id: nextEnemyId++,
        kind: "coil",
        x: pos.x,
        y: pos.y,
        vx: Math.cos(cruiseAngle) * sp,
        vy: Math.sin(cruiseAngle) * sp,
        angle: Math.atan2(player.y - pos.y, player.x - pos.x),
        radius: 14 * sizeBoost,
        moveSpeed: sp,
        linkCd: 1.35 + Math.random() * 0.8,
        spawnTimer: 0.5,
        stunTimer: 0,
        grazeCd: 0,
        hp: stats.maxHp,
        maxHp: stats.maxHp,
        tough: stats.tough,
        elite: stats.elite,
        hitFlash: 0,
        hitCd: 0,
        points: Math.round(175 * ptsBoost)
      });
    } else if (kind === "mini") {
      const a = Math.random() * Math.PI * 2;
      enemies.push({
        id: nextEnemyId++,
        kind: "mini",
        x: pos.x,
        y: pos.y,
        vx: Math.cos(a) * 210,
        vy: Math.sin(a) * 210,
        angle: a,
        radius: 9.5,
        speed: 190 + diff * 80,
        spawnTimer: 0,
        stunTimer: 0.36,
        grazeCd: 0.4,
        hp: stats.maxHp,
        maxHp: stats.maxHp,
        tough: false,
        elite: false,
        hitFlash: 0,
        hitCd: 0,
        points: 75
      });
    }
  }

  function spawnBoss() {
    // 5 Spectral Bosses — each locked character at Stage 5, 10, 15, 20, and Final Boss Prime at Stage 25!
    const tier = Math.max(1, Math.min(5, Math.floor(stage / 5)));
    const defs = [
      { archetype: "sentinel", name: "APEX SENTINEL", unlockId: "construct", maxHp: 140, radius: 37 },
      { archetype: "flux", name: "APEX FLUX", unlockId: "flux", maxHp: 240, radius: 38 },
      { archetype: "nova", name: "APEX NOVA", unlockId: "pulse", maxHp: 360, radius: 40 },
      { archetype: "striker", name: "APEX STRIKER", unlockId: "tether", maxHp: 500, radius: 40 },
      { archetype: "prime", name: "APEX PRIME", unlockId: "prime", maxHp: 660, radius: 44 }
    ];
    const def = defs[tier - 1];
    const bx = width * 0.5;
    const by = player.y > height * 0.5 ? Math.max(130, height * 0.28) : Math.min(height - 130, height * 0.72);
    const bossColor =
      def.archetype === "sentinel"
        ? palette.sentinel
        : def.archetype === "flux"
          ? palette.flux
          : def.archetype === "nova"
            ? palette.splitter
            : def.archetype === "striker"
              ? palette.tether
              : palette.mote;

    boss = {
      name: def.name,
      archetype: def.archetype,
      unlockId: def.unlockId,
      tier,
      isFinal: def.archetype === "prime",
      x: bx,
      y: by,
      vx: Math.min(160, 76 + tier * 16),
      vy: Math.min(120, 50 + tier * 13),
      radius: def.radius,
      hp: def.maxHp,
      maxHp: def.maxHp,
      rot: 0,
      hitFlash: 0,
      dashHitCd: 0,
      spawnTimer: 0.85,
      attackTimer: 1.4,
      attackIndex: 0,
      chargeTimer: 0,
      chargeMax: 0.68,
      charging: false,
      primeMode: null,
      aimAngle: Math.atan2(player.y - by, player.x - bx),
      zipStartX: bx,
      zipStartY: by,
      zipEndX: bx,
      zipEndY: by,
      zipTimer: 0,
      zipDuration: 0.26,
      zipKind: null,
      sparkTick: 0,
      afterimages: []
    };

    audio.playBossSpawn();
    addRing(bx, by, bossColor, 180, 3.5);
    addRipple(bx, by, bossColor, 340, 22);
    syncStageUI();
  }

  function getRemainingSpawnSlots() {
    if (isBossStage) return 0;
    let activeVal = 0;
    for (const e of enemies) {
      if (e.kind !== "mini") activeVal += 1;
    }
    return Math.max(0, stageQuota - stageKills - activeVal);
  }

  function spawnWave() {
    if (isBossStage) return;
    let slots = getRemainingSpawnSlots();
    if (slots <= 0) return;

    const diff = clamp((stage - 1) / (MAX_STAGE - 1), 0, 1);
    const maxActive =
      stage === 1
        ? 4
        : stage === 2
          ? 6
          : stage === 3
            ? 7
            : stage === 4
              ? 8
              : stage === 5
                ? 9
                : Math.min(16, Math.floor(8 + (stage - 5) * 0.45));
    const realActive = enemies.reduce((n, e) => n + (e.kind !== "mini" ? 1 : 0), 0);
    if (realActive >= maxActive) return;

    let spawnedNow = 0;
    const trySpawn = (kind) => {
      if (realActive + spawnedNow >= maxActive || slots <= 0) return;
      spawnEnemy(kind);
      slots -= 1;
      spawnedNow += 1;
    };

    const activeStrikers = () => enemies.reduce((n, e) => n + (e.kind === "striker" ? 1 : 0), 0);
    const maxStrikers = stage >= 10 ? 3 : 2;
    const trySpawnStriker = () => {
      if (activeStrikers() < maxStrikers) trySpawn("striker");
      else trySpawn(Math.random() < 0.5 ? "seeker" : "lancer");
    };
    const activeSentinels = () => enemies.reduce((n, e) => n + (e.kind === "sentinel" ? 1 : 0), 0);
    const trySpawnSentinel = () => {
      if (activeSentinels() < 2) trySpawn("sentinel");
      else trySpawn(Math.random() < 0.5 ? "spinner" : "seeker");
    };

    // Stages 1-8 introduce all 7 ROYGBIV spectral enemies naturally around the Stage 5 Sentinel Boss!
    const r = Math.random();
    if (stage === 1) {
      // Stage 1 (Red): Lancer
      trySpawn("lancer");
      if (enemies.length < 2) trySpawn("lancer");
    } else if (stage === 2) {
      // Stage 2 (Orange): Seeker
      if (r < 0.55) trySpawn("seeker");
      else trySpawn("lancer");
    } else if (stage === 3) {
      // Stage 3 (Yellow): Spinner
      if (r < 0.48) trySpawn("spinner");
      else if (r < 0.74) trySpawn("seeker");
      else trySpawn("lancer");
    } else if (stage === 4) {
      // Stage 4 (Green): Sentinel (builds up to Stage 5 APEX SENTINEL Boss!)
      if (r < 0.44) trySpawnSentinel();
      else if (r < 0.66) trySpawn("spinner");
      else if (r < 0.84) trySpawn("seeker");
      else trySpawn("lancer");
    } else if (stage === 6) {
      // Stage 6 (Blue): Coil (builds up toward Stage 10 APEX FLUX Boss!)
      if (r < 0.48) {
        trySpawn("coil");
        if (Math.random() < 0.55) trySpawn("coil");
      } else if (r < 0.68) trySpawn("spinner");
      else if (r < 0.84) trySpawn("seeker");
      else trySpawn("lancer");
    } else if (stage === 7) {
      // Stage 7 (Indigo): Splitter
      if (r < 0.44) trySpawn("splitter");
      else if (r < 0.64) trySpawn("coil");
      else if (r < 0.8) trySpawn("spinner");
      else if (r < 0.92) trySpawn("seeker");
      else trySpawn("lancer");
    } else if (stage === 8) {
      // Stage 8 (Violet): Striker
      if (r < 0.36) trySpawnStriker();
      else if (r < 0.54) trySpawn("splitter");
      else if (r < 0.7) trySpawn("coil");
      else if (r < 0.84) trySpawn("spinner");
      else if (r < 0.93) trySpawn("seeker");
      else trySpawn("lancer");
    } else {
      // Stage 9+: Full 7-faction ROYGBIV roster + Tough & Elite scaling!
      const bonusSpawn = stage >= 14 && Math.random() < Math.min(0.42, (stage - 13) * 0.04);
      if (r < 0.18) {
        trySpawn("lancer");
      } else if (r < 0.36) {
        trySpawn("seeker");
        if (Math.random() < 0.5) trySpawn("seeker");
      } else if (r < 0.51) {
        trySpawn("spinner");
      } else if (r < 0.62) {
        trySpawnSentinel();
      } else if (r < 0.75) {
        trySpawn("coil");
        if (Math.random() < 0.4) trySpawn("coil");
      } else if (r < 0.88) {
        trySpawn("splitter");
      } else {
        trySpawnStriker();
      }
      if (bonusSpawn) {
        trySpawn(Math.random() < 0.5 ? "seeker" : "lancer");
      }
    }
  }

  function spawnBeam() {
    const horizontal = Math.random() < 0.5;
    let x1, y1, x2, y2;
    if (horizontal) {
      const targetY = clamp(player.y + (Math.random() - 0.5) * 140, 70, height - 70);
      const tilt = (Math.random() - 0.5) * 150;
      x1 = -28;
      y1 = clamp(targetY - tilt, 40, height - 40);
      x2 = width + 28;
      y2 = clamp(targetY + tilt, 40, height - 40);
      // Launch from the farther edge so the Red Striker never clips you point-blank!
      if (player.x < width * 0.5) {
        [x1, x2] = [x2, x1];
        [y1, y2] = [y2, y1];
      }
    } else {
      const targetX = clamp(player.x + (Math.random() - 0.5) * 140, 70, width - 70);
      const tilt = (Math.random() - 0.5) * 150;
      x1 = clamp(targetX - tilt, 40, width - 40);
      y1 = -28;
      x2 = clamp(targetX + tilt, 40, width - 40);
      y2 = height + 28;
      if (player.y < height * 0.5) {
        [x1, x2] = [x2, x1];
        [y1, y2] = [y2, y1];
      }
    }
    audio.playBeamWarn();
    beams.push({
      x1,
      y1,
      x2,
      y2,
      angle: Math.atan2(y2 - y1, x2 - x1),
      state: "warn",
      timer: 1.75,
      warnDuration: 1.75,
      fireDuration: 0.48,
      zipDuration: 0.32,
      fadeDuration: 0.26,
      zipProgress: 0,
      sparkTick: 0,
      phased: false,
      grazed: false
    });
  }

  function spawnMotes(x, y, count = 2) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 95 + Math.random() * 110;
      motes.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 4.8,
        rot: Math.random() * Math.PI
      });
    }
  }

  // ---------- Primary Action (Dash OR Prism Cannon) ----------
  function getAimDirection() {
    let dx = 0;
    let dy = 0;
    if (inputMode === "touch") {
      if (joystick.active && joystick.mag > 0.08) {
        dx = joystick.nx;
        dy = joystick.ny;
      }
    } else if (inputMode === "keyboard") {
      if (keys.has("KeyW") || keys.has("ArrowUp")) dy -= 1;
      if (keys.has("KeyS") || keys.has("ArrowDown")) dy += 1;
      if (keys.has("KeyA") || keys.has("ArrowLeft")) dx -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight")) dx += 1;
    } else if (pointer.active) {
      const pdx = pointer.x - player.x;
      const pdy = pointer.y - player.y;
      if (pdx * pdx + pdy * pdy > 144) {
        dx = pdx;
        dy = pdy;
      }
    }

    if (dx === 0 && dy === 0) {
      if (player.vx * player.vx + player.vy * player.vy > 25) {
        dx = player.vx;
        dy = player.vy;
      } else {
        dx = Math.cos(player.angle);
        dy = Math.sin(player.angle);
      }
    }
    const len = Math.hypot(dx, dy) || 1;
    return { dx: dx / len, dy: dy / len };
  }

  function requestDash() {
    if (gameState !== STATE.PLAYING) return;
    dashBufferTimer = 0.12;
    tryExecuteAction();
  }

  function releaseAction() {
    actionHeld = false;
    actionTouchId = null;
    if (coreStyle === "prime" && primeHolding && gameState === STATE.PLAYING) {
      primeHolding = false;
      primeHoldTimer = 0;
      const { dx, dy } = getAimDirection();
      executePrimeTapDash(dx, dy, Math.atan2(dy, dx));
    } else if (canChargeStriker() && tetherCharging && gameState === STATE.PLAYING) {
      releaseTetherZip();
    } else {
      primeHolding = false;
      primeHoldTimer = 0;
      tetherCharging = false;
      tetherChargeTime = 0;
    }
  }

  function addFluxArcVisual(x1, y1, x2, y2, color = palette.flux, width = 2.8, life = 0.24) {
    fluxArcs.push({
      x1,
      y1,
      x2,
      y2,
      color,
      width,
      life,
      maxLife: life,
      seed: Math.random() * 100
    });
  }

  function findFluxTarget(ox, oy, dx, dy) {
    const forward = findForwardTarget(ox, oy, dx, dy, 520, 0.32);
    if (forward) return forward;
    let best = null;
    let bestD2 = 340 * 340;
    for (const e of enemies) {
      if (e.spawnTimer > 0) continue;
      const d2 = distSq(ox, oy, e.x, e.y);
      if (d2 < bestD2) {
        bestD2 = d2;
        best = e;
      }
    }
    if (boss && boss.spawnTimer <= 0) {
      const d2 = distSq(ox, oy, boss.x, boss.y);
      if (d2 < bestD2) {
        best = boss;
      }
    }
    return best;
  }

  function fireSolarChakram(ox, oy, aimAngle, isPrime = false) {
    const maxActive = getSolarMaxChakrams();
    if (chakrams.length >= maxActive) return;
    const ricoLv = getLv("solar_ricochet");
    const speed = 840 + ricoLv * 60;
    const baseR = 19 + ricoLv * 2.5;
    const bounces = isPrime ? 2 : 2 + ricoLv * 2;
    const enemyBounces = isPrime ? 1 : 1 + ricoLv;
    const baseDmg = 2.0 + ricoLv * 0.45;

    let launchAngle = aimAngle;
    if (!isPrime) {
      const lock = findForwardTarget(
        ox,
        oy,
        Math.cos(aimAngle),
        Math.sin(aimAngle),
        480,
        0.84
      );
      if (lock) {
        launchAngle = Math.atan2(lock.y - oy, lock.x - ox);
      }
    }

    chakrams.push({
      x: ox + Math.cos(launchAngle) * 16,
      y: oy + Math.sin(launchAngle) * 16,
      vx: Math.cos(launchAngle) * speed,
      vy: Math.sin(launchAngle) * speed,
      speed,
      radius: baseR,
      damage: baseDmg,
      bouncesLeft: bounces,
      enemyBouncesLeft: enemyBounces,
      outTimer: 0.62 + ricoLv * 0.18,
      flightTime: 0,
      hitsCount: 0,
      returnTime: 0,
      maxLife: 6.0,
      phase: "out",
      recalled: false,
      rot: launchAngle,
      emberTick: 0.05,
      hitCooldowns: new Map(),
      bossHitCd: 0,
      trail: [{ x: ox, y: oy }]
    });
    if (!isPrime) {
      audio.playChakram();
      addRing(ox, oy, palette.solar, 48, 2.2);
      spawnSparks(ox + Math.cos(launchAngle) * 14, oy + Math.sin(launchAngle) * 14, palette.solar, 8);
    }
  }

  function fireFluxArc(ox, oy, aimAngle, isPrime = false) {
    const chainLv = getLv("flux_chain");
    const reboundLv = getLv("flux_rebound");
    const tempestLv = getLv("flux_tempest");
    const dx = Math.cos(aimAngle);
    const dy = Math.sin(aimAngle);
    const first = findFluxTarget(ox, oy, dx, dy);

    if (!isPrime) {
      audio.playZap();
      addRing(ox, oy, palette.flux, 48, 2.2);
    }

    if (!first) {
      // No target in range: discharge a forward indigo lightning lance
      const endPt = clipRayToArena(ox, oy, dx, dy, 310, 14);
      addFluxArcVisual(ox + dx * 12, oy + dy * 12, endPt.x, endPt.y, palette.flux, 3.0, 0.24);
      spawnSparks(endPt.x, endPt.y, palette.flux, 7);
      if (tempestLv > 0) {
        if (fluxNodes.length >= tempestLv) fluxNodes.shift();
        fluxNodes.push({ x: endPt.x, y: endPt.y, life: 3.8, maxLife: 3.8, zapCd: 0.35, radius: 165 });
      }
      return;
    }

    const maxJumps = isPrime ? 3 : 4 + chainLv * 3;
    const jumpR = 235 + chainLv * 70;
    const visited = new Set();
    let curX = ox + dx * 10;
    let curY = oy + dy * 10;
    let target = first;
    let lastX = first.x;
    let lastY = first.y;

    for (let jump = 0; jump < maxJumps && target; jump++) {
      const tx = target.x;
      const ty = target.y;
      lastX = tx;
      lastY = ty;
      addFluxArcVisual(curX, curY, tx, ty, palette.flux, 2.8 + Math.min(2.2, jump * 0.3), 0.26);
      spawnSparks(tx, ty, palette.flux, 6);

      // Erase enemy bullets along lightning arcs at Prism Rebound Lv2
      if (reboundLv >= 2) {
        for (let bIdx = bossBullets.length - 1; bIdx >= 0; bIdx--) {
          const bb = bossBullets[bIdx];
          if (pointToSegmentDistSq(bb.x, bb.y, curX, curY, tx, ty) <= (18 + bb.radius) ** 2) {
            spawnSparks(bb.x, bb.y, palette.flux, 4);
            bossBullets.splice(bIdx, 1);
          }
        }
      }

      const jumpDmg =
        chainLv >= 2
          ? 2.2 + jump * 0.55
          : chainLv === 1
            ? 1.7 + jump * 0.45
            : 1.4 + jump * 0.35;

      if (target === boss) {
        visited.add("boss");
        damageBoss(1.15 + chainLv * 0.45 + jump * 0.15, tx, ty, "ARC");
        if (gameState !== STATE.PLAYING) return;
      } else {
        visited.add(target.id);
        target.stunTimer = Math.max(target.stunTimer, 0.34 + chainLv * 0.1);
        target.shockedTimer = 2.8;
        hitEnemy(target, {
          fromDash: false,
          damage: jumpDmg,
          sourceX: curX,
          sourceY: curY,
          label: jump >= 2 ? "CHAIN!" : "ARC"
        });
        if (gameState !== STATE.PLAYING) return;
      }

      curX = tx;
      curY = ty;

      // Pick nearest unvisited active enemy or boss within jumpR
      let next = null;
      let bestD2 = jumpR * jumpR;
      for (const e of enemies) {
        if (e.spawnTimer > 0 || visited.has(e.id)) continue;
        const d2 = distSq(curX, curY, e.x, e.y);
        if (d2 < bestD2) {
          bestD2 = d2;
          next = e;
        }
      }
      if (boss && boss.spawnTimer <= 0 && !visited.has("boss")) {
        const d2 = distSq(curX, curY, boss.x, boss.y);
        if (d2 < bestD2) {
          next = boss;
        }
      }
      target = next;
    }

    // Prism Rebound: bolt returns from last target to player ship + local shock blast!
    if (reboundLv > 0) {
      addFluxArcVisual(lastX, lastY, player.x, player.y, palette.playerCore, 3.2, 0.28);
      for (let bIdx = bossBullets.length - 1; bIdx >= 0; bIdx--) {
        const bb = bossBullets[bIdx];
        if (pointToSegmentDistSq(bb.x, bb.y, lastX, lastY, player.x, player.y) <= (24 + bb.radius) ** 2) {
          spawnSparks(bb.x, bb.y, palette.flux, 4);
          bossBullets.splice(bIdx, 1);
        }
      }
      blastArea(player.x, player.y, 102 + reboundLv * 28, palette.flux, "REBOUND!", 1 + reboundLv);
      if (gameState !== STATE.PLAYING) return;
    }

    // Static Field: deploy crackling indigo Static Node at final chain target
    if (tempestLv > 0) {
      if (fluxNodes.length >= tempestLv) fluxNodes.shift();
      fluxNodes.push({
        x: lastX,
        y: lastY,
        life: 3.8 + tempestLv * 0.6,
        maxLife: 3.8 + tempestLv * 0.6,
        zapCd: 0.35,
        radius: 165 + tempestLv * 25
      });
      addRing(lastX, lastY, palette.flux, 44, 1.8);
    }
  }

  function triggerPrimeOriginAbilities(ox, oy, dx, dy, aimAngle) {
    // Sentinel: toss magnetic Proximity Mine slightly forward
    spawnDecoy(ox + dx * 12, oy + dy * 12, dx * 320, dy * 320);

    // Cannon: fire forward-cone locking Prism Volley (with predictive lead & light lock tracking)
    const target = findForwardTarget(ox, oy, dx, dy, 640, 0.6);
    cannonLockTarget = target;
    const boltAngle = target
      ? computeLeadAimAngle(ox, oy, target, 980)
      : aimAngle;
    fireCannonVolley(ox, oy, boltAngle, target);

    // Solar: hurl rebounding Orange Chakram
    fireSolarChakram(ox, oy, aimAngle, true);

    // Flux: discharge Indigo Chain Lightning
    fireFluxArc(ox, oy, aimAngle, true);
    if (gameState !== STATE.PLAYING) return;

    // Nova: unleash Shockwave Blast (+ Resonance Echo if drafted)
    const primeNovaR = 112;
    executePulseNova(ox, oy, primeNovaR, false);
    if (gameState !== STATE.PLAYING) return;
    const echoLv = getLv("pulse_echo");
    if (echoLv > 0) {
      pendingNovas.push({
        x: ox,
        y: oy,
        radius: primeNovaR * (1.35 + echoLv * 0.2),
        timer: 0.28
      });
    }
  }

  function executeBladeSlash(ox, oy, aimAngle, isPrime = false) {
    const slashRange = 132;
    const halfArc = 1.18; // ~68 deg half-angle wide plasma cleave
    const slashColor = isPrime ? palette.mote : palette.blade;
    const dx = Math.cos(aimAngle);
    const dy = Math.sin(aimAngle);

    player.angle = aimAngle;
    player.dashHitCount = 0;
    player.invulnTimer = Math.max(player.invulnTimer, 0.2);

    slashArcs.push({
      x: ox,
      y: oy,
      angle: aimAngle,
      radius: slashRange,
      halfArc,
      color: slashColor,
      life: 0.22,
      maxLife: 0.22
    });

    audio.playDash();
    addRing(ox + dx * 28, oy + dy * 28, slashColor, 62, 2.2);
    addRipple(ox + dx * 48, oy + dy * 48, slashColor, 175, 10);
    spawnSparks(ox + dx * 56, oy + dy * 56, slashColor, 8);

    // Slice enemy & boss projectiles inside the slash arc!
    for (let i = bossBullets.length - 1; i >= 0; i--) {
      const bb = bossBullets[i];
      const bx = bb.x - ox;
      const by = bb.y - oy;
      const dist = Math.hypot(bx, by);
      if (dist <= slashRange + bb.radius + 8) {
        let diffA = Math.atan2(by, bx) - aimAngle;
        while (diffA > Math.PI) diffA -= Math.PI * 2;
        while (diffA < -Math.PI) diffA += Math.PI * 2;
        if (dist < 38 || Math.abs(diffA) <= halfArc + 0.14) {
          spawnSparks(bb.x, bb.y, slashColor, 5);
          bossBullets.splice(i, 1);
        }
      }
    }

    // Cleave all enemies inside the forward arc!
    const snap = enemies.slice();
    for (let i = 0; i < snap.length; i++) {
      if (gameState !== STATE.PLAYING) return;
      const e = snap[i];
      if (!e || e.spawnTimer > 0 || enemies.indexOf(e) === -1) continue;
      const ex = e.x - ox;
      const ey = e.y - oy;
      const dist = Math.hypot(ex, ey);
      if (dist <= slashRange + e.radius) {
        let diffA = Math.atan2(ey, ex) - aimAngle;
        while (diffA > Math.PI) diffA -= Math.PI * 2;
        while (diffA < -Math.PI) diffA += Math.PI * 2;
        if (dist < 36 + e.radius || Math.abs(diffA) <= halfArc) {
          hitEnemy(e, {
            fromDash: true,
            damage: 2,
            sourceX: ox,
            sourceY: oy,
            label: "CLEAVE"
          });
          if (gameState !== STATE.PLAYING) return;
        }
      }
    }

    // Cleave Boss if inside the forward arc!
    if (boss && boss.spawnTimer <= 0 && boss.dashHitCd <= 0) {
      const bx = boss.x - ox;
      const by = boss.y - oy;
      const dist = Math.hypot(bx, by);
      if (dist <= slashRange + boss.radius) {
        let diffA = Math.atan2(by, bx) - aimAngle;
        while (diffA > Math.PI) diffA -= Math.PI * 2;
        while (diffA < -Math.PI) diffA += Math.PI * 2;
        if (dist < 42 + boss.radius || Math.abs(diffA) <= halfArc) {
          boss.dashHitCd = 0.24;
          player.dashHitCount += 1;
          damageBoss(3, boss.x, boss.y, "CLEAVE");
          if (gameState !== STATE.PLAYING) return;
          if (getLv("cleave_nova") > 0) {
            const novaLv = getLv("cleave_nova");
            bladeSurgeTimer = 1.8;
            blastArea(ox, oy, 145 + (novaLv - 1) * 55, palette.blade, "CLEAVE NOVA!", 2);
            if (gameState !== STATE.PLAYING) return;
          }
        }
      }
    }

    // Blade evolutions on Slash:
    // 1. Aftershock Wake: plants glowing plasma charges ahead along slash line
    if (getLv("aftershock") > 0) {
      spawnAftershockMine(clamp(ox + dx * 68, 28, width - 28), clamp(oy + dy * 68, 28, height - 28), 0.24, false);
      spawnAftershockMine(clamp(ox + dx * 118, 28, width - 28), clamp(oy + dy * 118, 28, height - 28), 0.34, false);
    }
    // 2. Phantom Cleave: gravitational vortex echo inside slash zone
    if (getLv("phantom_snap") > 0) {
      spawnAftershockMine(clamp(ox + dx * 78, 28, width - 28), clamp(oy + dy * 78, 28, height - 28), 0.2, true);
    }
    // 3. Crescent Wave: launches a wide flying cyan energy crescent forward!
    const waveLv = getLv("ricochet_dash");
    if (waveLv > 0) {
      spawnBolt(ox + dx * 24, oy + dy * 24, aimAngle, {
        speed: 680 + waveLv * 90,
        radius: 15 + waveLv * 3,
        pierce: 3 + waveLv * 2,
        bounces: waveLv,
        damage: 1.7 + waveLv * 0.35,
        isCrescent: true,
        life: 0.65 + waveLv * 0.3,
        color: slashColor
      });
    }

    // Rapid cooldown reset on hit; full cooldown on whiff
    player.dashCooldownMax = getActionCooldownMax();
    if (player.dashHitCount > 0) {
      player.dashCooldown = 0.16;
      player.readyFlash = 0.2;
    } else {
      player.dashCooldown = player.dashCooldownMax;
    }
  }

  function executePrimeTapDash(dx, dy, aimAngle) {
    const ox = player.x;
    const oy = player.y;
    executeBladeSlash(ox, oy, aimAngle, true);
    if (gameState !== STATE.PLAYING) return;
    triggerPrimeOriginAbilities(ox, oy, dx, dy, aimAngle);
  }

  function releaseTetherZip() {
    if (!tetherCharging) return;
    const chargeFrac = clamp(tetherChargeTime / Math.max(0.01, getTetherChargeMax()), 0, 1);
    const angle = tetherChargeAngle;
    tetherCharging = false;
    tetherChargeTime = 0;

    const ox = player.x;
    const oy = player.y;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const desiredDist = getTetherChargeDistance(chargeFrac);
    const target = clipRayToArena(ox, oy, dx, dy, desiredDist, 0);

    player.angle = angle;
    player.invulnTimer = Math.max(player.invulnTimer, 0.22);
    player.dashCooldownMax = getActionCooldownMax();
    player.dashCooldown = player.dashCooldownMax;

    audio.playLaserFire();
    addShake(3.8 + chargeFrac * 2.5);
    addRing(ox, oy, palette.tether, 44 + chargeFrac * 22, 2.2);
    addRipple(ox, oy, palette.tether, 150, 9);
    spawnSparks(ox + dx * 18, oy + dy * 18, palette.tether, 9);
    spawnSparks(target.x, target.y, palette.tether, 7);

    // Fire the blazing, immediate & persistent straight Laser Beam straight from ship nose!
    commitTetherBeam(ox + dx * 12, oy + dy * 12, target.x, target.y, true);
    if (gameState !== STATE.PLAYING) return;

    if (coreStyle === "prime") {
      triggerPrimeOriginAbilities(ox, oy, dx, dy, angle);
    }
  }

  function executePulseNova(x, y, radius, isEcho = false, cascadeDepth = 0) {
    const volleyLv = getLv("pulse_pull");
    const cascadeLv = getLv("pulse_shards");
    const flareLv = getLv("pulse_flare");

    // Radial Volley: fires straight non-homing violet bolts outward in all directions!
    if (!isEcho && cascadeDepth === 0 && volleyLv > 0) {
      const count = volleyLv >= 2 ? 12 : 8;
      const baseA = player.angle;
      for (let i = 0; i < count; i++) {
        const a = baseA + (i / count) * Math.PI * 2;
        spawnBolt(x + Math.cos(a) * 16, y + Math.sin(a) * 16, a, {
          speed: volleyLv >= 2 ? 840 : 760,
          radius: 6,
          pierce: volleyLv >= 2 ? 2 : 1,
          bounces: 0,
          damage: volleyLv >= 2 ? 1.35 : 1,
          homing: false,
          color: palette.splitter
        });
      }
    }

    // Reflect Boss bullets right back as lethal player bolts (main Nova & Echo only)
    if (cascadeDepth === 0) {
      for (let i = bossBullets.length - 1; i >= 0; i--) {
        const bb = bossBullets[i];
        if (distSq(x, y, bb.x, bb.y) <= (radius + bb.radius) ** 2) {
          const refA = boss
            ? Math.atan2(boss.y - bb.y, boss.x - bb.x)
            : Math.atan2(bb.y - y, bb.x - x);
          spawnBolt(bb.x, bb.y, refA, {
            speed: 880,
            radius: 7,
            pierce: 2,
            bounces: 0,
            damage: 0.85,
            homing: true,
            color: palette.splitter
          });
          bossBullets.splice(i, 1);
        }
      }
    }

    const beforeHits = shatteredCount;
    const blastLabel = cascadeDepth > 0 ? "CASCADE!" : isEcho ? "ECHO!" : "NOVA!";
    const blastDmg = cascadeDepth > 0 ? (cascadeLv >= 2 ? 2 : 1) : 2;
    const killed = blastArea(x, y, radius, palette.splitter, blastLabel, blastDmg);
    if (gameState !== STATE.PLAYING) return;

    // Shatter Cascade: enemies killed by your ring erupt in smaller secondary blasts!
    if (cascadeLv > 0 && killed.length > 0 && cascadeDepth < cascadeLv) {
      const miniR = cascadeLv >= 2 ? 98 : 74;
      for (let k = 0; k < killed.length; k++) {
        if (pendingNovas.length >= 10) break;
        pendingNovas.push({
          x: killed[k].x,
          y: killed[k].y,
          radius: miniR,
          timer: 0.14 + k * 0.035,
          cascadeDepth: cascadeDepth + 1
        });
      }
    }

    const killsThisPulse = shatteredCount - beforeHits;
    if (!isEcho && cascadeDepth === 0 && killsThisPulse >= 2) {
      player.dashCooldown = Math.max(0, player.dashCooldown * 0.45);
    }

    if (!isEcho && cascadeDepth === 0 && flareLv > 0) {
      flares.push({
        x,
        y,
        radius,
        timer: 1.4 + flareLv * 0.6,
        maxTimer: 1.4 + flareLv * 0.6,
        tickCd: 0.22
      });
    }
  }

  function tryExecuteAction() {
    const solarBlocked =
      coreStyle === "solar" &&
      chakrams.length >= getSolarMaxChakrams() &&
      !hasOutboundSolarChakram();
    if (
      player.dashActive ||
      player.dashCooldown > 0 ||
      tetherCharging ||
      tetherZip !== null ||
      primeHolding ||
      solarBlocked
    ) {
      return;
    }

    const { dx, dy } = getAimDirection();
    let aimAngle = Math.atan2(dy, dx);
    dashBufferTimer = 0;

    // 1. PRISM CANNON: Forward-cone auto-lock kiting artillery + compact recoil hop
    if (coreStyle === "cannon") {
      const target = findForwardTarget(player.x, player.y, dx, dy, 640, 0.6);
      cannonLockTarget = target;
      if (target) {
        aimAngle = computeLeadAimAngle(player.x, player.y, target, 980);
      }
      player.angle = aimAngle;
      fireCannonVolley(player.x, player.y, aimAngle, target);
      player.dashCooldownMax = getActionCooldownMax();
      player.dashCooldown = player.dashCooldownMax;
      const rx = Math.cos(aimAngle);
      const ry = Math.sin(aimAngle);
      player.vx -= rx * 170;
      player.vy -= ry * 170;
      addRing(player.x, player.y, palette.bolt, 38, 2);
      addRipple(player.x, player.y, palette.bolt, 130, 8);
      spawnSparks(player.x + rx * 12, player.y + ry * 12, palette.bolt, 5);
      return;
    }

    // 2. PULSE: Expanding Shockwave Nova + bullet reflection
    if (coreStyle === "pulse") {
      const baseR = 116;
      player.dashCooldownMax = getActionCooldownMax();
      player.dashCooldown = player.dashCooldownMax;
      player.invulnTimer = Math.max(player.invulnTimer, 0.28);
      audio.playEmp();
      executePulseNova(player.x, player.y, baseR, false);
      if (gameState !== STATE.PLAYING) return;
      const echoLv = getLv("pulse_echo");
      if (echoLv > 0) {
        pendingNovas.push({
          x: player.x,
          y: player.y,
          radius: baseR * (1.35 + echoLv * 0.2),
          timer: 0.28
        });
      }
      return;
    }

    // 3. SENTINEL: Tosses an armed Magnetic Mine forward along aim (~185px glide)
    if (coreStyle === "construct") {
      const tossSpeed = 620;
      const ox = player.x + Math.cos(aimAngle) * 14;
      const oy = player.y + Math.sin(aimAngle) * 14;
      player.angle = aimAngle;
      spawnDecoy(ox, oy, Math.cos(aimAngle) * tossSpeed, Math.sin(aimAngle) * tossSpeed);
      player.dashCooldownMax = getActionCooldownMax();
      player.dashCooldown = player.dashCooldownMax;
      player.invulnTimer = Math.max(player.invulnTimer, 0.22);
      audio.playPickup();
      addRing(player.x, player.y, palette.construct, 56, 2.1);
      addRipple(player.x, player.y, palette.construct, 150, 9);
      spawnSparks(ox, oy, palette.construct, 7);
      return;
    }

    // 4. STRIKER: Hold to freeze & charge dotted laser aim line; release to zoom across leaving an armed Laser Beam!
    if (coreStyle === "tether") {
      tetherCharging = true;
      tetherChargeTime = 0;
      tetherChargeAngle = aimAngle;
      player.angle = aimAngle;
      player.vx = 0;
      player.vy = 0;
      audio.playBeamWarn();
      addRing(player.x, player.y, palette.tether, 36, 1.8);
      if (!actionHeld) {
        releaseTetherZip();
      }
      return;
    }

    // 4.5. SOLAR: Hurls spinning ricochet boomerang Chakram(s), or click again mid-flight to snap-recall!
    if (coreStyle === "solar") {
      if (chakrams.length >= getSolarMaxChakrams()) {
        recallSolarChakrams();
        return;
      }
      player.angle = aimAngle;
      fireSolarChakram(player.x, player.y, aimAngle, false);
      player.dashCooldownMax = getActionCooldownMax();
      player.dashCooldown = player.dashCooldownMax;
      return;
    }

    // 4.6. FLUX: Discharges Indigo Chain Lightning across packs
    if (coreStyle === "flux") {
      player.angle = aimAngle;
      fireFluxArc(player.x, player.y, aimAngle, false);
      if (gameState !== STATE.PLAYING) return;
      player.dashCooldownMax = getActionCooldownMax();
      player.dashCooldown = player.dashCooldownMax;
      return;
    }

    // 5. PRIME: Quick tap = all 6 instant abilities; Hold = charge Striker Laser Beam!
    if (coreStyle === "prime") {
      if (actionHeld) {
        primeHolding = true;
        primeHoldTimer = 0;
      } else {
        executePrimeTapDash(dx, dy, aimAngle);
      }
      return;
    }

    // 6. BLADE: Short-range forward plasma cleave Slash (no forced dash past cursor!)
    executeBladeSlash(player.x, player.y, aimAngle, false);
  }

  // ---------- Damage, Shatter & Boss Combat ----------
  function damagePlayer(sourceX, sourceY, amount = 18) {
    if (gameState !== STATE.PLAYING) return;
    if (debugInvuln || player.invulnTimer > 0 || player.dashActive || isTetherSurging()) return;

    const dmg = Math.max(1, Math.round(amount));
    const wasAboveLow = player.hp > player.maxHp * 0.35;
    player.hp = Math.max(0, player.hp - dmg);
    syncHealthUI(false);

    if (player.hp <= 0) {
      triggerGameOver();
      return;
    }

    audio.playShieldHit();
    const heavy = dmg >= 24;
    const crossedLow = wasAboveLow && player.hp <= player.maxHp * 0.35;
    player.invulnTimer = heavy ? 1.0 : 0.74;
    if (heavy) {
      combo = 1;
      comboTimer = 0;
      updateComboUI();
    } else if (combo > 1) {
      combo = Math.max(1, Math.ceil(combo * 0.5));
      updateComboUI();
    }

    addShake(clamp(5.5 + dmg * 0.24, 6, 13));
    flashColor = palette.tether;
    flashAlpha = heavy ? 0.24 : 0.16;
    addRing(player.x, player.y, palette.tether, heavy ? 175 : 110, heavy ? 3.2 : 2.2);
    addRipple(player.x, player.y, palette.tether, heavy ? 260 : 170, heavy ? 16 : 10);
    spawnShatterParticles(player.x, player.y, palette.tether, heavy ? 14 : 8, 230);
    addFloater(
      player.x,
      player.y - 24,
      `-${dmg} HP`,
      palette.tether,
      heavy ? 1.15 : 1.0
    );

    // Defensive breathing room push on heavy hits or entering critical HP
    if (heavy || crossedLow) {
      const pushR = 195;
      for (const e of enemies) {
        const dx = e.x - player.x;
        const dy = e.y - player.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < pushR) {
          e.vx = (dx / d) * 290;
          e.vy = (dy / d) * 290;
          e.stunTimer = Math.max(e.stunTimer, 0.55);
        }
      }
      bossBullets = bossBullets.filter(
        (b) => distSq(b.x, b.y, player.x, player.y) > 135 * 135
      );
    }

    if ((getLv("aegis") > 0 || getLv("aegis_bastion") > 0) && player.empHitCd <= 0) {
      player.empHitCd = 2.6;
      triggerEmpPulse(player.x, player.y, 220);
    }
  }

  function hitEnemy(e, opts = {}) {
    if (!e || gameState !== STATE.PLAYING) return;
    const idx = enemies.indexOf(e);
    if (idx === -1) return;

    const fromDash = opts.fromDash !== undefined ? opts.fromDash : true;
    // Throttle continuous beam/wire hits cleanly while letting discrete multi-hits stack
    if (opts.throttle && e.hitCd > 0) return;

    const hpDmg = Math.max(1, Math.round((opts.damage !== undefined ? opts.damage : 1) * 10));
    e.hp = Math.max(0, e.hp - hpDmg);
    e.hitFlash = 0.16;
    if (opts.throttle) {
      e.hitCd = 0.18;
    }

    if (e.hp > 0) {
      if (fromDash) {
        player.dashHitCount += 1;
        player.dashCooldown = 0;
        player.invulnTimer = Math.max(player.invulnTimer, 0.2);
      } else if (opts.resetCooldown) {
        player.dashCooldown = 0;
      }

      const sx = opts.sourceX !== undefined ? opts.sourceX : player.x;
      const sy = opts.sourceY !== undefined ? opts.sourceY : player.y;
      const dx = e.x - sx;
      const dy = e.y - sy;
      const d = Math.hypot(dx, dy) || 1;
      e.vx += (dx / d) * 145;
      e.vy += (dy / d) * 145;
      e.stunTimer = Math.max(e.stunTimer, hpDmg >= 20 ? 0.24 : 0.12);

      addScore(Math.round(hpDmg * 1.5 * combo));
      refreshComboTimer(1.1);
      if (hpDmg >= 20) {
        audio.playArmorCrack();
      } else {
        audio.playGraze();
      }
      spawnSparks(e.x, e.y, palette.playerCore, hpDmg >= 20 ? 8 : 5);
      addRing(e.x, e.y, palette.playerCore, e.radius + 16, 1.8);
      addShake(hpDmg >= 20 ? 3.2 : 1.8);
      return;
    }

    shatterEnemy(e, idx, opts);
  }

  function shatterEnemy(e, index, opts = {}) {
    if (!e || gameState !== STATE.PLAYING) return;
    const liveIdx = enemies[index] === e ? index : enemies.indexOf(e);
    if (liveIdx === -1) return;

    const fromDash = opts.fromDash !== undefined ? opts.fromDash : true;
    enemies.splice(liveIdx, 1);
    shatteredCount += 1;

    if (fromDash) {
      player.dashHitCount += 1;
      player.dashCooldown = 0;
    } else if (opts.resetCooldown) {
      player.dashCooldown = 0;
    }

    const multi = fromDash ? player.dashHitCount : 1;
    const label =
      opts.label ||
      (multi >= 4
        ? "ULTRA!"
        : multi === 3
          ? "TRIPLE!"
          : multi === 2
            ? "DOUBLE!"
            : "SHATTER");

    bumpCombo(multi >= 2 ? 2 : 1, label);
    const pts = e.points * combo * (multi >= 2 ? 1.5 : 1);
    addScore(pts);

    const color =
      e.kind === "seeker"
        ? palette.seeker
        : e.kind === "lancer"
          ? palette.lancer
          : e.kind === "splitter"
            ? palette.splitter
            : e.kind === "sentinel"
              ? palette.sentinel
              : e.kind === "striker"
                ? palette.tether
                : e.kind === "spinner"
                  ? palette.solar
                  : e.kind === "coil"
                    ? palette.flux
                    : palette.mini;

    spawnShatterParticles(e.x, e.y, color, e.kind === "splitter" ? 20 : 13, 310);
    addRing(
      e.x,
      e.y,
      color,
      e.kind === "sentinel" ? 250 : 68,
      e.kind === "sentinel" ? 3.5 : 2.4
    );
    addRipple(
      e.x,
      e.y,
      color,
      e.kind === "sentinel" ? 330 : 210,
      e.kind === "sentinel" ? 19 : 13
    );
    addShake(multi >= 2 ? 9 : fromDash ? 6 : 3.5);
    if (fromDash) {
      hitstopTimer = Math.max(hitstopTimer, multi >= 2 ? 0.04 : 0.026);
    }
    flashColor = color;
    flashAlpha = Math.max(flashAlpha, fromDash ? 0.12 : 0.05);

    if (multi >= 2) {
      addFloater(e.x, e.y - 16, `${label} +${formatNumber(pts)}`, palette.mote, 1.18);
    } else {
      addFloater(e.x, e.y - 10, `+${formatNumber(pts)}`, color, 0.96);
    }

    audio.playShatter(combo, multi);

    // Phase Blade Cleave Nova on multi-shatter!
    if (fromDash && multi === 2 && getLv("cleave_nova") > 0) {
      const novaLv = getLv("cleave_nova");
      bladeSurgeTimer = 1.8;
      blastArea(player.x, player.y, 145 + (novaLv - 1) * 55, palette.blade, "CLEAVE NOVA!", 2);
      if (gameState !== STATE.PLAYING) return;
    }

    // Solar Wake Lv2: enemies slain by Solar erupt in a fiery flare!
    if (
      getLv("solar_blaze") >= 2 &&
      (opts.label === "CHAKRAM" || opts.label === "EMBER" || opts.label === "CORONA")
    ) {
      blastArea(e.x, e.y, 92, palette.solar, "SOLAR FLARE!", 2);
      if (gameState !== STATE.PLAYING) return;
    }

    // Flux Storm Conduit: shattered shocked enemies discharge lightning into nearby foes!
    const conduitLv = getLv("flux_conductor");
    if (conduitLv > 0 && e.shockedTimer > 0 && opts.label !== "CONDUIT!") {
      const zapTargets = enemies
        .filter((other) => other !== e && other.spawnTimer <= 0 && distSq(e.x, e.y, other.x, other.y) <= 195 * 195)
        .sort((a, b) => distSq(e.x, e.y, a.x, a.y) - distSq(e.x, e.y, b.x, b.y))
        .slice(0, conduitLv);
      for (const zt of zapTargets) {
        if (enemies.indexOf(zt) === -1) continue;
        addFluxArcVisual(e.x, e.y, zt.x, zt.y, palette.flux, 2.4, 0.22);
        zt.shockedTimer = 2.4;
        hitEnemy(zt, {
          fromDash: false,
          damage: conduitLv >= 2 ? 2 : 1,
          sourceX: e.x,
          sourceY: e.y,
          label: "CONDUIT!"
        });
        if (gameState !== STATE.PLAYING) return;
      }
      if (conduitLv >= 2 && player.dashCooldown > 0) {
        player.dashCooldown = Math.max(0, player.dashCooldown - 0.14);
      }
    }

    // Special enemy shatter behaviors
    if (e.kind === "splitter") {
      spawnMotes(e.x, e.y, 3);
      splitterBombs.push({
        x: e.x,
        y: e.y,
        timer: 0.92,
        maxTimer: 0.92,
        radius: 102,
        grazed: false
      });
    } else if (e.kind === "sentinel") {
      triggerEmpPulse(e.x, e.y, 260);
      // Shattering the Sentinel also disarms nearby hostile mines!
      for (let mIdx = enemyMines.length - 1; mIdx >= 0; mIdx--) {
        const em = enemyMines[mIdx];
        if (distSq(e.x, e.y, em.x, em.y) <= 280 * 280) {
          spawnSparks(em.x, em.y, palette.sentinel, 5);
          enemyMines.splice(mIdx, 1);
        }
      }
      addFloater(e.x, e.y - 30, "EMP PULSE!", palette.sentinel, 1.2);
      spawnMotes(e.x, e.y, 4);
    } else {
      spawnMotes(e.x, e.y, e.kind === "mini" ? 1 : e.kind === "striker" ? 3 : 2);
    }

    // Stage progress (Splitters' spawned minions do NOT count toward stage kill quota,
    // but all spawned minions & pending Splitter detonations must be cleared to finish the stage!)
    if (!isBossStage && gameState === STATE.PLAYING) {
      if (e.kind !== "mini") {
        stageKills += 1;
      }
      syncStageUI();
      checkStageClear();
    }
  }

  function checkStageClear() {
    if (isBossStage || gameState !== STATE.PLAYING) return;
    if (stageKills < stageQuota) return;
    if (enemies.length > 0 || splitterBombs.length > 0 || bossBullets.length > 0) return;
    beginStageClear();
  }

  function damageBoss(amount, hitX, hitY, tag = "HIT") {
    if (!boss || boss.spawnTimer > 0 || gameState !== STATE.PLAYING) return;
    const hpDmg = Math.max(1, Math.round(amount * 10));
    boss.hp = Math.max(0, boss.hp - hpDmg);
    boss.hitFlash = 0.16;
    syncStageUI();

    const pts = Math.round(9 * hpDmg * combo);
    addScore(pts);
    refreshComboTimer(1.5);
    spawnSparks(hitX, hitY, palette.bossAccent, 8);
    addRing(hitX, hitY, palette.bossAccent, 52, 2.2);
    addShake(5.5);
    addFloater(hitX, hitY - 16, `${tag} -${hpDmg}`, palette.bossAccent, 1.0);
    audio.playBossHit();

    if (boss.hp <= 0) {
      const bx = boss.x;
      const by = boss.y;
      const tier = boss.tier;
      const bossUnlockId = boss.unlockId;
      boss = null;
      bossBullets = [];
      shatteredCount += 1;

      const bonus = 1000 * tier * combo;
      addScore(bonus);
      bumpCombo(2, "BOSS DOWN!");
      audio.playBossDefeat();

      spawnShatterParticles(bx, by, palette.boss, 36, 420);
      spawnShatterParticles(bx, by, palette.bossAccent, 22, 340);
      addRing(bx, by, palette.boss, 260, 4);
      addRipple(bx, by, palette.boss, 420, 26);
      addShake(14);
      flashColor = palette.bossAccent;
      flashAlpha = 0.28;
      spawnMotes(bx, by, 10);
      addFloater(bx, by - 26, `BOSS SHATTERED! +${formatNumber(bonus)}`, palette.mote, 1.35);

      // Restore +30 HP on Boss Clear
      if (player.hp < player.maxHp) {
        const heal = Math.min(30, player.maxHp - player.hp);
        player.hp += heal;
        syncHealthUI(true);
        addFloater(player.x, player.y - 34, `+${heal} HP RESTORED`, palette.moteOrb, 1.12);
      }

      // Defeating each Spectral Boss unlocks that exact ship (Stage 5 Sentinel, 10 Flux, 15 Nova, 20 Striker, 25 Prime)!
      if (bossUnlockId) {
        unlockClass(bossUnlockId);
      }

      beginStageClear();
    }
  }

  // ---------- Stage Progression & Upgrade Draft ----------
  function startStage(stageNum) {
    stage = stageNum;
    // 25-Stage Campaign: Every 5th stage (5, 10, 15, 20, 25) is a locked-character Spectral Boss!
    isBossStage = stage % 5 === 0;
    stageKills = 0;
    const onboardingQuotas = [6, 8, 9, 10, 10, 11, 12, 13];
    stageQuota =
      stage <= 8
        ? onboardingQuotas[stage - 1]
        : Math.min(26, 14 + Math.floor((stage - 9) * 0.72));
    boss = null;
    bossBullets = [];
    beams = [];
    mines = [];
    splitterBombs = [];
    enemyMines = [];
    slashArcs = [];
    tethers = [];
    flares = [];
    pendingNovas = [];
    chakrams = [];
    solarEmbers = [];
    solarHaloTimer = 0;
    fluxArcs = [];
    fluxNodes = [];
    enemyArcs = [];
    fluxLockTarget = null;
    primeHolding = false;
    primeHoldTimer = 0;
    tetherCharging = false;
    tetherChargeTime = 0;
    tetherZip = null;
    tetherActiveTimer = 0;
    tetherAfterimageTick = 0;
    tetherBossHitCd = 0;
    tetherLoopCd = 0;
    tetherRibbonId += 1;
    tetherSeq = 0;
    tetherLastX = player.x;
    tetherLastY = player.y;
    enemies = [];

    spawnTimer = stage === 1 ? 0.9 : 0.65;
    beamTimer = stage === 4 ? 2.2 : Math.max(4.4, 10.4 - (stage - 4) * 0.3);
    sentinelTimer = stage === 3 ? 3.2 : 11.0;
    pylonSpawnTimer = 2.0;

    player.invulnTimer = Math.max(player.invulnTimer, 1.15);
    player.dashCooldown = 0;
    player.dashCooldownMax = getActionCooldownMax();
    syncDroneCount();
    syncStageUI();
    syncMobileActionLabel();

    if (isBossStage) {
      spawnBoss();
      showStageBanner(
        stage === MAX_STAGE ? `STAGE ${MAX_STAGE} · FINAL BOSS` : `STAGE ${stage} · BOSS`,
        boss.name,
        true
      );
    } else {
      showStageBanner(`STAGE ${stage} / ${MAX_STAGE}`, `${stageQuota} FOES`, false);
      if (stage === 1) {
        spawnEnemy("lancer");
        spawnEnemy("lancer");
      } else if (stage === 2) {
        spawnEnemy("seeker");
        spawnEnemy("lancer");
      } else if (stage === 3) {
        spawnEnemy("spinner");
        spawnEnemy("lancer");
      } else if (stage === 4) {
        spawnEnemy("sentinel");
        spawnEnemy("seeker");
      } else if (stage === 6) {
        spawnEnemy("coil");
        spawnEnemy("coil");
      } else if (stage === 7) {
        spawnEnemy("splitter");
        spawnEnemy("seeker");
      } else if (stage === 8) {
        spawnEnemy("striker");
        spawnEnemy("lancer");
      } else if (stage === 9) {
        spawnEnemy("seeker", null, 1);
        spawnEnemy("lancer", null, 1);
      } else {
        spawnEnemy("seeker");
        spawnEnemy("lancer");
      }
    }
  }

  function isDraftStage(s) {
    return s === 5 || s === 10 || s === 15 || s === 20;
  }

  function beginStageClear() {
    if (gameState !== STATE.PLAYING) return;
    gameState = STATE.STAGE_CLEAR;
    const isFinalClear = stage >= MAX_STAGE;
    const hasDraft = isDraftStage(stage);
    stageClearTimer = isFinalClear ? 1.25 : hasDraft ? 0.88 : 0.7;
    if (hasDraft || isFinalClear) resetJoystick();
    if (isFinalClear) {
      audio.playVictory();
    } else {
      audio.playStageClear();
    }

    for (const e of enemies) {
      spawnShatterParticles(e.x, e.y, palette.player, 6, 180);
    }
    enemies = [];
    beams = [];
    bossBullets = [];
    mines = [];
    splitterBombs = [];
    enemyMines = [];
    slashArcs = [];
    tethers = [];
    flares = [];
    pendingNovas = [];
    chakrams = [];
    solarEmbers = [];
    solarHaloTimer = 0;
    fluxArcs = [];
    fluxNodes = [];
    enemyArcs = [];
    fluxLockTarget = null;
    actionHeld = false;
    actionTouchId = null;
    primeHolding = false;
    primeHoldTimer = 0;
    tetherCharging = false;
    tetherChargeTime = 0;
    tetherZip = null;
    tetherActiveTimer = 0;
    tetherBossHitCd = 0;
    tetherLoopCd = 0;

    const bannerTitle = isFinalClear
      ? "VICTORY!"
      : hasDraft
        ? "MECHANIC UPGRADE"
        : "CLEAR";
    showStageBanner(
      isFinalClear ? "ALL 25 STAGES CLEARED" : `STAGE ${stage}`,
      bannerTitle,
      hasDraft
    );
  }

  function rollUpgradeDraft() {
    const shuffle = (arr) => arr.slice().sort(() => Math.random() - 0.5);

    // Stages 5, 10, 15, 20: 4 Major Mechanic Evolution Drafts tailored to your chosen Class!
    // Prime drafts cross-class mechanics from ALL 5 class trees!
    const pathEligible = UPGRADE_CATALOG.filter((u) => {
      if (getLv(u.id) >= u.maxLevel) return false;
      if (coreStyle === "prime") return u.path !== "core";
      return u.path === coreStyle;
    });
    const universalEligible = UPGRADE_CATALOG.filter(
      (u) => u.path === "core" && getLv(u.id) < u.maxLevel
    );

    const unownedPath = shuffle(pathEligible.filter((u) => getLv(u.id) === 0));
    const ownedPath = shuffle(pathEligible.filter((u) => getLv(u.id) > 0));
    const picks = [];

    if (stage === 5) {
      // First draft always offers 3 brand-new Lv.1 mechanics for your Class!
      while (picks.length < 3 && unownedPath.length > 0) picks.push(unownedPath.shift());
    } else {
      // Later drafts offer at least 1 Lv.2 Evolution if owned + new mechanics + optional Aegis Plating
      if (ownedPath.length > 0) picks.push(ownedPath.shift());
      const rest = shuffle([...unownedPath, ...ownedPath, ...universalEligible]);
      while (picks.length < 3 && rest.length > 0) picks.push(rest.shift());
    }

    const options = picks.map((u) => {
      const nextLv = getLv(u.id) + 1;
      return {
        kind: "major",
        id: u.id,
        path: u.path,
        title: u.title,
        badge: nextLv === 1 ? "NEW MECHANIC" : `EVOLVE LV ${nextLv}`,
        desc: u.desc(nextLv),
        footer: u.footer
      };
    });

    return { tier: "major", options };
  }

  function renderBuildChips(container) {
    const chips = [];
    if (coreStyle) {
      chips.push(`<span class="build-chip style-chip">${getStyleName()}</span>`);
    }
    for (const u of UPGRADE_CATALOG) {
      const lv = getLv(u.id);
      if (lv > 0) {
        chips.push(`<span class="build-chip">${u.title}${lv > 1 ? ` Lv.${lv}` : ""}</span>`);
      }
    }
    if (chips.length > 0) {
      container.innerHTML = chips.join("");
      container.hidden = false;
    } else {
      container.hidden = true;
    }
  }

  function openUpgradeDraft() {
    gameState = STATE.UPGRADING;
    stageBannerEl.hidden = true;
    syncMobileControlsVisibility();

    const draft = rollUpgradeDraft();
    activeDraftOptions = draft.options;
    if (upgradeModalEl) {
      upgradeModalEl.classList.add("major");
    }

    const milestoneNum = Math.floor(stage / 5);
    upgradeEyebrowEl.textContent = `STAGE ${stage} BOSS DEFEATED · EVOLUTION ${milestoneNum}/4`;
    upgradeTitleEl.textContent = `EVOLVE ${getStyleName()}`;
    upgradeSubEl.textContent =
      stage === 20
        ? "Final evolution before the Stage 25 Final Boss."
        : `Next Boss & Evolution at Stage ${stage + 5}.`;

    upgradeCardsEl.innerHTML = activeDraftOptions
      .map((opt, idx) => {
        const meta = PATH_META[opt.path] || PATH_META.core;
        const icon = ICONS[opt.path] || ICONS.core;
        return `
          <button type="button" class="upgrade-card" data-draft-idx="${idx}" style="--card-accent: ${meta.cssVar}">
            <div class="upgrade-card-top">
              <span class="path-badge">${meta.label}</span>
              <span class="level-badge">${opt.badge}</span>
            </div>
            <div class="upgrade-icon">${icon}</div>
            <div class="upgrade-card-title">${opt.title}</div>
            <div class="upgrade-card-desc">${opt.desc}</div>
            <div class="upgrade-card-footer">
              <span>${opt.footer}</span>
              <span class="upgrade-hotkey">${idx + 1}</span>
            </div>
          </button>
        `;
      })
      .join("");

    renderBuildChips(buildSummaryEl);
    upgradeOverlay.classList.add("active");
  }

  function selectDraftOption(idx) {
    if (gameState !== STATE.UPGRADING) return;
    const opt = activeDraftOptions[idx];
    if (!opt) return;

    audio.playUpgradePick();

    upgrades[opt.id] = (upgrades[opt.id] || 0) + 1;
    if (opt.id === "aegis") {
      player.maxHp += 30;
      player.hp = Math.min(player.maxHp, player.hp + 30);
      syncHealthUI(true);
    } else if (opt.id === "aegis_bastion") {
      player.maxHp += 25;
      player.hp = Math.min(player.maxHp, player.hp + 25);
      syncHealthUI(true);
    }

    syncDroneCount();
    upgradeOverlay.classList.remove("active");
    gameState = STATE.PLAYING;
    syncMobileControlsVisibility();
    startStage(stage + 1);
  }

  function returnToClassSelect() {
    gameState = STATE.MENU;
    resetJoystick();
    pauseOverlay.classList.remove("active");
    gameOverOverlay.classList.remove("active");
    upgradeOverlay.classList.remove("active");
    pauseBtn.hidden = true;
    shieldBarEl.hidden = true;
    stageHudEl.hidden = true;
    comboHudEl.hidden = true;
    stageBannerEl.hidden = true;
    syncMobileControlsVisibility();
    renderClassSelector();
    startOverlay.classList.add("active");
  }

  // ---------- Game Lifecycle ----------
  function resetJoystick() {
    joystick.active = false;
    joystick.touchId = null;
    joystick.nx = 0;
    joystick.ny = 0;
    joystick.mag = 0;
    if (mobileStickZoneEl) mobileStickZoneEl.classList.remove("active");
    if (mobileStickBaseEl) {
      mobileStickBaseEl.style.left = "50%";
      mobileStickBaseEl.style.top = "50%";
    }
    if (mobileStickKnobEl) {
      mobileStickKnobEl.style.left = "50%";
      mobileStickKnobEl.style.top = "50%";
    }
  }

  function startGame() {
    audio.unlock();
    audio.playStart();

    gameState = STATE.PLAYING;
    score = 0;
    displayScore = 0;
    elapsed = 0;
    combo = 1;
    maxCombo = 1;
    comboTimer = 0;
    shatteredCount = 0;
    grazeCount = 0;
    hitstopTimer = 0;
    shakeMag = 0;
    flashAlpha = 0;

    // Reset run state while keeping the selected Class!
    if (!isClassUnlocked(coreStyle)) coreStyle = "blade";
    const cls = getClassDef(coreStyle);
    upgrades = {};
    runVictory = false;
    decoyCooldown = 0;
    missileCooldown = 0;
    droneOverclockTimer = 0;
    bladeSurgeTimer = 0;
    bastionPulseTimer = 0;
    cannonLockTarget = null;
    actionHeld = false;
    actionTouchId = null;
    primeHolding = false;
    primeHoldTimer = 0;
    tetherCharging = false;
    tetherChargeTime = 0;
    tetherZip = null;
    tetherActiveTimer = 0;
    tetherAfterimageTick = 0;
    tetherBossHitCd = 0;
    tetherLoopCd = 0;

    enemies = [];
    boss = null;
    bossBullets = [];
    beams = [];
    bolts = [];
    drones = [];
    decoys = [];
    pylons = [];
    mines = [];
    splitterBombs = [];
    enemyMines = [];
    slashArcs = [];
    tethers = [];
    flares = [];
    pendingNovas = [];
    chakrams = [];
    solarEmbers = [];
    solarHaloTimer = 0;
    fluxArcs = [];
    fluxNodes = [];
    enemyArcs = [];
    fluxLockTarget = null;
    motes = [];
    particles = [];
    rings = [];
    floaters = [];
    ripples = [];

    player.x = width / 2;
    player.y = height / 2;
    player.prevX = player.x;
    player.prevY = player.y;
    tetherRibbonId += 1;
    tetherSeq = 0;
    tetherLastX = player.x;
    tetherLastY = player.y;
    player.vx = 0;
    player.vy = 0;
    player.hp = cls.hp;
    player.maxHp = cls.hp;
    player.empHitCd = 0;
    player.dashActive = false;
    player.dashTimer = 0;
    player.dashCooldown = 0;
    player.dashHitCount = 0;
    player.invulnTimer = 0.8;
    player.readyFlash = 0;
    player.trail = [];
    player.afterimages = [];
    resetJoystick();
    dashBufferTimer = 0;

    scoreValueEl.textContent = "0";
    comboHudEl.hidden = true;
    shieldBarEl.hidden = false;
    stageHudEl.hidden = false;
    syncHealthUI(false);

    startOverlay.classList.remove("active");
    pauseOverlay.classList.remove("active");
    upgradeOverlay.classList.remove("active");
    gameOverOverlay.classList.remove("active");
    pauseBtn.hidden = false;
    syncMobileControlsVisibility();
    resize();

    player.x = width / 2;
    player.y = height / 2;
    player.prevX = player.x;
    player.prevY = player.y;
    tetherLastX = player.x;
    tetherLastY = player.y;

    addRing(player.x, player.y, palette.player, 90, 2.5);
    addRipple(player.x, player.y, palette.player, 260, 14);
    startStage(1);
  }

  function pauseGame() {
    if (gameState !== STATE.PLAYING) return;
    gameState = STATE.PAUSED;
    actionHeld = false;
    actionTouchId = null;
    primeHolding = false;
    primeHoldTimer = 0;
    tetherCharging = false;
    tetherChargeTime = 0;
    resetJoystick();
    pauseOverlay.classList.add("active");
    syncMobileControlsVisibility();
  }

  function resumeGame() {
    if (gameState !== STATE.PAUSED) return;
    gameState = STATE.PLAYING;
    pauseOverlay.classList.remove("active");
    syncMobileControlsVisibility();
  }

  function showEndScreen(victory) {
    gameState = STATE.GAMEOVER;
    runVictory = victory;
    resetJoystick();

    if (victory) {
      addScore(5000);
      spawnShatterParticles(player.x, player.y, palette.mote, 32, 360);
      addRing(player.x, player.y, palette.mote, 220, 3.5);
      addRipple(player.x, player.y, palette.mote, 400, 22);
      flashColor = palette.mote;
      flashAlpha = 0.22;
    } else {
      audio.playGameOver();
      spawnShatterParticles(player.x, player.y, palette.player, 28, 380);
      spawnShatterParticles(player.x, player.y, palette.tether, 16, 260);
      addRing(player.x, player.y, palette.tether, 160, 3.5);
      addRipple(player.x, player.y, palette.tether, 360, 22);
      addShake(12);
      flashColor = palette.tether;
      flashAlpha = 0.28;
    }

    const finalScore = Math.floor(score);
    displayScore = finalScore;
    scoreValueEl.textContent = formatNumber(finalScore);
    comboHudEl.hidden = true;
    stageBannerEl.hidden = true;

    const isNewBest = finalScore > bestScore && finalScore > 0;
    if (isNewBest) {
      bestScore = finalScore;
      saveBestScore(bestScore);
      bestValueEl.textContent = formatNumber(bestScore);
    }

    if (gameOverCardEl) gameOverCardEl.classList.toggle("victory", victory);
    if (gameOverTitleEl) gameOverTitleEl.textContent = victory ? "VICTORY" : "RUN COMPLETE";

    finalScoreEl.textContent = formatNumber(finalScore);
    bestCompareEl.textContent = `BEST ${formatNumber(bestScore)}`;
    newBestBadge.textContent = victory && !isNewBest ? "CAMPAIGN COMPLETE" : "NEW BEST";
    newBestBadge.hidden = !(isNewBest || victory);
    statStageEl.textContent = `${stage} / ${MAX_STAGE}`;
    statMaxChainEl.textContent = `×${maxCombo}`;
    statShatteredEl.textContent = String(shatteredCount);
    statTimeEl.textContent = `${elapsed.toFixed(1)}s`;
    renderBuildChips(gameOverBuildEl);
    shareBtn.textContent = "COPY SCORE";

    pauseBtn.hidden = true;
    syncMobileControlsVisibility();

    setTimeout(() => {
      if (gameState === STATE.GAMEOVER) {
        gameOverOverlay.classList.add("active");
      }
    }, victory ? 180 : 360);
  }

  function triggerGameOver() {
    if (gameState !== STATE.PLAYING) return;
    showEndScreen(false);
  }

  function triggerVictory() {
    if (gameState !== STATE.STAGE_CLEAR) return;
    unlockClass("prime");
    showEndScreen(true);
  }

  // ---------- Update Loops ----------
  function updateAttract(dt) {
    for (const s of attractShapes) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rot += s.rotSpeed * dt;
      if (s.x < -40) s.x = width + 40;
      if (s.x > width + 40) s.x = -40;
      if (s.y < -40) s.y = height + 40;
      if (s.y > height + 40) s.y = -40;
    }
  }

  function collectMote(m) {
    addScore(25 * combo);
    refreshComboTimer(0.7);
    if (player.dashCooldown > 0) {
      player.dashCooldown = Math.max(0, player.dashCooldown - 0.11);
      if (player.dashCooldown === 0) {
        player.readyFlash = 0.28;
        addRing(player.x, player.y, palette.moteOrb, 34, 1.8);
      }
    }

    if (player.hp < player.maxHp) {
      const heal = Math.min(MOTE_HEAL_AMOUNT, player.maxHp - player.hp);
      player.hp += heal;
      syncHealthUI(true);
      addFloater(m.x, m.y - 10, `+${heal}`, palette.moteOrb, 0.85);
    }

    audio.playPickup();
    spawnSparks(m.x, m.y, palette.moteOrb, 5);
  }

  function updateStageClear(dt) {
    stageClearTimer -= dt;
    // Fade out any uncollected motes cleanly without fake stage-end vacuum
    for (let i = motes.length - 1; i >= 0; i--) {
      const m = motes[i];
      m.life -= dt * 3.2;
      m.rot += dt * 4.5;
      if (m.life <= 0) {
        motes.splice(i, 1);
      }
    }
    displayScore += (score - displayScore) * Math.min(1, dt * 16);
    scoreValueEl.textContent = formatNumber(Math.ceil(displayScore));
    updateParticlesAndVfx(dt);

    if (stageClearTimer <= 0) {
      if (stage >= MAX_STAGE) {
        triggerVictory();
      } else if (isDraftStage(stage)) {
        openUpgradeDraft();
      } else {
        // Non-milestone stages flow seamlessly into the next stage with zero popups
        gameState = STATE.PLAYING;
        startStage(stage + 1);
      }
    }
  }

  function updatePlaying(dt) {
    if (bannerTimer > 0) {
      bannerTimer -= dt;
      if (bannerTimer <= 0) stageBannerEl.hidden = true;
    }

    if (hitstopTimer > 0) {
      hitstopTimer -= dt;
      updateParticlesAndVfx(dt * 0.25);
      return;
    }

    elapsed += dt;
    if (player.empHitCd > 0) player.empHitCd = Math.max(0, player.empHitCd - dt);
    if (decoyCooldown > 0) decoyCooldown = Math.max(0, decoyCooldown - dt);
    if (missileCooldown > 0) missileCooldown = Math.max(0, missileCooldown - dt);
    if (droneOverclockTimer > 0) droneOverclockTimer = Math.max(0, droneOverclockTimer - dt);
    if (bladeSurgeTimer > 0) bladeSurgeTimer = Math.max(0, bladeSurgeTimer - dt);
    if (coreStyle === "cannon" || coreStyle === "prime") {
      const aim = getAimDirection();
      cannonLockTarget = findForwardTarget(player.x, player.y, aim.dx, aim.dy, 640, 0.6);
    } else {
      cannonLockTarget = null;
    }
    if (coreStyle === "flux") {
      const aim = getAimDirection();
      fluxLockTarget = findFluxTarget(player.x, player.y, aim.dx, aim.dy);
    } else {
      fluxLockTarget = null;
    }

    // Construct Aegis Bastion Defensive Aura
    const bastionLv = getLv("aegis_bastion");
    if (bastionLv > 0) {
      const auraR = 88 + bastionLv * 28;
      bastionPulseTimer -= dt;
      for (let i = bossBullets.length - 1; i >= 0; i--) {
        const bb = bossBullets[i];
        if (distSq(player.x, player.y, bb.x, bb.y) <= auraR * auraR) {
          spawnSparks(bb.x, bb.y, palette.construct, 4);
          bossBullets.splice(i, 1);
        }
      }
      if (bastionPulseTimer <= 0) {
        bastionPulseTimer = 0.45;
        for (const e of enemies) {
          if (e.spawnTimer > 0 || e.kind === "sentinel") continue;
          const dx = e.x - player.x;
          const dy = e.y - player.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < auraR + e.radius) {
            e.vx += (dx / d) * (170 + bastionLv * 70);
            e.vy += (dy / d) * (170 + bastionLv * 70);
            if (bastionLv >= 2) e.stunTimer = Math.max(e.stunTimer, 0.45);
          }
        }
      }
    }

    addScore(dt * 12 * combo);
    displayScore += (score - displayScore) * Math.min(1, dt * 16);
    scoreValueEl.textContent = formatNumber(Math.ceil(displayScore));

    if (combo > 1) {
      comboTimer -= dt;
      if (comboTimer <= 0) {
        combo = 1;
        comboTimer = 0;
      }
      updateComboUI();
    }

    player.prevX = player.x;
    player.prevY = player.y;

    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.readyFlash > 0) player.readyFlash = Math.max(0, player.readyFlash - dt);

    if (player.dashCooldown > 0) {
      player.dashCooldown = Math.max(0, player.dashCooldown - dt);
      if (player.dashCooldown === 0) {
        player.readyFlash = 0.28;
        addRing(player.x, player.y, palette.player, 32, 1.8);
      }
    }

    // Prime Tap-vs-Hold detector: quick tap -> Blade Dash; hold >= 0.15s -> Striker Laser Charge!
    if (coreStyle === "prime" && primeHolding) {
      if (!actionHeld) {
        primeHolding = false;
        primeHoldTimer = 0;
        const { dx, dy } = getAimDirection();
        executePrimeTapDash(dx, dy, Math.atan2(dy, dx));
        if (gameState !== STATE.PLAYING) return;
      } else {
        primeHoldTimer += dt;
        if (primeHoldTimer >= PRIME_HOLD_THRESHOLD) {
          primeHolding = false;
          primeHoldTimer = 0;
          tetherCharging = true;
          tetherChargeTime = 0;
          const aim = getAimDirection();
          tetherChargeAngle = Math.atan2(aim.dy, aim.dx);
          player.angle = tetherChargeAngle;
          player.vx = 0;
          player.vy = 0;
          audio.playBeamWarn();
          addRing(player.x, player.y, palette.tether, 36, 1.8);
        }
      }
    }

    if (dashBufferTimer > 0) {
      dashBufferTimer -= dt;
      tryExecuteAction();
    } else if (
      actionHeld &&
      canChargeStriker() &&
      !primeHolding &&
      !tetherCharging &&
      !tetherZip &&
      !player.dashActive &&
      player.dashCooldown <= 0
    ) {
      tryExecuteAction();
    }

    // Mobile action button cooldown / charge progress ring
    if (isTouchDevice) {
      const isChargingTether = canChargeStriker() && tetherCharging;
      const isZippingTether = canChargeStriker() && tetherZip !== null;
      const solarCanRecall =
        coreStyle === "solar" &&
        chakrams.length >= getSolarMaxChakrams() &&
        hasOutboundSolarChakram();
      const solarEmpty =
        coreStyle === "solar" &&
        chakrams.length >= getSolarMaxChakrams() &&
        !solarCanRecall;
      const onCooldown =
        (player.dashCooldown > 0 || solarEmpty) &&
        !player.dashActive &&
        !isChargingTether &&
        !isZippingTether;
      mobileDashBtn.classList.toggle("cooldown", onCooldown);
      if (mobileDashLabel && coreStyle === "solar") {
        const wanted = solarCanRecall ? "RECALL" : "CHAKRAM";
        if (mobileDashLabel.textContent !== wanted) mobileDashLabel.textContent = wanted;
      }
      if (mobileDashRing) {
        const progress = isChargingTether
          ? clamp(tetherChargeTime / Math.max(0.01, getTetherChargeMax()), 0, 1)
          : isZippingTether || solarCanRecall
            ? 1
            : solarEmpty
              ? 0.25
              : onCooldown
                ? clamp(1 - player.dashCooldown / Math.max(0.01, player.dashCooldownMax), 0, 1)
                : 1;
        mobileDashRing.style.strokeDashoffset = String(
          DASH_RING_CIRCUMFERENCE * (1 - progress)
        );
      }
    }

    // Movement
    if (canChargeStriker() && tetherZip) {
      // Blazing straight-line Laser Zoom!
      tetherZip.timer -= dt;
      const frac = clamp(1 - tetherZip.timer / Math.max(0.01, tetherZip.duration), 0, 1);
      const nx = tetherZip.startX + (tetherZip.endX - tetherZip.startX) * frac;
      const ny = tetherZip.startY + (tetherZip.endY - tetherZip.startY) * frac;
      player.vx = (nx - player.x) / Math.max(dt, 0.001);
      player.vy = (ny - player.y) / Math.max(dt, 0.001);
      player.x = nx;
      player.y = ny;
      player.angle = tetherZip.angle;

      player.afterimages.push({
        x: player.x,
        y: player.y,
        angle: player.angle,
        life: 0.2,
        maxLife: 0.2
      });
      tetherZip.sparkTick -= dt;
      if (tetherZip.sparkTick <= 0) {
        tetherZip.sparkTick = 0.022;
        spawnSparks(player.x, player.y, palette.tether, 2);
      }

      if (tetherZip.timer <= 0) {
        const finished = tetherZip;
        tetherZip = null;
        player.x = finished.endX;
        player.y = finished.endY;
        player.vx *= 0.16;
        player.vy *= 0.16;
        player.invulnTimer = Math.max(player.invulnTimer, 0.14);
        player.dashCooldownMax = getActionCooldownMax();
        player.dashCooldown = player.dashCooldownMax;
        addRing(player.x, player.y, palette.tether, 48, 2.2);
        commitTetherBeam(finished.startX, finished.startY, finished.endX, finished.endY);
        if (gameState !== STATE.PLAYING) return;
      }
    } else if (canChargeStriker() && tetherCharging) {
      // Frozen in place while charging — cursor / WASD / thumbstick aims the dotted line 360°!
      player.vx = 0;
      player.vy = 0;
      const chargeMax = getTetherChargeMax();
      tetherChargeTime = Math.min(chargeMax, tetherChargeTime + dt);
      const aim = getAimDirection();
      tetherChargeAngle = Math.atan2(aim.dy, aim.dx);
      player.angle = tetherChargeAngle;
      if (!actionHeld) {
        releaseTetherZip();
      }
    } else if (player.dashActive) {
      player.dashTimer -= dt;
      player.vx = player.dashDirX * player.dashSpeed;
      player.vy = player.dashDirY * player.dashSpeed;
      player.x += player.vx * dt;
      player.y += player.vy * dt;

      player.afterimages.push({
        x: player.x,
        y: player.y,
        angle: player.angle,
        life: 0.22,
        maxLife: 0.22
      });

      // Aftershock Wake mines along dash trail
      if (getLv("aftershock") > 0) {
        player.aftershockTick -= dt;
        if (player.aftershockTick <= 0) {
          spawnAftershockMine(player.x, player.y, 0.28, false);
          player.aftershockTick = 0.048;
        }
      }

      // Wall bounce (Ricochet Edge) or soft clamp
      const pad = 18;
      let hitWall = false;
      if (player.x < pad) {
        player.x = pad;
        if (player.dashReboundsLeft > 0) {
          player.dashDirX = Math.abs(player.dashDirX);
          hitWall = true;
        }
      } else if (player.x > width - pad) {
        player.x = width - pad;
        if (player.dashReboundsLeft > 0) {
          player.dashDirX = -Math.abs(player.dashDirX);
          hitWall = true;
        }
      }
      if (player.y < pad) {
        player.y = pad;
        if (player.dashReboundsLeft > 0) {
          player.dashDirY = Math.abs(player.dashDirY);
          hitWall = true;
        }
      } else if (player.y > height - pad) {
        player.y = height - pad;
        if (player.dashReboundsLeft > 0) {
          player.dashDirY = -Math.abs(player.dashDirY);
          hitWall = true;
        }
      }

      if (hitWall) {
        player.dashReboundsLeft -= 1;
        player.dashTimer = Math.max(player.dashTimer, 0.095);
        player.invulnTimer = Math.max(player.invulnTimer, player.dashTimer + 0.09);
        player.angle = Math.atan2(player.dashDirY, player.dashDirX);
        blastArea(player.x, player.y, 68 + getLv("ricochet_dash") * 18, palette.blade, "REBOUND!");
      }

      if (player.dashTimer <= 0) {
        player.dashActive = false;
        player.vx *= 0.24;
        player.vy *= 0.24;

        // Phantom Snap detonation at dash origin
        if (getLv("phantom_snap") > 0) {
          spawnAftershockMine(player.dashOriginX, player.dashOriginY, 0.14, true);
        }

        if (player.dashHitCount === 0) {
          player.dashCooldownMax = getActionCooldownMax();
          player.dashCooldown = player.dashCooldownMax;
        } else {
          player.dashCooldown = 0;
          player.readyFlash = 0.22;
        }
      }
    } else {
      const maxSpeed = getMoveMaxSpeed();
      if (inputMode === "touch") {
        if (joystick.active && joystick.mag > 0) {
          const curve = Math.pow(joystick.mag, 0.85);
          const tx = joystick.nx * maxSpeed * curve;
          const ty = joystick.ny * maxSpeed * curve;
          player.vx += (tx - player.vx) * Math.min(1, dt * 20);
          player.vy += (ty - player.vy) * Math.min(1, dt * 20);
          player.angle = Math.atan2(joystick.ny, joystick.nx);
        } else {
          player.vx *= Math.pow(0.0005, dt);
          player.vy *= Math.pow(0.0005, dt);
        }
        player.x += player.vx * dt;
        player.y += player.vy * dt;
      } else if (inputMode === "keyboard") {
        let kx = 0;
        let ky = 0;
        if (keys.has("KeyW") || keys.has("ArrowUp")) ky -= 1;
        if (keys.has("KeyS") || keys.has("ArrowDown")) ky += 1;
        if (keys.has("KeyA") || keys.has("ArrowLeft")) kx -= 1;
        if (keys.has("KeyD") || keys.has("ArrowRight")) kx += 1;
        if (kx !== 0 || ky !== 0) {
          const len = Math.hypot(kx, ky);
          const tx = (kx / len) * maxSpeed;
          const ty = (ky / len) * maxSpeed;
          player.vx += (tx - player.vx) * Math.min(1, dt * 18);
          player.vy += (ty - player.vy) * Math.min(1, dt * 18);
          player.angle = Math.atan2(player.vy, player.vx);
        } else {
          player.vx *= Math.pow(0.001, dt);
          player.vy *= Math.pow(0.001, dt);
        }
        player.x += player.vx * dt;
        player.y += player.vy * dt;
      } else if (pointer.active) {
        const dx = pointer.x - player.x;
        const dy = pointer.y - player.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 2) {
          const isSurging = coreStyle === "tether" && tetherActiveTimer > 0;
          const followFactor = Math.min(1, dt * (isSurging ? 24 : 15));
          const step = Math.min(dist * followFactor, maxSpeed * 1.45 * dt);
          const nx = dx / dist;
          const ny = dy / dist;
          player.vx = (nx * step) / Math.max(dt, 0.001);
          player.vy = (ny * step) / Math.max(dt, 0.001);
          player.x += nx * step;
          player.y += ny * step;
          if (dist > 8) {
            player.angle = Math.atan2(dy, dx);
          }
        } else {
          player.vx *= 0.8;
          player.vy *= 0.8;
        }
      }

      const pad = 20;
      player.x = clamp(player.x, pad, width - pad);
      player.y = clamp(player.y, pad, height - pad);

      if (coreStyle === "tether" && tetherActiveTimer > 0) {
        tetherAfterimageTick -= dt;
        if (tetherAfterimageTick <= 0 && Math.hypot(player.vx, player.vy) > 120) {
          tetherAfterimageTick = 0.045;
          player.afterimages.push({
            x: player.x,
            y: player.y,
            angle: player.angle,
            life: 0.18,
            maxLife: 0.18
          });
        }
      }
    }

    player.spin += dt * (player.dashActive ? 14 : 2.6);
    player.trail.push({ x: player.x, y: player.y });
    const maxTrail = player.dashActive ? 18 : 14;
    while (player.trail.length > maxTrail) player.trail.shift();

    for (let i = player.afterimages.length - 1; i >= 0; i--) {
      player.afterimages[i].life -= dt;
      if (player.afterimages[i].life <= 0) player.afterimages.splice(i, 1);
    }

    // Spawners (Stages 1-7 introduce 1 new ROYGBIV enemy per stage!)
    if (!isBossStage) {
      if (!enemies.some((e) => e.kind !== "mini") && getRemainingSpawnSlots() > 0) {
        spawnTimer = Math.min(spawnTimer, 0.22);
      }
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnWave();
        spawnTimer =
          stage === 1
            ? 1.55
            : Math.max(0.55, 1.7 - (stage - 1) * 0.12);
      }
    }

    // Prism Pylon spawner
    if (getLv("prism_pylon") > 0) {
      pylonSpawnTimer -= dt;
      if (pylonSpawnTimer <= 0) {
        spawnPylon();
        pylonSpawnTimer = Math.max(3.6, 6.2 - getLv("prism_pylon") * 0.8);
      }
    }

    updateBoss(dt);
    updateBossBullets(dt);
    updateEnemies(dt);
    if (gameState !== STATE.PLAYING) return;
    updateBolts(dt);
    if (gameState !== STATE.PLAYING) return;
    updateDrones(dt);
    if (gameState !== STATE.PLAYING) return;
    updateDecoys(dt);
    if (gameState !== STATE.PLAYING) return;
    updatePylons(dt);
    updateMines(dt);
    if (gameState !== STATE.PLAYING) return;
    updateSplitterBombs(dt);
    if (gameState !== STATE.PLAYING) return;
    updateEnemyMines(dt);
    if (gameState !== STATE.PLAYING) return;
    updateTethers(dt);
    if (gameState !== STATE.PLAYING) return;
    updateFlares(dt);
    if (gameState !== STATE.PLAYING) return;
    updatePendingNovas(dt);
    if (gameState !== STATE.PLAYING) return;
    updateSolar(dt);
    if (gameState !== STATE.PLAYING) return;
    updateFlux(dt);
    if (gameState !== STATE.PLAYING) return;
    updateEnemyArcs(dt);
    if (gameState !== STATE.PLAYING) return;
    updateBeams(dt);
    if (gameState !== STATE.PLAYING) return;
    updateMotes(dt);
    updateParticlesAndVfx(dt);
  }

  function addTetherSegment(x1, y1, x2, y2, surged) {
    const arcLv = getLv("tether_arc");
    const webLv = getLv("tether_web");
    const loopLv = getLv("tether_loop");
    const sliceWidth = (surged ? 11 : 8) + arcLv * 12;
    const wireDmg = 1 + arcLv;
    const wireDuration = surged
      ? (webLv === 0 ? 2.2 : webLv === 1 ? 3.4 : 4.8)
      : (webLv === 0 ? 0.32 : webLv === 1 ? 0.55 : 0.8);

    const seg = {
      x1,
      y1,
      x2,
      y2,
      width: sliceWidth,
      damage: wireDmg,
      surged: !!surged,
      armTimer: surged ? 0.15 : 0.12,
      timer: wireDuration,
      maxTimer: wireDuration,
      ribbonId: tetherRibbonId,
      seq: tetherSeq++
    };
    tethers.push(seg);
    if (tethers.length > 140) tethers.shift();

    // Closed Loop Detonation: crossing your own Laser Trail detonates everything inside the loop!
    if (loopLv > 0 && tetherLoopCd <= 0 && seg.seq >= 5) {
      for (let k = tethers.length - 2; k >= 0; k--) {
        const prev = tethers[k];
        if (prev.ribbonId !== seg.ribbonId || prev.seq > seg.seq - 4) continue;
        if (segmentsIntersect(seg.x1, seg.y1, seg.x2, seg.y2, prev.x1, prev.y1, prev.x2, prev.y2)) {
          let sumX = 0;
          let sumY = 0;
          let count = 0;
          const pts = [];
          for (let m = k; m < tethers.length; m++) {
            const s = tethers[m];
            if (s.ribbonId !== seg.ribbonId) continue;
            sumX += s.x2;
            sumY += s.y2;
            pts.push({ x: s.x2, y: s.y2 });
            count += 1;
          }
          if (count >= 4) {
            const cx = sumX / count;
            const cy = sumY / count;
            let maxD = 85;
            for (const pt of pts) {
              const d = Math.hypot(pt.x - cx, pt.y - cy);
              if (d > maxD) maxD = d;
            }
            const blastR = clamp(maxD + loopLv * 24, 95, 250);
            tetherLoopCd = 0.65;
            audio.playEmp();
            blastArea(cx, cy, blastR, palette.tether, "LOOP BLAST!", 2 + loopLv);
            break;
          }
        }
      }
    }
  }

  function commitTetherBeam(x1, y1, x2, y2, instantArm = false) {
    const arcLv = getLv("tether_arc");
    const webLv = getLv("tether_web");
    const loopLv = getLv("tether_loop");
    const sliceWidth = 12 + arcLv * 14;
    const wireDmg = 1 + arcLv;
    const wireDuration = webLv === 0 ? 2.6 : webLv === 1 ? 4.2 : 5.8;
    const maxBeams = webLv === 0 ? 3 : webLv === 1 ? 5 : 7;

    const seg = {
      x1,
      y1,
      x2,
      y2,
      width: sliceWidth,
      damage: wireDmg,
      surged: true,
      isBeam: true,
      armTimer: instantArm ? 0 : 0.14,
      timer: wireDuration,
      maxTimer: wireDuration,
      ribbonId: ++tetherRibbonId,
      seq: 0
    };

    // Crossfire Blast: intersecting your own active Laser Beams detonates at the crossing!
    if (loopLv > 0 && tetherLoopCd <= 0) {
      for (let k = tethers.length - 1; k >= 0; k--) {
        const prev = tethers[k];
        const hit = getSegmentIntersection(x1, y1, x2, y2, prev.x1, prev.y1, prev.x2, prev.y2);
        if (hit) {
          const blastR = loopLv >= 2 ? 185 : 135;
          tetherLoopCd = 0.45;
          audio.playEmp();
          blastArea(hit.x, hit.y, blastR, palette.tether, "CROSSFIRE!", 2 + loopLv);
          if (gameState !== STATE.PLAYING) return;
          break;
        }
      }
    }

    while (tethers.length >= maxBeams) tethers.shift();
    tethers.push(seg);
  }

  function updateTethers(dt) {
    if (tetherBossHitCd > 0) tetherBossHitCd = Math.max(0, tetherBossHitCd - dt);
    if (tetherLoopCd > 0) tetherLoopCd = Math.max(0, tetherLoopCd - dt);

    // Prime Surge ribbon extrusion (Tether uses straight charged Laser Zoom beams instead)
    const isSurged = tetherActiveTimer > 0;
    const emitsTrail = isSurged;

    if (emitsTrail) {
      const dist = Math.hypot(player.x - tetherLastX, player.y - tetherLastY);
      if (dist > 160) {
        // Safety snap if player was repositioned across arena
        tetherLastX = player.x;
        tetherLastY = player.y;
        tetherRibbonId += 1;
        tetherSeq = 0;
      } else if (dist >= 18) {
        addTetherSegment(tetherLastX, tetherLastY, player.x, player.y, isSurged);
        tetherLastX = player.x;
        tetherLastY = player.y;
        if (gameState !== STATE.PLAYING) return;
      }
    }

    if (tetherActiveTimer > 0) {
      tetherActiveTimer -= dt;
      if (tetherActiveTimer <= 0) {
        tetherActiveTimer = 0;
        const dist = Math.hypot(player.x - tetherLastX, player.y - tetherLastY);
        if (dist >= 6 && dist <= 160) {
          addTetherSegment(tetherLastX, tetherLastY, player.x, player.y, true);
          tetherLastX = player.x;
          tetherLastY = player.y;
          if (gameState !== STATE.PLAYING) return;
        }
        if (coreStyle === "tether" || coreStyle === "prime") {
          player.invulnTimer = Math.max(player.invulnTimer, 0.12);
        }
        if (coreStyle === "tether") {
          player.dashCooldownMax = getActionCooldownMax();
          player.dashCooldown = player.dashCooldownMax;
        }
      }
    }

    for (let i = tethers.length - 1; i >= 0; i--) {
      const t = tethers[i];

      if (t.armTimer > 0) {
        t.armTimer -= dt;
        continue;
      }

      t.timer -= dt;

      // Live armed laser segment: slices any enemy or Boss crossing the trail!
      const snap = enemies.slice();
      for (let j = 0; j < snap.length; j++) {
        if (gameState !== STATE.PLAYING) return;
        const e = snap[j];
        if (!e || e.spawnTimer > 0 || enemies.indexOf(e) === -1) continue;
        const hitR = e.radius + t.width;
        if (pointToSegmentDistSq(e.x, e.y, t.x1, t.y1, t.x2, t.y2) <= hitR * hitR) {
          hitEnemy(e, {
            fromDash: false,
            resetCooldown: false,
            throttle: true,
            damage: t.damage,
            sourceX: (t.x1 + t.x2) * 0.5,
            sourceY: (t.y1 + t.y2) * 0.5,
            label: "TRAIL"
          });
          if (gameState !== STATE.PLAYING) return;
        }
      }

      if (boss && boss.spawnTimer <= 0 && tetherBossHitCd <= 0) {
        const hitR = boss.radius + t.width;
        if (pointToSegmentDistSq(boss.x, boss.y, t.x1, t.y1, t.x2, t.y2) <= hitR * hitR) {
          tetherBossHitCd = 0.34;
          damageBoss(t.damage + 0.5, boss.x, boss.y, "TRAIL");
          if (gameState !== STATE.PLAYING) return;
        }
      }

      if (getLv("tether_reach") > 0) {
        for (let bIdx = bossBullets.length - 1; bIdx >= 0; bIdx--) {
          const bb = bossBullets[bIdx];
          if (pointToSegmentDistSq(bb.x, bb.y, t.x1, t.y1, t.x2, t.y2) <= (t.width + bb.radius) ** 2) {
            spawnSparks(bb.x, bb.y, palette.tether, 4);
            bossBullets.splice(bIdx, 1);
          }
        }
      }

      if (t.timer <= 0) {
        tethers.splice(i, 1);
      }
    }
  }

  function updateFlares(dt) {
    for (let i = flares.length - 1; i >= 0; i--) {
      const f = flares[i];
      f.timer -= dt;
      f.tickCd -= dt;
      if (f.tickCd <= 0) {
        f.tickCd = 0.24;
        const snap = enemies.slice();
        for (let j = 0; j < snap.length; j++) {
          if (gameState !== STATE.PLAYING) return;
          const e = snap[j];
          if (!e || e.spawnTimer > 0 || enemies.indexOf(e) === -1) continue;
          const d = Math.hypot(e.x - f.x, e.y - f.y);
          if (Math.abs(d - f.radius) <= e.radius + 18) {
            hitEnemy(e, {
              fromDash: false,
              damage: 1,
              sourceX: f.x,
              sourceY: f.y,
              label: "FLARE"
            });
            if (gameState !== STATE.PLAYING) return;
          }
        }
        if (boss && boss.spawnTimer <= 0) {
          const d = Math.hypot(boss.x - f.x, boss.y - f.y);
          if (Math.abs(d - f.radius) <= boss.radius + 18) {
            damageBoss(0.9, boss.x, boss.y, "FLARE");
            if (gameState !== STATE.PLAYING) return;
          }
        }
      }
      if (f.timer <= 0) flares.splice(i, 1);
    }
  }

  function updatePendingNovas(dt) {
    for (let i = pendingNovas.length - 1; i >= 0; i--) {
      const pn = pendingNovas[i];
      pn.timer -= dt;
      if (pn.timer <= 0) {
        pendingNovas.splice(i, 1);
        const depth = pn.cascadeDepth || 0;
        if (depth > 0) audio.playPickup();
        executePulseNova(pn.x, pn.y, pn.radius, true, depth);
        if (gameState !== STATE.PLAYING) return;
      }
    }
  }

  function updateSolar(dt) {
    const ricoLv = getLv("solar_ricochet");
    const blazeLv = getLv("solar_blaze");
    const haloLv = getLv("solar_halo");

    // 1. Flying Ricochet Boomerang Chakrams
    for (let i = chakrams.length - 1; i >= 0; i--) {
      const c = chakrams[i];
      c.maxLife -= dt;
      c.flightTime = (c.flightTime || 0) + dt;
      c.rot += dt * 16;
      if (c.bossHitCd > 0) c.bossHitCd = Math.max(0, c.bossHitCd - dt);
      for (const [eid, cd] of c.hitCooldowns.entries()) {
        if (cd - dt <= 0) c.hitCooldowns.delete(eid);
        else c.hitCooldowns.set(eid, cd - dt);
      }

      if (c.phase === "out") {
        c.outTimer -= dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;

        // Ricochet off arena walls — aim rebound toward nearest target!
        const pad = c.radius + 4;
        let bounced = false;
        if (c.x < pad) {
          c.x = pad;
          c.vx = Math.abs(c.vx);
          bounced = true;
        } else if (c.x > width - pad) {
          c.x = width - pad;
          c.vx = -Math.abs(c.vx);
          bounced = true;
        }
        if (c.y < pad) {
          c.y = pad;
          c.vy = Math.abs(c.vy);
          bounced = true;
        } else if (c.y > height - pad) {
          c.y = height - pad;
          c.vy = -Math.abs(c.vy);
          bounced = true;
        }

        if (bounced) {
          c.bouncesLeft -= 1;
          c.radius = Math.min(36, c.radius + (ricoLv > 0 ? 3.0 : 1.6));
          c.damage += ricoLv >= 2 ? 0.7 : ricoLv === 1 ? 0.45 : 0.3;
          c.hitCooldowns.clear();
          c.bossHitCd = 0;
          const wallTarget = findNearestTarget(c.x, c.y, 380);
          if (wallTarget) {
            const ta = Math.atan2(wallTarget.y - c.y, wallTarget.x - c.x);
            c.vx = Math.cos(ta) * c.speed;
            c.vy = Math.sin(ta) * c.speed;
          }
          audio.playGraze();
          addRing(c.x, c.y, palette.solar, c.radius + 18, 2);
          spawnSparks(c.x, c.y, palette.solar, 7);
          if (c.bouncesLeft <= 0) {
            c.phase = "return";
          }
        } else if (c.outTimer <= 0) {
          c.phase = "return";
          c.hitCooldowns.clear();
          c.bossHitCd = 0;
          addRing(c.x, c.y, palette.solar, c.radius + 16, 1.8);
        }
      } else {
        // Supercharged boomerang return toward player ship — accelerates crisply!
        c.returnTime = (c.returnTime || 0) + dt;
        const dx = player.x - c.x;
        const dy = player.y - c.y;
        const d = Math.hypot(dx, dy) || 1;
        const baseMult = c.recalled ? 1.38 : 1.24;
        const retSpeed = c.speed * (baseMult + Math.min(1.2, c.returnTime * 0.65));
        const steer = Math.min(1, dt * ((c.recalled ? 18 : 14) + c.returnTime * 11));
        c.vx += ((dx / d) * retSpeed - c.vx) * steer;
        c.vy += ((dy / d) * retSpeed - c.vy) * steer;
        c.x += c.vx * dt;
        c.y += c.vy * dt;

        if (d <= player.radius + c.radius + 20 || c.returnTime > 3.0) {
          // Catch returning Chakram: instant relaunch + bullet-clearing Catch Pulse!
          chakrams.splice(i, 1);
          if (coreStyle === "solar") {
            player.dashCooldown = 0;
            player.readyFlash = 0.26;
            player.invulnTimer = Math.max(player.invulnTimer, 0.16);
            const catchR = 64;
            for (let bi = bossBullets.length - 1; bi >= 0; bi--) {
              const bb = bossBullets[bi];
              if (distSq(player.x, player.y, bb.x, bb.y) <= (catchR + bb.radius) ** 2) {
                spawnSparks(bb.x, bb.y, palette.solar, 4);
                bossBullets.splice(bi, 1);
              }
            }
            addRing(player.x, player.y, palette.solar, catchR, 2.1);
          } else if (player.dashCooldown > 0) {
            player.dashCooldown = Math.max(0, player.dashCooldown - 0.34);
          }
          audio.playPickup();
          addRing(player.x, player.y, palette.solar, 44, 2.1);
          spawnSparks(player.x, player.y, palette.solar, 8);
          if (haloLv > 0) {
            solarHaloTimer = 2.8 + haloLv * 0.9;
          }
          continue;
        }
      }

      c.trail.push({ x: c.x, y: c.y });
      if (c.trail.length > 10) c.trail.shift();

      // Slice enemy projectiles along the Chakram's path
      for (let bi = bossBullets.length - 1; bi >= 0; bi--) {
        const bb = bossBullets[bi];
        const sliceR = c.radius + bb.radius + 3;
        if (distSq(c.x, c.y, bb.x, bb.y) <= sliceR * sliceR) {
          spawnSparks(bb.x, bb.y, palette.solar, 4);
          bossBullets.splice(bi, 1);
        }
      }

      // Solar Wake: drop scorching orange plasma embers along trajectory
      if (blazeLv > 0) {
        c.emberTick -= dt;
        if (c.emberTick <= 0) {
          c.emberTick = 0.085;
          if (solarEmbers.length >= 26) solarEmbers.shift();
          solarEmbers.push({
            x: c.x,
            y: c.y,
            radius: blazeLv >= 2 ? 30 : 22,
            life: blazeLv >= 2 ? 1.85 : 1.35,
            maxLife: blazeLv >= 2 ? 1.85 : 1.35,
            tickCd: 0.06
          });
        }
      }

      // Return sweep bonus (+25% auto-return, +35% snap-recall)
      const hitDamage =
        c.phase === "return"
          ? c.damage * (c.recalled ? 1.35 : 1.25)
          : c.damage;
      const hitLabel = c.phase === "return" ? "RETURN!" : "CHAKRAM";

      // Slice enemies + short enemy-to-enemy bounce while outbound
      const snap = enemies.slice();
      for (let j = 0; j < snap.length; j++) {
        if (gameState !== STATE.PLAYING) return;
        const e = snap[j];
        if (!e || e.spawnTimer > 0 || enemies.indexOf(e) === -1) continue;
        if (c.hitCooldowns.has(e.id)) continue;
        const hitR = c.radius + e.radius;
        if (distSq(c.x, c.y, e.x, e.y) <= hitR * hitR) {
          c.hitCooldowns.set(e.id, 0.22);
          c.hitsCount = (c.hitsCount || 0) + 1;
          const hitId = e.id;
          hitEnemy(e, {
            fromDash: false,
            damage: hitDamage,
            sourceX: c.x,
            sourceY: c.y,
            label: hitLabel
          });
          if (gameState !== STATE.PLAYING) return;

          if (c.phase === "out") {
            let nextTarget = null;
            if ((c.enemyBouncesLeft || 0) > 0) {
              let bestD2 = 260 * 260;
              for (const other of enemies) {
                if (!other || other.spawnTimer > 0 || other.id === hitId) continue;
                if (c.hitCooldowns.has(other.id)) continue;
                const d2 = distSq(c.x, c.y, other.x, other.y);
                if (d2 < bestD2) {
                  bestD2 = d2;
                  nextTarget = other;
                }
              }
              if (boss && boss.spawnTimer <= 0 && c.bossHitCd <= 0) {
                const bd2 = distSq(c.x, c.y, boss.x, boss.y);
                if (bd2 < bestD2) {
                  bestD2 = bd2;
                  nextTarget = boss;
                }
              }
            }
            if (nextTarget) {
              c.enemyBouncesLeft -= 1;
              const na = Math.atan2(nextTarget.y - c.y, nextTarget.x - c.x);
              c.vx = Math.cos(na) * c.speed;
              c.vy = Math.sin(na) * c.speed;
              c.outTimer = Math.max(c.outTimer, 0.3);
              addRing(c.x, c.y, palette.solar, c.radius + 12, 1.7);
              spawnSparks(c.x, c.y, palette.solar, 4);
            } else {
              // No nearby follow-up target — return cleanly to player
              c.phase = "return";
              c.hitCooldowns.clear();
              c.bossHitCd = 0;
              addRing(c.x, c.y, palette.solar, c.radius + 14, 1.7);
            }
          }
          break;
        }
      }

      // Slice Boss
      if (boss && boss.spawnTimer <= 0 && c.bossHitCd <= 0) {
        const hitR = c.radius + boss.radius;
        if (distSq(c.x, c.y, boss.x, boss.y) <= hitR * hitR) {
          c.bossHitCd = 0.24;
          c.hitsCount = (c.hitsCount || 0) + 1;
          damageBoss(hitDamage * 0.85, c.x, c.y, hitLabel);
          if (gameState !== STATE.PLAYING) return;
          if (c.phase === "out") {
            c.outTimer = Math.min(c.outTimer, 0.18);
          }
        }
      }

      if (c.maxLife <= 0) {
        chakrams.splice(i, 1);
      }
    }

    // 2. Solar Wake Burning Embers
    for (let i = solarEmbers.length - 1; i >= 0; i--) {
      const em = solarEmbers[i];
      em.life -= dt;
      em.tickCd -= dt;
      if (em.tickCd <= 0) {
        em.tickCd = 0.26;
        const snap = enemies.slice();
        for (let j = 0; j < snap.length; j++) {
          if (gameState !== STATE.PLAYING) return;
          const e = snap[j];
          if (!e || e.spawnTimer > 0 || enemies.indexOf(e) === -1) continue;
          const hitR = em.radius + e.radius;
          if (distSq(em.x, em.y, e.x, e.y) <= hitR * hitR) {
            hitEnemy(e, {
              fromDash: false,
              damage: 1,
              sourceX: em.x,
              sourceY: em.y,
              label: "EMBER"
            });
            if (gameState !== STATE.PLAYING) return;
          }
        }
        if (boss && boss.spawnTimer <= 0 && distSq(em.x, em.y, boss.x, boss.y) <= (em.radius + boss.radius) ** 2) {
          damageBoss(0.45, em.x, em.y, "EMBER");
          if (gameState !== STATE.PLAYING) return;
        }
      }
      if (em.life <= 0) solarEmbers.splice(i, 1);
    }

    // 3. Corona Orbit Blades (triggered on Chakram catch)
    if (solarHaloTimer > 0 && haloLv > 0) {
      solarHaloTimer = Math.max(0, solarHaloTimer - dt);
      solarHaloAngle += dt * (haloLv >= 2 ? 7.2 : 5.6);
      const bladeCount = haloLv >= 2 ? 2 : 1;
      const orbitR = haloLv >= 2 ? 64 : 54;
      for (let b = 0; b < bladeCount; b++) {
        const a = solarHaloAngle + (b / bladeCount) * Math.PI * 2;
        const bx = player.x + Math.cos(a) * orbitR;
        const by = player.y + Math.sin(a) * orbitR;
        for (let bi = bossBullets.length - 1; bi >= 0; bi--) {
          const bb = bossBullets[bi];
          if (distSq(bx, by, bb.x, bb.y) <= (16 + bb.radius) ** 2) {
            spawnSparks(bb.x, bb.y, palette.solar, 4);
            bossBullets.splice(bi, 1);
          }
        }
        const snap = enemies.slice();
        for (let j = 0; j < snap.length; j++) {
          if (gameState !== STATE.PLAYING) return;
          const e = snap[j];
          if (!e || e.spawnTimer > 0 || enemies.indexOf(e) === -1) continue;
          if (distSq(bx, by, e.x, e.y) <= (16 + e.radius) ** 2) {
            hitEnemy(e, {
              fromDash: false,
              damage: haloLv >= 2 ? 2 : 1,
              sourceX: bx,
              sourceY: by,
              label: "CORONA"
            });
            if (gameState !== STATE.PLAYING) return;
          }
        }
      }
    }
  }

  function updateFlux(dt) {
    for (let i = fluxArcs.length - 1; i >= 0; i--) {
      fluxArcs[i].life -= dt;
      if (fluxArcs[i].life <= 0) fluxArcs.splice(i, 1);
    }

    // Static Field Nodes (zapping nearby enemies + live node-to-node lightning tether at Lv2)
    for (let i = fluxNodes.length - 1; i >= 0; i--) {
      const n = fluxNodes[i];
      n.life -= dt;
      n.zapCd -= dt;
      if (n.zapCd <= 0) {
        n.zapCd = 0.48;
        let best = null;
        let bestD2 = n.radius * n.radius;
        for (const e of enemies) {
          if (e.spawnTimer > 0) continue;
          const d2 = distSq(n.x, n.y, e.x, e.y);
          if (d2 < bestD2) {
            bestD2 = d2;
            best = e;
          }
        }
        if (best) {
          addFluxArcVisual(n.x, n.y, best.x, best.y, palette.flux, 2.2, 0.18);
          best.shockedTimer = 2.4;
          hitEnemy(best, {
            fromDash: false,
            damage: 1,
            sourceX: n.x,
            sourceY: n.y,
            label: "STATIC"
          });
          if (gameState !== STATE.PLAYING) return;
        } else if (boss && boss.spawnTimer <= 0 && distSq(n.x, n.y, boss.x, boss.y) <= (n.radius + boss.radius) ** 2) {
          addFluxArcVisual(n.x, n.y, boss.x, boss.y, palette.flux, 2.2, 0.18);
          damageBoss(0.75, boss.x, boss.y, "STATIC");
          if (gameState !== STATE.PLAYING) return;
        }
      }
      if (n.life <= 0) fluxNodes.splice(i, 1);
    }

    // Static Field Lv2: twin nodes crackle a slicing lightning tether between them!
    if (fluxNodes.length >= 2) {
      const n1 = fluxNodes[0];
      const n2 = fluxNodes[1];
      const snap = enemies.slice();
      for (let j = 0; j < snap.length; j++) {
        if (gameState !== STATE.PLAYING) return;
        const e = snap[j];
        if (!e || e.spawnTimer > 0 || enemies.indexOf(e) === -1) continue;
        if (pointToSegmentDistSq(e.x, e.y, n1.x, n1.y, n2.x, n2.y) <= (14 + e.radius) ** 2) {
          e.shockedTimer = 2.4;
          hitEnemy(e, {
            fromDash: false,
            throttle: true,
            damage: 1,
            sourceX: (n1.x + n2.x) * 0.5,
            sourceY: (n1.y + n2.y) * 0.5,
            label: "ARC LINK"
          });
          if (gameState !== STATE.PLAYING) return;
        }
      }
    }
  }

  function updateEnemyArcs(dt) {
    for (let i = enemyArcs.length - 1; i >= 0; i--) {
      const arc = enemyArcs[i];
      arc.timer -= dt;

      // Track live endpoints if linked to ships (killing either ship snaps the link!)
      if (arc.fromEnemy || arc.toEnemy) {
        if (
          (arc.fromEnemy && enemies.indexOf(arc.fromEnemy) === -1) ||
          (arc.toEnemy && enemies.indexOf(arc.toEnemy) === -1)
        ) {
          enemyArcs.splice(i, 1);
          continue;
        }
        if (arc.fromEnemy) {
          arc.x1 = arc.fromEnemy.x;
          arc.y1 = arc.fromEnemy.y;
        }
        if (arc.toEnemy) {
          arc.x2 = arc.toEnemy.x;
          arc.y2 = arc.toEnemy.y;
        }
        if (distSq(arc.x1, arc.y1, arc.x2, arc.y2) > 360 * 360) {
          enemyArcs.splice(i, 1);
          continue;
        }
      }

      if (arc.state === "warn") {
        if (arc.timer <= 0) {
          arc.state = "live";
          arc.timer = arc.liveDuration || 2.1;
          audio.playZap();
        }
      } else {
        const d2 = pointToSegmentDistSq(player.x, player.y, arc.x1, arc.y1, arc.x2, arc.y2);
        const hitR = player.hurtRadius + 7;
        if (d2 <= hitR * hitR) {
          if (!player.dashActive && player.invulnTimer <= 0 && !isTetherSurging()) {
            damagePlayer((arc.x1 + arc.x2) * 0.5, (arc.y1 + arc.y2) * 0.5, 20);
            if (gameState !== STATE.PLAYING) return;
          }
        } else if (!arc.grazed && d2 <= (hitR + 28) ** 2) {
          arc.grazed = true;
          onGraze(player.x, player.y - 10, 24);
        }
        if (arc.timer <= 0) {
          enemyArcs.splice(i, 1);
        }
      }
    }
  }

  function getEnemyTarget() {
    return player;
  }

  function updateBoss(dt) {
    if (!boss) return;
    boss.rot += dt * (boss.charging ? 3.4 : 1.1);
    if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - dt);
    if (boss.dashHitCd > 0) boss.dashHitCd = Math.max(0, boss.dashHitCd - dt);
    if (boss.afterimages) {
      for (let i = boss.afterimages.length - 1; i >= 0; i--) {
        boss.afterimages[i].life -= dt;
        if (boss.afterimages[i].life <= 0) boss.afterimages.splice(i, 1);
      }
    }

    if (boss.spawnTimer > 0) {
      boss.spawnTimer = Math.max(0, boss.spawnTimer - dt);
      return;
    }

    const pad = 74;
    const enraged = boss.hp <= boss.maxHp * 0.5;

    // All 5 Spectral Champion Bosses (Sentinel, Flux, Nova, Striker, Prime) share the unified telegraph-and-strike engine
    if (true) {
      if (boss.zipTimer > 0) {
        // High-speed Striker Laser Zoom or Blade Cleave Lunge inside arena bounds
        boss.zipTimer -= dt;
        const p = clamp(1 - boss.zipTimer / Math.max(0.01, boss.zipDuration), 0, 1);
        boss.x = boss.zipStartX + (boss.zipEndX - boss.zipStartX) * p;
        boss.y = boss.zipStartY + (boss.zipEndY - boss.zipStartY) * p;
        boss.sparkTick -= dt;
        if (boss.sparkTick <= 0) {
          boss.sparkTick = 0.025;
          const zColor = boss.zipKind === "blade" ? palette.blade : palette.beamHot;
          spawnSparks(boss.x, boss.y, zColor, 3);
          boss.afterimages.push({
            x: boss.x,
            y: boss.y,
            rot: boss.aimAngle,
            color: zColor,
            life: 0.22,
            maxLife: 0.22
          });
        }
        if (boss.zipTimer <= 0) {
          boss.x = clamp(boss.zipEndX, pad, width - pad);
          boss.y = clamp(boss.zipEndY, pad + 30, height - pad);
          if (boss.zipKind === "blade") {
            addRing(boss.x, boss.y, palette.blade, 95, 2.8);
            addShake(5);
          } else {
            addRing(boss.x, boss.y, palette.beamHot, 72, 2.4);
          }
          boss.zipKind = null;
          boss.attackTimer = enraged ? 1.3 : 1.65;
        }
      } else if (boss.charging) {
        // Slow/freeze while telegraphing a faction attack
        if (boss.primeMode !== "striker" && boss.primeMode !== "striker_cross" && boss.primeMode !== "blade") {
          boss.x += boss.vx * 0.3 * dt;
          boss.y += boss.vy * 0.3 * dt;
          if (boss.x < pad && boss.vx < 0) boss.vx *= -1;
          if (boss.x > width - pad && boss.vx > 0) boss.vx *= -1;
          if (boss.y < pad + 40 && boss.vy < 0) boss.vy *= -1;
          if (boss.y > height - pad && boss.vy > 0) boss.vy *= -1;
        }

        const lockWindow = boss.primeMode === "striker" || boss.primeMode === "striker_cross" ? 0.38 : 0.18;
        if (boss.chargeTimer > lockWindow) {
          const targetA = Math.atan2(player.y - boss.y, player.x - boss.x);
          let diffA = targetA - boss.aimAngle;
          while (diffA > Math.PI) diffA -= Math.PI * 2;
          while (diffA < -Math.PI) diffA += Math.PI * 2;
          boss.aimAngle += diffA * Math.min(1, dt * 7);
        }

        if (boss.primeMode === "striker" || boss.primeMode === "striker_cross") {
          const endPt = clipRayToArena(boss.x, boss.y, Math.cos(boss.aimAngle), Math.sin(boss.aimAngle), Math.hypot(width, height), 0);
          boss.zipStartX = boss.x;
          boss.zipStartY = boss.y;
          boss.zipEndX = endPt.x;
          boss.zipEndY = endPt.y;
        }

        boss.chargeTimer -= dt;
        if (boss.chargeTimer <= 0) {
          boss.charging = false;
          const mode = boss.primeMode;
          boss.primeMode = null;

          if (mode === "nova") {
            // 1. NOVA: Expanding violet shockwave + 10-way radial violet dart burst!
            const novaR = 155;
            audio.playEmp();
            addShake(6.5);
            addRing(boss.x, boss.y, palette.splitter, novaR, 3.4);
            addRipple(boss.x, boss.y, palette.splitter, novaR + 80, 16);
            spawnShatterParticles(boss.x, boss.y, palette.splitter, 18, 280);
            const pd2 = distSq(player.x, player.y, boss.x, boss.y);
            if (pd2 <= (novaR + player.hurtRadius * 0.5) ** 2) {
              if (!player.dashActive && player.invulnTimer <= 0 && !isTetherSurging()) {
                damagePlayer(boss.x, boss.y, 28);
                if (gameState !== STATE.PLAYING) return;
              }
            } else if (pd2 <= (novaR + 36) ** 2) {
              onGraze(player.x, player.y - 10, 28);
            }
            const count = enraged ? 12 : 10;
            const sp = enraged ? 335 : 300;
            for (let i = 0; i < count; i++) {
              const a = boss.rot + (i / count) * Math.PI * 2;
              bossBullets.push({
                x: boss.x + Math.cos(a) * (boss.radius + 6),
                y: boss.y + Math.sin(a) * (boss.radius + 6),
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp,
                radius: 6,
                grazed: false,
                color: palette.splitter,
                isDart: true
              });
            }
          } else if (mode === "cannon") {
            // 2. CANNON: Aimed 5-bolt golden artillery spread fan!
            const shots = enraged ? 7 : 5;
            const step = 0.17;
            const half = (shots - 1) / 2;
            const sp = enraged ? 440 : 395;
            audio.playBolt();
            addRing(boss.x, boss.y, palette.lancer, 68, 2.2);
            for (let i = 0; i < shots; i++) {
              const a = boss.aimAngle + (i - half) * step;
              bossBullets.push({
                x: boss.x + Math.cos(a) * (boss.radius + 8),
                y: boss.y + Math.sin(a) * (boss.radius + 8),
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp,
                radius: 6.5,
                grazed: false,
                color: palette.lancer,
                isDart: true
              });
            }
          } else if (mode === "sentinel") {
            // 3. SENTINEL: Deploys 4 timed mines around itself + 2 escort ships!
            audio.playPickup();
            addRing(boss.x, boss.y, palette.sentinel, 120, 2.6);
            for (let i = 0; i < 4; i++) {
              const a = boss.rot + (i / 4) * Math.PI * 2;
              const mx = clamp(boss.x + Math.cos(a) * 105, 44, width - 44);
              const my = clamp(boss.y + Math.sin(a) * 105, 54, height - 44);
              if (enemyMines.length >= 6) enemyMines.shift();
              enemyMines.push({
                x: mx,
                y: my,
                timer: 2.3,
                maxTimer: 2.3,
                armTimer: 0.4,
                radius: 76,
                triggered: false,
                grazed: false
              });
              spawnSparks(mx, my, palette.sentinel, 4);
            }
            if (enemies.length < (boss.archetype === "sentinel" ? 3 : 4)) {
              if (boss.archetype === "sentinel") {
                spawnEnemy("seeker");
              } else {
                spawnEnemy("seeker");
                spawnEnemy("lancer");
              }
            }
          } else if (mode === "sentinel_volley") {
            // APEX SENTINEL: Aimed fan of fast green hunter darts + 2 flank mines!
            const shots = enraged ? 5 : 3;
            const step = 0.24;
            const half = (shots - 1) / 2;
            const sp = enraged ? 375 : 335;
            audio.playBolt();
            addRing(boss.x, boss.y, palette.sentinel, 76, 2.2);
            for (let i = 0; i < shots; i++) {
              const a = boss.aimAngle + (i - half) * step;
              bossBullets.push({
                x: boss.x + Math.cos(a) * (boss.radius + 8),
                y: boss.y + Math.sin(a) * (boss.radius + 8),
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp,
                radius: 6.5,
                grazed: false,
                color: palette.sentinel,
                isDart: true
              });
            }
            for (const side of [-1, 1]) {
              const a = boss.aimAngle + side * 1.15;
              const mx = clamp(boss.x + Math.cos(a) * 95, 44, width - 44);
              const my = clamp(boss.y + Math.sin(a) * 95, 54, height - 44);
              if (enemyMines.length >= 6) enemyMines.shift();
              enemyMines.push({
                x: mx,
                y: my,
                timer: 2.3,
                maxTimer: 2.3,
                armTimer: 0.4,
                radius: 72,
                triggered: false,
                grazed: false
              });
            }
          } else if (mode === "striker_cross") {
            // APEX STRIKER: Twin angled violet cross-beams framing the player!
            audio.playLaserFire();
            addShake(5.5);
            const spread = enraged ? 0.26 : 0.34;
            const angles = [boss.aimAngle - spread, boss.aimAngle + spread];
            if (enraged) angles.push(boss.aimAngle);
            for (const a of angles) {
              const endPt = clipRayToArena(boss.x, boss.y, Math.cos(a), Math.sin(a), Math.hypot(width, height), 0);
              beams.push({
                x1: boss.x + Math.cos(a) * (boss.radius * 0.6),
                y1: boss.y + Math.sin(a) * (boss.radius * 0.6),
                x2: endPt.x,
                y2: endPt.y,
                angle: a,
                state: "fire",
                timer: 0.56,
                warnDuration: 0,
                fireDuration: 0.56,
                zipDuration: 0.14,
                fadeDuration: 0.28,
                zipProgress: 0,
                sparkTick: 0,
                noShipDraw: true,
                phased: false,
                grazed: false
              });
            }
          } else if (mode === "flux_web") {
            // APEX FLUX: Aimed electric spark burst + summons Blue Coil escorts to weave live tethers!
            const shots = enraged ? 7 : 5;
            const step = 0.2;
            const half = (shots - 1) / 2;
            const sp = enraged ? 395 : 355;
            audio.playZap();
            addRing(boss.x, boss.y, palette.flux, 88, 2.4);
            for (let i = 0; i < shots; i++) {
              const a = boss.aimAngle + (i - half) * step;
              bossBullets.push({
                x: boss.x + Math.cos(a) * (boss.radius + 8),
                y: boss.y + Math.sin(a) * (boss.radius + 8),
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp,
                radius: 6.2,
                grazed: false,
                color: palette.flux,
                isDart: true
              });
            }
            if (enemies.length < 3) {
              spawnEnemy("coil");
              if (enraged && enemies.length < 3) spawnEnemy("coil");
            }
          } else if (mode === "nova_spiral") {
            // APEX NOVA: Aimed indigo dart fan + drops a delayed Indigo Splitter bomb ahead of the player!
            const shots = enraged ? 9 : 7;
            const step = 0.16;
            const half = (shots - 1) / 2;
            const sp = enraged ? 385 : 345;
            audio.playEmp();
            addRing(boss.x, boss.y, palette.splitter, 95, 2.5);
            for (let i = 0; i < shots; i++) {
              const a = boss.aimAngle + (i - half) * step;
              bossBullets.push({
                x: boss.x + Math.cos(a) * (boss.radius + 8),
                y: boss.y + Math.sin(a) * (boss.radius + 8),
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp,
                radius: 6.2,
                grazed: false,
                color: palette.splitter,
                isDart: true
              });
            }
            const bx = clamp(player.x + (Math.random() - 0.5) * 90, 64, width - 64);
            const by = clamp(player.y + (Math.random() - 0.5) * 90, 64, height - 64);
            splitterBombs.push({
              x: bx,
              y: by,
              timer: 1.05,
              maxTimer: 1.05,
              radius: 96,
              grazed: false
            });
          } else if (mode === "striker") {
            // 4. STRIKER: Fires blazing red Laser Beam(s) straight from nose (stays in place!)
            audio.playLaserFire();
            addShake(5.5);
            const angles = enraged ? [boss.aimAngle - 0.14, boss.aimAngle + 0.14] : [boss.aimAngle];
            for (const a of angles) {
              const endPt = clipRayToArena(boss.x, boss.y, Math.cos(a), Math.sin(a), Math.hypot(width, height), 0);
              beams.push({
                x1: boss.x + Math.cos(a) * (boss.radius * 0.6),
                y1: boss.y + Math.sin(a) * (boss.radius * 0.6),
                x2: endPt.x,
                y2: endPt.y,
                angle: a,
                state: "fire",
                timer: 0.56,
                warnDuration: 0,
                fireDuration: 0.56,
                zipDuration: 0.14,
                fadeDuration: 0.28,
                zipProgress: 0,
                sparkTick: 0,
                noShipDraw: true,
                phased: false,
                grazed: false
              });
            }
          } else if (mode === "blade") {
            // 5. BLADE: Sweeps a colossal short-range cyan plasma cleave arc!
            const cleaveR = 178;
            const halfArc = 1.22;
            audio.playDash();
            addShake(5);
            slashArcs.push({
              x: boss.x,
              y: boss.y,
              angle: boss.aimAngle,
              radius: cleaveR,
              halfArc,
              color: palette.blade,
              life: 0.26,
              maxLife: 0.26
            });
            addRing(boss.x + Math.cos(boss.aimAngle) * 40, boss.y + Math.sin(boss.aimAngle) * 40, palette.blade, 96, 2.8);
            const px = player.x - boss.x;
            const py = player.y - boss.y;
            const pDist = Math.hypot(px, py);
            let diffP = Math.atan2(py, px) - boss.aimAngle;
            while (diffP > Math.PI) diffP -= Math.PI * 2;
            while (diffP < -Math.PI) diffP += Math.PI * 2;
            if (pDist <= cleaveR + player.hurtRadius * 0.6 && (pDist < boss.radius + 20 || Math.abs(diffP) <= halfArc)) {
              if (!player.dashActive && player.invulnTimer <= 0 && !isTetherSurging()) {
                damagePlayer(boss.x, boss.y, 26);
                if (gameState !== STATE.PLAYING) return;
              }
            } else if (pDist <= cleaveR + 36 && Math.abs(diffP) <= halfArc + 0.18) {
              onGraze(player.x, player.y - 10, 28);
            }
            if (enraged) {
              // Below 50% HP: also sends a sweeping cyan energy crescent forward!
              bossBullets.push({
                x: boss.x + Math.cos(boss.aimAngle) * (boss.radius + 10),
                y: boss.y + Math.sin(boss.aimAngle) * (boss.radius + 10),
                vx: Math.cos(boss.aimAngle) * 430,
                vy: Math.sin(boss.aimAngle) * 430,
                radius: 12,
                grazed: false,
                color: palette.blade,
                isCrescent: true
              });
            }
          } else if (mode === "solar") {
            // 6. SOLAR: Hurls wall-bouncing orange Chakrams in an aimed fan!
            const discs = enraged ? 5 : 3;
            const step = 0.28;
            const half = (discs - 1) / 2;
            const sp = enraged ? 355 : 320;
            audio.playChakram();
            addRing(boss.x, boss.y, palette.solar, 82, 2.5);
            for (let i = 0; i < discs; i++) {
              const a = boss.aimAngle + (i - half) * step;
              bossBullets.push({
                x: boss.x + Math.cos(a) * (boss.radius + 10),
                y: boss.y + Math.sin(a) * (boss.radius + 10),
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp,
                radius: 11,
                bounces: 1,
                rot: a,
                grazed: false,
                color: palette.solar,
                isChakram: true
              });
            }
          } else if (mode === "flux") {
            // 7. FLUX: Projects twin crackling indigo lightning barriers & aimed spark volley!
            audio.playZap();
            addRing(boss.x, boss.y, palette.flux, 92, 2.5);
            const rays = enraged ? 3 : 2;
            const spread = 0.42;
            const half = (rays - 1) / 2;
            for (let i = 0; i < rays; i++) {
              const a = boss.aimAngle + (i - half) * spread;
              const endPt = clipRayToArena(boss.x, boss.y, Math.cos(a), Math.sin(a), 360, 20);
              enemyArcs.push({
                x1: boss.x + Math.cos(a) * (boss.radius * 0.8),
                y1: boss.y + Math.sin(a) * (boss.radius * 0.8),
                x2: endPt.x,
                y2: endPt.y,
                state: "warn",
                timer: 0.46,
                liveDuration: 1.5,
                grazed: false,
                seed: Math.random() * 50
              });
            }
          }
          if (boss.zipTimer <= 0) {
            const baseCd =
              boss.archetype === "sentinel"
                ? 2.15
                : boss.archetype === "flux"
                  ? 1.95
                  : boss.archetype === "nova"
                    ? 1.85
                    : boss.archetype === "striker"
                      ? 1.75
                      : 1.65;
            boss.attackTimer = enraged ? baseCd * 0.78 : baseCd;
          }
        }
      } else {
        // Drift smoothly between faction attacks
        boss.x += boss.vx * dt;
        boss.y += boss.vy * dt;
        if (boss.x < pad && boss.vx < 0) boss.vx *= -1;
        if (boss.x > width - pad && boss.vx > 0) boss.vx *= -1;
        if (boss.y < pad + 40 && boss.vy < 0) boss.vy *= -1;
        if (boss.y > height - pad && boss.vy > 0) boss.vy *= -1;

        // Directional bosses smoothly track player angle while drifting
        if (boss.archetype === "flux" || boss.archetype === "striker") {
          const toP = Math.atan2(player.y - boss.y, player.x - boss.x);
          let dA = toP - boss.aimAngle;
          while (dA > Math.PI) dA -= Math.PI * 2;
          while (dA < -Math.PI) dA += Math.PI * 2;
          boss.aimAngle += dA * Math.min(1, dt * 4.5);
        }

        boss.attackTimer -= dt;
        if (boss.attackTimer <= 0) {
          const modePool =
            boss.archetype === "sentinel"
              ? ["sentinel", "sentinel_volley"]
              : boss.archetype === "flux"
                ? ["flux", "flux_web"]
                : boss.archetype === "nova"
                  ? ["nova", "nova_spiral"]
                  : boss.archetype === "striker"
                    ? ["striker", "striker_cross"]
                    : ["nova", "cannon", "sentinel", "striker", "blade", "solar", "flux"];
          const mode = modePool[boss.attackIndex % modePool.length];
          boss.attackIndex += 1;
          boss.charging = true;
          boss.primeMode = mode;
          boss.aimAngle = Math.atan2(player.y - boss.y, player.x - boss.x);
          boss.chargeMax =
            mode === "striker" || mode === "striker_cross"
              ? (enraged ? 1.0 : 1.18)
              : mode === "nova"
                ? 0.92
                : 0.7;
          boss.chargeTimer = boss.chargeMax;
          if (mode === "striker" || mode === "striker_cross") {
            audio.playBeamWarn();
          } else {
            const cueColor =
              mode === "nova" || mode === "nova_spiral"
                ? palette.splitter
                : mode === "cannon"
                  ? palette.lancer
                  : mode === "sentinel" || mode === "sentinel_volley"
                    ? palette.sentinel
                    : mode === "solar"
                      ? palette.solar
                      : mode === "flux" || mode === "flux_web"
                        ? palette.flux
                        : palette.blade;
            addRing(boss.x, boss.y, cueColor, 95, 2.2);
          }
        }
      }
    }

    // Player Dash collision with Boss (Construct Phase Shift is purely defensive — zero contact dmg!)
    if (player.dashActive && coreStyle !== "construct" && boss.dashHitCd <= 0) {
      const hitR = boss.radius + getShatterHitRadius();
      const d2 = pointToSegmentDistSq(boss.x, boss.y, player.prevX, player.prevY, player.x, player.y);
      if (d2 <= hitR * hitR) {
        boss.dashHitCd = 0.26;
        player.dashHitCount += 1;
        player.dashCooldown = 0;
        player.invulnTimer = Math.max(player.invulnTimer, 0.25);
        const dmg = coreStyle === "blade" || coreStyle === "prime" ? 3 : 2;
        damageBoss(dmg, boss.x, boss.y, coreStyle === "blade" || coreStyle === "prime" ? "CLEAVE" : "DASH");
        if (gameState === STATE.PLAYING && getLv("cleave_nova") > 0) {
          const novaLv = getLv("cleave_nova");
          bladeSurgeTimer = 1.8;
          blastArea(player.x, player.y, 145 + (novaLv - 1) * 55, palette.blade, "CLEAVE NOVA!", 2);
        }
      }
    } else if (!player.dashActive) {
      const hitR = player.hurtRadius + boss.radius * 0.85;
      if (distSq(player.x, player.y, boss.x, boss.y) <= hitR * hitR) {
        damagePlayer(boss.x, boss.y, 24);
      }
    }
  }

  function updateBossBullets(dt) {
    const grazeBonus = coreStyle === "construct" ? 1.25 : 1;
    for (let i = bossBullets.length - 1; i >= 0; i--) {
      const b = bossBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.isChakram) {
        b.rot = (b.rot || 0) + dt * 13;
        if (b.bounces > 0) {
          const pad = b.radius + 4;
          let hitWall = false;
          if (b.x < pad && b.vx < 0) {
            b.x = pad;
            b.vx = Math.abs(b.vx);
            hitWall = true;
          } else if (b.x > width - pad && b.vx > 0) {
            b.x = width - pad;
            b.vx = -Math.abs(b.vx);
            hitWall = true;
          }
          if (b.y < pad && b.vy < 0) {
            b.y = pad;
            b.vy = Math.abs(b.vy);
            hitWall = true;
          } else if (b.y > height - pad && b.vy > 0) {
            b.y = height - pad;
            b.vy = -Math.abs(b.vy);
            hitWall = true;
          }
          if (hitWall) {
            b.bounces -= 1;
            spawnSparks(b.x, b.y, b.color || palette.solar, 5);
            addRing(b.x, b.y, b.color || palette.solar, b.radius + 12, 1.5);
          }
        }
      }
      if (b.x < -30 || b.x > width + 30 || b.y < -30 || b.y > height + 30) {
        bossBullets.splice(i, 1);
        continue;
      }

      const d2 = distSq(player.x, player.y, b.x, b.y);
      if (player.dashActive || isTetherSurging()) {
        // Phase Blade & Prime can slice projectiles out of the air; Tether Surge phases cleanly through!
        if (player.dashActive && (coreStyle === "blade" || coreStyle === "prime") && d2 < (getShatterHitRadius() + b.radius) ** 2) {
          spawnSparks(b.x, b.y, palette.blade, 5);
          bossBullets.splice(i, 1);
        }
        continue;
      }

      if (d2 <= (player.hurtRadius + b.radius * 0.8) ** 2) {
        bossBullets.splice(i, 1);
        damagePlayer(b.x, b.y, b.isChakram || b.isCrescent ? 20 : 14);
        if (gameState !== STATE.PLAYING) return;
      } else if (!b.grazed && d2 <= (32 * grazeBonus) ** 2) {
        b.grazed = true;
        onGraze(b.x, b.y, 20);
      }
    }
    checkStageClear();
  }

  function onGraze(gx, gy, basePts = 20) {
    grazeCount += 1;
    const gPts = basePts * combo;
    addScore(gPts);
    refreshComboTimer(1.25);
    if (player.dashCooldown > 0) {
      player.dashCooldown = Math.max(0, player.dashCooldown - 0.16);
    }
    spawnSparks(gx, gy, palette.graze, 5);
    addFloater(gx, gy - 8, `GRAZE +${formatNumber(gPts)}`, palette.graze, 0.84);
    audio.playGraze();

    // Construct Core: Defensive grazing overclocks all Orbit Drones!
    if (coreStyle === "construct") {
      droneOverclockTimer = 2.8;
      addFloater(player.x, player.y - 24, "DRONES OVERCLOCKED!", palette.construct, 0.9);
    }
  }

  function updateEnemies(dt) {
    const shatterHitR = getShatterHitRadius();
    const grazeMult = coreStyle === "construct" ? 1.3 : 1;

    const snapshot = enemies.slice();
    for (let s = 0; s < snapshot.length; s++) {
      if (gameState !== STATE.PLAYING) return;
      const e = snapshot[s];
      const idx = enemies.indexOf(e);
      if (idx === -1) continue;

      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.hitCd > 0) e.hitCd = Math.max(0, e.hitCd - dt);
      if (e.shockedTimer > 0) e.shockedTimer = Math.max(0, e.shockedTimer - dt);

      if (e.spawnTimer > 0) {
        e.spawnTimer = Math.max(0, e.spawnTimer - dt);
        continue;
      }

      if (e.grazeCd > 0) e.grazeCd -= dt;
      const target = getEnemyTarget(e);

      if (e.stunTimer > 0) {
        e.stunTimer = Math.max(0, e.stunTimer - dt);
        e.x += e.vx * dt * 0.25;
        e.y += e.vy * dt * 0.25;
        e.vx *= Math.pow(0.25, dt);
        e.vy *= Math.pow(0.25, dt);
      } else if (e.kind === "seeker") {
        // Blue Seeker (Blade mirror): chases into melee range, winds up briefly, and swings a short-range cyan slash!
        if (e.slashCd > 0) e.slashCd = Math.max(0, e.slashCd - dt);
        const dxS = target.x - e.x;
        const dyS = target.y - e.y;
        const distS = Math.hypot(dxS, dyS) || 1;
        const targetAngle = Math.atan2(dyS, dxS);

        if (e.slashWindup > 0) {
          e.vx *= Math.pow(0.05, dt);
          e.vy *= Math.pow(0.05, dt);
          e.x = clamp(e.x + e.vx * dt, 24, width - 24);
          e.y = clamp(e.y + e.vy * dt, 24, height - 24);
          e.slashWindup -= dt;
          if (e.slashWindup <= 0) {
            e.slashWindup = 0;
            e.slashCd = 1.45;
            const sRange = e.slashRange || 96;
            const sArc = 1.05;
            slashArcs.push({
              x: e.x,
              y: e.y,
              angle: e.slashAngle,
              radius: sRange,
              halfArc: sArc,
              color: palette.seeker,
              life: 0.2,
              maxLife: 0.2
            });
            spawnSparks(e.x + Math.cos(e.slashAngle) * 34, e.y + Math.sin(e.slashAngle) * 34, palette.seeker, 5);
            const px = player.x - e.x;
            const py = player.y - e.y;
            const pDist = Math.hypot(px, py);
            let diffP = Math.atan2(py, px) - e.slashAngle;
            while (diffP > Math.PI) diffP -= Math.PI * 2;
            while (diffP < -Math.PI) diffP += Math.PI * 2;
            if (pDist <= sRange + player.hurtRadius * 0.5 && (pDist < 28 || Math.abs(diffP) <= sArc)) {
              if (!player.dashActive && player.invulnTimer <= 0 && !isTetherSurging()) {
                damagePlayer(e.x, e.y, 20);
                if (gameState !== STATE.PLAYING) return;
              }
            } else if (pDist <= sRange + 32 && Math.abs(diffP) <= sArc + 0.2) {
              onGraze(player.x, player.y - 10, 22);
            }
          }
        } else {
          let diffA = targetAngle - e.angle;
          while (diffA > Math.PI) diffA -= Math.PI * 2;
          while (diffA < -Math.PI) diffA += Math.PI * 2;
          e.angle += clamp(diffA, -e.turnRate * dt, e.turnRate * dt);
          e.vx = Math.cos(e.angle) * e.speed;
          e.vy = Math.sin(e.angle) * e.speed;
          e.x += e.vx * dt;
          e.y += e.vy * dt;

          if (distS <= 104 && e.slashCd <= 0) {
            e.slashWindup = e.slashWindupMax || 0.42;
            e.slashAngle = targetAngle;
            e.angle = targetAngle;
          }
        }
      } else if (e.kind === "lancer") {
        if (e.phase === "cruise") {
          // Fly around independently along a gentle wandering trajectory (never chasing or evading!)
          e.cruiseAngle += (e.wanderTurn || 0.5) * dt;
          const desiredVx = Math.cos(e.cruiseAngle) * e.moveSpeed;
          const desiredVy = Math.sin(e.cruiseAngle) * e.moveSpeed;
          e.vx += (desiredVx - e.vx) * Math.min(1, dt * 5);
          e.vy += (desiredVy - e.vy) * Math.min(1, dt * 5);
          e.x += e.vx * dt;
          e.y += e.vy * dt;

          const pad = 34;
          if (e.x < pad && e.vx < 0) {
            e.x = pad;
            e.vx = Math.abs(e.vx);
            e.cruiseAngle = Math.atan2(e.vy, e.vx);
          } else if (e.x > width - pad && e.vx > 0) {
            e.x = width - pad;
            e.vx = -Math.abs(e.vx);
            e.cruiseAngle = Math.atan2(e.vy, e.vx);
          }
          if (e.y < pad && e.vy < 0) {
            e.y = pad;
            e.vy = Math.abs(e.vy);
            e.cruiseAngle = Math.atan2(e.vy, e.vx);
          } else if (e.y > height - pad && e.vy > 0) {
            e.y = height - pad;
            e.vy = -Math.abs(e.vy);
            e.cruiseAngle = Math.atan2(e.vy, e.vx);
          }

          const moveAng = Math.atan2(e.vy, e.vx);
          let diffM = moveAng - e.angle;
          while (diffM > Math.PI) diffM -= Math.PI * 2;
          while (diffM < -Math.PI) diffM += Math.PI * 2;
          e.angle += diffM * Math.min(1, dt * 8);

          e.phaseTimer -= dt;
          if (e.phaseTimer <= 0) {
            e.phase = "aim";
            e.phaseTimer = e.aimDuration;
          }
        } else {
          // Pause in place to aim at the player and fire a glowing amber dart!
          e.vx *= Math.pow(0.015, dt);
          e.vy *= Math.pow(0.015, dt);
          e.x = clamp(e.x + e.vx * dt, 30, width - 30);
          e.y = clamp(e.y + e.vy * dt, 30, height - 30);

          if (e.phaseTimer > 0.16) {
            const targetAngle = Math.atan2(target.y - e.y, target.x - e.x);
            let diffA = targetAngle - e.angle;
            while (diffA > Math.PI) diffA -= Math.PI * 2;
            while (diffA < -Math.PI) diffA += Math.PI * 2;
            e.angle += diffA * Math.min(1, dt * 9);
          }

          e.phaseTimer -= dt;
          if (e.phaseTimer <= 0) {
            const fx = Math.cos(e.angle);
            const fy = Math.sin(e.angle);
            bossBullets.push({
              x: e.x + fx * (e.radius + 6),
              y: e.y + fy * (e.radius + 6),
              vx: fx * e.shotSpeed,
              vy: fy * e.shotSpeed,
              radius: 6,
              grazed: false,
              color: palette.lancer,
              isDart: true
            });
            addRing(e.x + fx * e.radius, e.y + fy * e.radius, palette.lancer, 24, 1.5);
            spawnSparks(e.x + fx * e.radius, e.y + fy * e.radius, palette.lancer, 5);
            e.cruiseAngle = Math.random() * Math.PI * 2;
            e.wanderTurn = (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.45);
            e.phase = "cruise";
            e.phaseTimer = e.cruiseDuration + Math.random() * 0.55;
          }
        }
      } else if (e.kind === "splitter") {
        const charging = e.pulseCharge > 0;
        const speedMult = charging ? 0.55 : 1;
        e.angle += (charging ? e.rotSpeed * 2.4 : e.rotSpeed) * dt;
        e.x += e.vx * speedMult * dt;
        e.y += e.vy * speedMult * dt;
        if (e.x < e.radius && e.vx < 0) e.vx *= -1;
        if (e.x > width - e.radius && e.vx > 0) e.vx *= -1;
        if (e.y < e.radius && e.vy < 0) e.vy *= -1;
        if (e.y > height - e.radius && e.vy > 0) e.vy *= -1;

        if (e.pulseCharge > 0) {
          e.pulseCharge -= dt;
          if (e.pulseCharge <= 0) {
            e.pulseCharge = 0;
            e.pulseCd = (e.pulseResetBase || 3.2) + Math.random() * 0.9;
            const r = e.pulseRadius || 88;
            audio.playEmp();
            addShake(4.2);
            addRing(e.x, e.y, palette.splitter, r, 2.8);
            addRipple(e.x, e.y, palette.splitter, r + 55, 12);
            spawnShatterParticles(e.x, e.y, palette.splitter, 12, 230);

            const pd2 = distSq(player.x, player.y, e.x, e.y);
            const pHitR = r + player.hurtRadius * 0.5;
            if (pd2 <= pHitR * pHitR) {
              if (!player.dashActive && player.invulnTimer <= 0) {
                damagePlayer(e.x, e.y, 26);
                if (gameState !== STATE.PLAYING) return;
              }
            } else if (pd2 <= (r + 34) ** 2) {
              onGraze(player.x, player.y - 10, 22);
            }

            // Friendly-fire shockwave: also damages other nearby enemies & Boss!
            const blastSnap = enemies.slice();
            for (let k = 0; k < blastSnap.length; k++) {
              if (gameState !== STATE.PLAYING) return;
              const other = blastSnap[k];
              if (!other || other === e || other.spawnTimer > 0) continue;
              if (enemies.indexOf(other) === -1) continue;
              if (distSq(e.x, e.y, other.x, other.y) <= (r + other.radius) ** 2) {
                hitEnemy(other, {
                  fromDash: false,
                  damage: 1,
                  sourceX: e.x,
                  sourceY: e.y,
                  label: "BLAST!"
                });
              }
            }
            if (gameState !== STATE.PLAYING) return;
            if (boss && boss.spawnTimer <= 0 && distSq(e.x, e.y, boss.x, boss.y) <= (r + boss.radius) ** 2) {
              damageBoss(1, e.x, e.y, "BLAST!");
              if (gameState !== STATE.PLAYING) return;
            }
          }
        } else {
          e.pulseCd -= dt;
          if (e.pulseCd <= 0) {
            e.pulseCharge = e.pulseChargeMax || 0.95;
          }
        }
      } else if (e.kind === "sentinel") {
        e.angle += 1.4 * dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.x < 30 && e.vx < 0) e.vx *= -1;
        if (e.x > width - 30 && e.vx > 0) e.vx *= -1;
        if (e.y < 30 && e.vy < 0) e.vy *= -1;
        if (e.y > height - 30 && e.vy > 0) e.vy *= -1;

        // Lay timed hostile mines as it patrols
        e.mineCd = (e.mineCd !== undefined ? e.mineCd : 1.5) - dt;
        if (e.mineCd <= 0) {
          e.mineCd = 2.05 + Math.random() * 0.45;
          if (enemyMines.length >= 4) enemyMines.shift();
          enemyMines.push({
            x: e.x,
            y: e.y,
            timer: 2.2,
            maxTimer: 2.2,
            armTimer: 0.35,
            radius: 74,
            triggered: false,
            grazed: false
          });
          addRing(e.x, e.y, palette.sentinel, 30, 1.6);
          spawnSparks(e.x, e.y, palette.sentinel, 4);
        }
      } else if (e.kind === "striker") {
        // Coral-Red Striker: stays within frame, pauses to charge a laser line, zooms across leaving an armed laser beam, and repeats!
        const pad = 36;
        if (e.phase === "wait") {
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          if (e.x < pad && e.vx < 0) { e.x = pad; e.vx = Math.abs(e.vx); }
          else if (e.x > width - pad && e.vx > 0) { e.x = width - pad; e.vx = -Math.abs(e.vx); }
          if (e.y < pad && e.vy < 0) { e.y = pad; e.vy = Math.abs(e.vy); }
          else if (e.y > height - pad && e.vy > 0) { e.y = height - pad; e.vy = -Math.abs(e.vy); }

          const targetAngle = Math.atan2(target.y - e.y, target.x - e.x);
          let diffA = targetAngle - e.angle;
          while (diffA > Math.PI) diffA -= Math.PI * 2;
          while (diffA < -Math.PI) diffA += Math.PI * 2;
          e.angle += diffA * Math.min(1, dt * 6);

          e.phaseTimer -= dt;
          if (e.phaseTimer <= 0) {
            e.phase = "charge";
            e.phaseTimer = e.chargeDuration;
            e.vx = 0;
            e.vy = 0;
            audio.playBeamWarn();
          }
        } else if (e.phase === "charge") {
          e.vx *= Math.pow(0.01, dt);
          e.vy *= Math.pow(0.01, dt);
          // Track player during early charge, lock aim in final 0.42s for fair dodging!
          if (e.phaseTimer > 0.42) {
            const targetAngle = Math.atan2(target.y - e.y, target.x - e.x);
            let diffA = targetAngle - e.angle;
            while (diffA > Math.PI) diffA -= Math.PI * 2;
            while (diffA < -Math.PI) diffA += Math.PI * 2;
            e.angle += diffA * Math.min(1, dt * 7);
          }
          const dx = Math.cos(e.angle);
          const dy = Math.sin(e.angle);
          const endPt = clipRayToArena(e.x, e.y, dx, dy, Math.hypot(width, height), 0);
          e.zipStartX = e.x;
          e.zipStartY = e.y;
          e.zipEndX = endPt.x;
          e.zipEndY = endPt.y;

          e.phaseTimer -= dt;
          if (e.phaseTimer <= 0) {
            // Fire blazing red Laser Beam straight from Striker's nose (stays in place within frame!)
            audio.playLaserFire();
            addShake(4);
            addRing(e.x + dx * e.radius, e.y + dy * e.radius, palette.beamHot, 36, 2);
            spawnSparks(e.x + dx * e.radius, e.y + dy * e.radius, palette.beamHot, 8);
            beams.push({
              x1: e.x + dx * 12,
              y1: e.y + dy * 12,
              x2: e.zipEndX,
              y2: e.zipEndY,
              angle: e.angle,
              state: "fire",
              timer: 0.56,
              warnDuration: 0,
              fireDuration: 0.56,
              zipDuration: 0.14,
              fadeDuration: 0.28,
              zipProgress: 0,
              sparkTick: 0,
              noShipDraw: true,
              phased: false,
              grazed: false
            });
            const driftA = Math.random() * Math.PI * 2;
            e.vx = Math.cos(driftA) * 72;
            e.vy = Math.sin(driftA) * 72;
            e.phase = "wait";
            e.phaseTimer = e.waitDuration + Math.random() * 0.55;
          }
        }
      } else if (e.kind === "spinner") {
        // Orange Solar Spinner: glides in arcs, winds up, and throws a wall-bouncing orange chakram!
        const pad = 34;
        e.spin = (e.spin || 0) + dt * (e.phase === "windup" ? 14 : 5.5);
        if (e.phase === "cruise") {
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          if (e.x < pad && e.vx < 0) { e.x = pad; e.vx = Math.abs(e.vx); }
          else if (e.x > width - pad && e.vx > 0) { e.x = width - pad; e.vx = -Math.abs(e.vx); }
          if (e.y < pad && e.vy < 0) { e.y = pad; e.vy = Math.abs(e.vy); }
          else if (e.y > height - pad && e.vy > 0) { e.y = height - pad; e.vy = -Math.abs(e.vy); }
          e.phaseTimer -= dt;
          if (e.phaseTimer <= 0) {
            e.phase = "windup";
            e.phaseTimer = e.windupDuration;
            e.aimAngle = Math.atan2(target.y - e.y, target.x - e.x);
          }
        } else {
          e.vx *= Math.pow(0.02, dt);
          e.vy *= Math.pow(0.02, dt);
          if (e.phaseTimer > 0.22) {
            e.aimAngle = Math.atan2(target.y - e.y, target.x - e.x);
          }
          e.phaseTimer -= dt;
          if (e.phaseTimer <= 0) {
            audio.playChakram();
            const sp = 325;
            bossBullets.push({
              x: e.x + Math.cos(e.aimAngle) * (e.radius + 8),
              y: e.y + Math.sin(e.aimAngle) * (e.radius + 8),
              vx: Math.cos(e.aimAngle) * sp,
              vy: Math.sin(e.aimAngle) * sp,
              radius: 9.5,
              bounces: 1,
              rot: e.aimAngle,
              grazed: false,
              color: palette.solar,
              isChakram: true
            });
            addRing(e.x, e.y, palette.solar, 34, 1.8);
            const nextA = Math.random() * Math.PI * 2;
            e.vx = Math.cos(nextA) * e.moveSpeed;
            e.vy = Math.sin(nextA) * e.moveSpeed;
            e.phase = "cruise";
            e.phaseTimer = e.cruiseDuration + Math.random() * 0.5;
          }
        }
      } else if (e.kind === "coil") {
        // Indigo Flux Coil: patrols and links with nearby allies via a live crackling electric tether!
        const pad = 34;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.x < pad && e.vx < 0) { e.x = pad; e.vx = Math.abs(e.vx); }
        else if (e.x > width - pad && e.vx > 0) { e.x = width - pad; e.vx = -Math.abs(e.vx); }
        if (e.y < pad && e.vy < 0) { e.y = pad; e.vy = Math.abs(e.vy); }
        else if (e.y > height - pad && e.vy > 0) { e.y = height - pad; e.vy = -Math.abs(e.vy); }

        const toP = Math.atan2(target.y - e.y, target.x - e.x);
        let dA = toP - e.angle;
        while (dA > Math.PI) dA -= Math.PI * 2;
        while (dA < -Math.PI) dA += Math.PI * 2;
        e.angle += dA * Math.min(1, dt * 4.5);

        e.linkCd -= dt;
        if (e.linkCd <= 0) {
          // Prefer linking to another Coil, otherwise any nearby non-mini ally within 250px
          let partner = null;
          let bestScore = Infinity;
          for (const other of enemies) {
            if (other === e || other.spawnTimer > 0 || other.kind === "mini") continue;
            const d = Math.hypot(other.x - e.x, other.y - e.y);
            if (d < 65 || d > 260) continue;
            const alreadyLinked = enemyArcs.some(
              (a) =>
                (a.fromEnemy === e && a.toEnemy === other) ||
                (a.fromEnemy === other && a.toEnemy === e)
            );
            if (alreadyLinked) continue;
            const score = other.kind === "coil" ? d * 0.5 : d;
            if (score < bestScore) {
              bestScore = score;
              partner = other;
            }
          }
          if (partner && enemyArcs.length < 4) {
            enemyArcs.push({
              fromEnemy: e,
              toEnemy: partner,
              x1: e.x,
              y1: e.y,
              x2: partner.x,
              y2: partner.y,
              state: "warn",
              timer: 0.72,
              liveDuration: 2.1,
              grazed: false,
              seed: Math.random() * 50
            });
            addRing(e.x, e.y, palette.flux, 28, 1.5);
            e.linkCd = 3.1 + Math.random() * 0.7;
          } else {
            // Isolated fallback: fire a crisp indigo spark dart toward player
            audio.playZap();
            const a = Math.atan2(target.y - e.y, target.x - e.x);
            bossBullets.push({
              x: e.x + Math.cos(a) * (e.radius + 6),
              y: e.y + Math.sin(a) * (e.radius + 6),
              vx: Math.cos(a) * 355,
              vy: Math.sin(a) * 355,
              radius: 6,
              grazed: false,
              color: palette.flux,
              isDart: true
            });
            e.linkCd = 2.25 + Math.random() * 0.5;
          }
        }
      } else if (e.kind === "mini") {
        const targetAngle = Math.atan2(target.y - e.y, target.x - e.x);
        e.angle = targetAngle;
        e.vx += (Math.cos(targetAngle) * e.speed - e.vx) * Math.min(1, dt * 3.8);
        e.vy += (Math.sin(targetAngle) * e.speed - e.vy) * Math.min(1, dt * 3.8);
        e.x += e.vx * dt;
        e.y += e.vy * dt;
      }

      // Collision with Player (Construct Phase Shift is purely defensive — zero direct contact damage!)
      if (player.dashActive) {
        if (coreStyle !== "construct") {
          const shatterR = e.radius + shatterHitR;
          const d2 = pointToSegmentDistSq(e.x, e.y, player.prevX, player.prevY, player.x, player.y);
          if (d2 <= shatterR * shatterR) {
            hitEnemy(e, {
              fromDash: true,
              throttle: true,
              damage: coreStyle === "blade" || coreStyle === "prime" ? 2 : 1,
              sourceX: player.x,
              sourceY: player.y
            });
            if (gameState !== STATE.PLAYING) return;
            continue;
          }
        }
      } else {
        const d2 = distSq(player.x, player.y, e.x, e.y);
        const hitR = player.hurtRadius + e.radius * 0.78;
        if (d2 <= hitR * hitR) {
          if (player.invulnTimer <= 0 && e.kind !== "sentinel" && e.stunTimer <= 0) {
            damagePlayer(e.x, e.y, e.kind === "mini" ? 12 : 18);
            if (gameState !== STATE.PLAYING) return;
          }
        } else if (e.kind !== "sentinel" && e.grazeCd <= 0) {
          const grazeR = (e.radius + 38) * grazeMult;
          if (d2 <= grazeR * grazeR) {
            e.grazeCd = 0.6;
            onGraze((player.x + e.x) * 0.5, (player.y + e.y) * 0.5, 20);
          }
        }
      }
    }
  }

  function findNearestTarget(x, y, maxRange = 9999) {
    let best = null;
    let bestD2 = maxRange * maxRange;
    for (const e of enemies) {
      if (e.spawnTimer > 0) continue;
      const d2 = distSq(x, y, e.x, e.y);
      if (d2 < bestD2) {
        bestD2 = d2;
        best = e;
      }
    }
    if (boss && boss.spawnTimer <= 0) {
      const d2 = distSq(x, y, boss.x, boss.y);
      if (d2 < bestD2) {
        best = boss;
      }
    }
    return best;
  }

  function findForwardTarget(x, y, dirX, dirY, maxRange = 640, minDot = 0.6) {
    let best = null;
    let bestScore = Infinity;
    const maxR2 = maxRange * maxRange;

    const consider = (cand) => {
      const dx = cand.x - x;
      const dy = cand.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 > maxR2 || d2 < 1) return;
      const dist = Math.sqrt(d2);
      const dot = (dx * dirX + dy * dirY) / dist;
      if (dot < minDot) return;
      const score = d2 * (1.35 - 0.35 * dot);
      if (score < bestScore) {
        bestScore = score;
        best = cand;
      }
    };

    for (const e of enemies) {
      if (e.spawnTimer > 0) continue;
      consider(e);
    }
    if (boss && boss.spawnTimer <= 0) {
      consider(boss);
    }
    return best;
  }

  function updateBolts(dt) {
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      b.prevX = b.x;
      b.prevY = b.y;
      b.life -= dt;
      if (b.life <= 0) {
        bolts.splice(i, 1);
        continue;
      }

      if (b.homing) {
        const t = findNearestTarget(b.x, b.y, b.isMissile ? 820 : 480);
        if (t) {
          const desired = Math.atan2(t.y - b.y, t.x - b.x);
          let diff = desired - b.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const turnRate = b.isMissile ? 7.2 : 8.5;
          b.angle += clamp(diff, -turnRate * dt, turnRate * dt);
          const sp = Math.min(b.isMissile ? 780 : 900, Math.hypot(b.vx, b.vy) + (b.isMissile ? 340 * dt : 0));
          b.vx = Math.cos(b.angle) * sp;
          b.vy = Math.sin(b.angle) * sp;
        }
      } else if (b.lockTarget) {
        const lt = b.lockTarget;
        const alive =
          lt === boss
            ? boss && boss.spawnTimer <= 0 && !b.hitIds.has("boss")
            : enemies.indexOf(lt) !== -1 && lt.spawnTimer <= 0 && !b.hitIds.has(lt.id);
        if (!alive) {
          b.lockTarget = null;
        } else {
          const sp = Math.hypot(b.vx, b.vy) || 980;
          const desired = computeLeadAimAngle(b.x, b.y, lt, sp);
          let diff = desired - b.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.cos(diff) > 0.35) {
            const turnRate = 5.4;
            b.angle += clamp(diff, -turnRate * dt, turnRate * dt);
            b.vx = Math.cos(b.angle) * sp;
            b.vy = Math.sin(b.angle) * sp;
          } else {
            b.lockTarget = null;
          }
        }
      }

      if (b.isMissile) {
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 9) b.trail.shift();
      }

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Wall bounce (Ricochet Shards)
      let bounced = false;
      if (b.x < 8 && b.vx < 0) {
        if (b.bouncesLeft > 0) {
          b.x = 8;
          b.vx *= -1;
          bounced = true;
        } else {
          bolts.splice(i, 1);
          continue;
        }
      } else if (b.x > width - 8 && b.vx > 0) {
        if (b.bouncesLeft > 0) {
          b.x = width - 8;
          b.vx *= -1;
          bounced = true;
        } else {
          bolts.splice(i, 1);
          continue;
        }
      }
      if (b.y < 8 && b.vy < 0) {
        if (b.bouncesLeft > 0) {
          b.y = 8;
          b.vy *= -1;
          bounced = true;
        } else {
          bolts.splice(i, 1);
          continue;
        }
      } else if (b.y > height - 8 && b.vy > 0) {
        if (b.bouncesLeft > 0) {
          b.y = height - 8;
          b.vy *= -1;
          bounced = true;
        } else {
          bolts.splice(i, 1);
          continue;
        }
      }
      if (bounced) {
        b.bouncesLeft -= 1;
        b.lockTarget = null;
        b.angle = Math.atan2(b.vy, b.vx);
        b.damage += 0.35;
        b.radius = Math.min(12, b.radius + 1);
        b.hitIds.clear();
        spawnSparks(b.x, b.y, b.color, 4);
      }

      // Check enemy hits
      let removed = false;
      const enemySnap = enemies.slice();
      for (let j = 0; j < enemySnap.length; j++) {
        if (gameState !== STATE.PLAYING) return;
        const e = enemySnap[j];
        if (!e || e.spawnTimer > 0 || b.hitIds.has(e.id)) continue;
        if (enemies.indexOf(e) === -1) continue;
        const hitR = e.radius + b.radius + 6;
        if (pointToSegmentDistSq(e.x, e.y, b.prevX, b.prevY, b.x, b.y) <= hitR * hitR) {
          b.hitIds.add(e.id);
          b.pierceLeft -= 1;
          if (b.knockback > 0) {
            const len = Math.hypot(b.vx, b.vy) || 1;
            e.vx += (b.vx / len) * b.knockback;
            e.vy += (b.vy / len) * b.knockback;
            e.stunTimer = Math.max(e.stunTimer, 0.25);
          }
          if (b.isMissile && b.splashRadius > 0) {
            blastArea(b.x, b.y, b.splashRadius, b.color, "MISSILE!", b.damage);
          } else {
            const primaryId = e.id;
            const impactX = b.x;
            const impactY = b.y;
            hitEnemy(e, {
              fromDash: false,
              resetCooldown: false,
              damage: b.damage,
              sourceX: impactX,
              sourceY: impactY,
              label: "BOLT"
            });
            if (gameState !== STATE.PLAYING) return;
            // Artillery shell impact micro-splash chips nearby clustered foes
            if (b.splashRadius > 0 && b.splashDamage > 0) {
              addRing(impactX, impactY, b.color, b.splashRadius, 2.0);
              spawnSparks(impactX, impactY, b.color, 6);
              const splashSnap = enemies.slice();
              for (let si = 0; si < splashSnap.length; si++) {
                if (gameState !== STATE.PLAYING) return;
                const se = splashSnap[si];
                if (!se || se.spawnTimer > 0 || se.id === primaryId || enemies.indexOf(se) === -1) continue;
                const sr = b.splashRadius + se.radius;
                if (distSq(impactX, impactY, se.x, se.y) <= sr * sr) {
                  hitEnemy(se, {
                    fromDash: false,
                    resetCooldown: false,
                    damage: b.splashDamage,
                    sourceX: impactX,
                    sourceY: impactY,
                    label: "BLAST"
                  });
                  if (gameState !== STATE.PLAYING) return;
                }
              }
            }
          }
          if (gameState !== STATE.PLAYING) return;
          if (b.pierceLeft <= 0) {
            bolts.splice(i, 1);
            removed = true;
            break;
          }
        }
      }
      if (removed) continue;

      // Check Boss hit
      if (boss && boss.spawnTimer <= 0 && !b.hitIds.has("boss")) {
        const hitR = boss.radius + b.radius + 4;
        if (pointToSegmentDistSq(boss.x, boss.y, b.prevX, b.prevY, b.x, b.y) <= hitR * hitR) {
          b.hitIds.add("boss");
          b.pierceLeft -= 1;
          if (b.isMissile && b.splashRadius > 0) {
            addRing(b.x, b.y, b.color, b.splashRadius, 2.6);
            spawnShatterParticles(b.x, b.y, b.color, 10, 240);
          } else if (b.splashRadius > 0) {
            addRing(b.x, b.y, b.color, b.splashRadius, 2.0);
            spawnSparks(b.x, b.y, b.color, 6);
          }
          damageBoss(b.damage, b.x, b.y, b.isMissile ? "MISSILE" : "BOLT");
          if (gameState !== STATE.PLAYING) return;
          if (b.pierceLeft <= 0) {
            bolts.splice(i, 1);
          }
        }
      }
    }
  }

  function updateDrones(dt) {
    const swarmLv = getLv("drone_swarm");
    const overclock = droneOverclockTimer > 0;
    const orbitR = 52;
    const strikeRange = 230 + swarmLv * 65;
    const baseCd = Math.max(0.38, 0.92 - swarmLv * 0.18);
    const strikeCd = overclock ? baseCd * 0.5 : baseCd;

    for (const d of drones) {
      d.angleOffset += dt * (overclock ? 4.8 : 3.0);
      if (d.attackCd > 0) d.attackCd -= dt;

      const homeX = player.x + Math.cos(d.angleOffset) * orbitR;
      const homeY = player.y + Math.sin(d.angleOffset) * orbitR;

      if (d.state === "strike") {
        d.strikeTimer -= dt;
        d.x += (d.targetX - d.x) * Math.min(1, dt * 20);
        d.y += (d.targetY - d.y) * Math.min(1, dt * 20);

        const snap = enemies.slice();
        for (let i = 0; i < snap.length; i++) {
          if (gameState !== STATE.PLAYING) return;
          const e = snap[i];
          if (!e || e.spawnTimer > 0 || enemies.indexOf(e) === -1) continue;
          if (distSq(d.x, d.y, e.x, e.y) <= (e.radius + 18) ** 2) {
            hitEnemy(e, {
              fromDash: false,
              damage: swarmLv >= 1 ? 2 : 1,
              sourceX: d.x,
              sourceY: d.y,
              label: overclock ? "OVERCLOCK!" : "DRONE"
            });
            if (gameState !== STATE.PLAYING) return;
            d.state = "orbit";
            break;
          }
        }
        if (boss && boss.spawnTimer <= 0 && distSq(d.x, d.y, boss.x, boss.y) <= (boss.radius + 16) ** 2) {
          damageBoss(overclock ? 1.6 : 1.15, d.x, d.y, "DRONE");
          if (gameState !== STATE.PLAYING) return;
          d.state = "orbit";
        }
        if (d.strikeTimer <= 0) d.state = "orbit";
      } else {
        d.x += (homeX - d.x) * Math.min(1, dt * 13);
        d.y += (homeY - d.y) * Math.min(1, dt * 13);

        if (d.attackCd <= 0) {
          const target = findNearestTarget(player.x, player.y, strikeRange);
          if (target) {
            d.state = "strike";
            d.strikeTimer = 0.28;
            d.targetX = target.x;
            d.targetY = target.y;
            d.attackCd = strikeCd;
            spawnSparks(d.x, d.y, palette.construct, 4);
          }
        }
      }
    }
  }

  function updateDecoys(dt) {
    const pad = 22;
    for (let i = decoys.length - 1; i >= 0; i--) {
      const dc = decoys[i];
      if (dc.armTimer > 0) dc.armTimer = Math.max(0, dc.armTimer - dt);
      dc.timer -= dt;
      dc.pulse += dt * 7;

      // Magnetic snap-lunge onto nearest active enemy or boss inside snapRadius
      let snapTarget = null;
      if (dc.armTimer <= 0) {
        const snapR = dc.snapRadius || 96;
        let bestDistSq = Infinity;
        for (const e of enemies) {
          if (e.spawnTimer > 0) continue;
          const maxD = snapR + e.radius;
          const d2 = distSq(dc.x, dc.y, e.x, e.y);
          if (d2 <= maxD * maxD && d2 < bestDistSq) {
            bestDistSq = d2;
            snapTarget = e;
          }
        }
        if (boss && boss.spawnTimer <= 0) {
          const maxD = snapR + boss.radius;
          const d2 = distSq(dc.x, dc.y, boss.x, boss.y);
          if (d2 <= maxD * maxD && d2 < bestDistSq) {
            bestDistSq = d2;
            snapTarget = boss;
          }
        }
      }

      if (snapTarget) {
        dc.snapping = true;
        dc.snapTargetX = snapTarget.x;
        dc.snapTargetY = snapTarget.y;
        const dx = snapTarget.x - dc.x;
        const dy = snapTarget.y - dc.y;
        const d = Math.hypot(dx, dy) || 1;
        const snapSpeed = 560;
        const steer = Math.min(1, dt * 16);
        dc.vx = (dc.vx || 0) + ((dx / d) * snapSpeed - (dc.vx || 0)) * steer;
        dc.vy = (dc.vy || 0) + ((dy / d) * snapSpeed - (dc.vy || 0)) * steer;
        dc.x += dc.vx * dt;
        dc.y += dc.vy * dt;
        dc.sparkTimer = (dc.sparkTimer || 0) - dt;
        if (dc.sparkTimer <= 0) {
          dc.sparkTimer = 0.045;
          spawnSparks(dc.x, dc.y, palette.construct, 2);
        }
      } else {
        dc.snapping = false;
        if (dc.vx || dc.vy) {
          dc.x += dc.vx * dt;
          dc.y += dc.vy * dt;
          const damp = Math.pow(0.035, dt);
          dc.vx *= damp;
          dc.vy *= damp;
          if (Math.hypot(dc.vx, dc.vy) < 8) {
            dc.vx = 0;
            dc.vy = 0;
          }
        }
      }

      // Soft rebound off arena edges
      if (dc.x < pad) {
        dc.x = pad;
        if (dc.vx < 0) dc.vx = -dc.vx * 0.45;
      } else if (dc.x > width - pad) {
        dc.x = width - pad;
        if (dc.vx > 0) dc.vx = -dc.vx * 0.45;
      }
      if (dc.y < pad) {
        dc.y = pad;
        if (dc.vy < 0) dc.vy = -dc.vy * 0.45;
      } else if (dc.y > height - pad) {
        dc.y = height - pad;
        if (dc.vy > 0) dc.vy = -dc.vy * 0.45;
      }

      if (dc.gravity) {
        const pullR = dc.blastRadius * 1.6;
        for (const e of enemies) {
          if (e.spawnTimer > 0) continue;
          const dx = dc.x - e.x;
          const dy = dc.y - e.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < pullR && d > 12) {
            e.x += (dx / d) * dc.gravityStrength * dt;
            e.y += (dy / d) * dc.gravityStrength * dt;
          }
        }
      }

      let triggered = false;
      if (dc.armTimer <= 0) {
        const triggerR = dc.triggerRadius || 24;
        for (const e of enemies) {
          if (e.spawnTimer > 0) continue;
          const hitR = triggerR + e.radius;
          if (distSq(dc.x, dc.y, e.x, e.y) <= hitR * hitR) {
            triggered = true;
            break;
          }
        }
        if (!triggered && boss && boss.spawnTimer <= 0) {
          const hitR = triggerR + boss.radius;
          if (distSq(dc.x, dc.y, boss.x, boss.y) <= hitR * hitR) {
            triggered = true;
          }
        }
      }
      if (triggered || dc.timer <= 0) {
        decoys.splice(i, 1);
        // Erase enemy projectiles inside the blast radius
        for (let bi = bossBullets.length - 1; bi >= 0; bi--) {
          const bb = bossBullets[bi];
          const clearR = dc.blastRadius + bb.radius;
          if (distSq(dc.x, dc.y, bb.x, bb.y) <= clearR * clearR) {
            spawnSparks(bb.x, bb.y, palette.construct, 3);
            bossBullets.splice(bi, 1);
          }
        }
        if (dc.empOnPop) {
          triggerEmpPulse(dc.x, dc.y, dc.blastRadius * 1.35);
          if (gameState !== STATE.PLAYING) return;
        }
        blastArea(dc.x, dc.y, dc.blastRadius, palette.construct, "MINE!", dc.damage || 2.8);
        if (gameState !== STATE.PLAYING) return;
      }
    }
  }

  function updatePylons(dt) {
    const lv = getLv("prism_pylon");
    for (let i = pylons.length - 1; i >= 0; i--) {
      const p = pylons[i];
      p.life -= dt;
      p.rot += dt * 1.8;
      p.fireCd -= dt;
      if (p.life <= 0) {
        pylons.splice(i, 1);
        continue;
      }
      if (p.fireCd <= 0) {
        const target = findNearestTarget(p.x, p.y, 480);
        if (target) {
          const a = Math.atan2(target.y - p.y, target.x - p.x);
          spawnBolt(p.x, p.y, a, {
            speed: 860,
            radius: 5.8,
            pierce: lv >= 2 ? 2 : 1,
            bounces: 0,
            damage: lv >= 2 ? 1.2 : 1,
            color: palette.construct
          });
          p.fireCd = lv >= 2 ? 0.36 : 0.56;
        } else {
          p.fireCd = 0.2;
        }
      }
    }
  }

  function updateMines(dt) {
    for (let i = mines.length - 1; i >= 0; i--) {
      const m = mines[i];
      m.timer -= dt;
      if (m.pull) {
        for (const e of enemies) {
          if (e.spawnTimer > 0) continue;
          const dx = m.x - e.x;
          const dy = m.y - e.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < m.radius * 1.45) {
            e.x += (dx / d) * 290 * dt;
            e.y += (dy / d) * 290 * dt;
          }
        }
      }
      if (m.timer <= 0) {
        mines.splice(i, 1);
        blastArea(m.x, m.y, m.radius, m.color, m.pull ? "SNAP!" : "WAKE!", m.damage || 2);
        if (gameState !== STATE.PLAYING) return;
      }
    }
  }

  function updateSplitterBombs(dt) {
    for (let i = splitterBombs.length - 1; i >= 0; i--) {
      const sb = splitterBombs[i];
      if (sb.detonated) continue;
      sb.timer -= dt;
      if (sb.timer <= 0) {
        sb.detonated = true;
        audio.playEmp();
        addShake(6);
        addRing(sb.x, sb.y, palette.splitter, sb.radius, 3.2);
        addRipple(sb.x, sb.y, palette.splitter, sb.radius + 70, 15);
        spawnShatterParticles(sb.x, sb.y, palette.splitter, 18, 280);

        // Hazardous purple death-pulse — dash or step outside before detonation!
        const d2 = distSq(player.x, player.y, sb.x, sb.y);
        const hitR = sb.radius + player.hurtRadius * 0.55;
        if (d2 <= hitR * hitR) {
          if (!player.dashActive && player.invulnTimer <= 0) {
            damagePlayer(sb.x, sb.y, 30);
            if (gameState !== STATE.PLAYING) return;
          }
        } else if (!sb.grazed && d2 <= (sb.radius + 36) ** 2) {
          sb.grazed = true;
          onGraze(player.x, player.y - 10, 25);
        }

        // Friendly-fire death detonation: damages nearby enemies & Boss!
        const blastSnap = enemies.slice();
        for (let k = 0; k < blastSnap.length; k++) {
          if (gameState !== STATE.PLAYING) return;
          const other = blastSnap[k];
          if (!other || other.spawnTimer > 0) continue;
          if (enemies.indexOf(other) === -1) continue;
          if (distSq(sb.x, sb.y, other.x, other.y) <= (sb.radius + other.radius) ** 2) {
            hitEnemy(other, {
              fromDash: false,
              damage: 2,
              sourceX: sb.x,
              sourceY: sb.y,
              label: "SPLITTER!"
            });
          }
        }
        if (gameState !== STATE.PLAYING) return;
        if (boss && boss.spawnTimer <= 0 && distSq(sb.x, sb.y, boss.x, boss.y) <= (sb.radius + boss.radius) ** 2) {
          damageBoss(1.5, sb.x, sb.y, "SPLITTER!");
          if (gameState !== STATE.PLAYING) return;
        }

        const sbIdx = splitterBombs.indexOf(sb);
        if (sbIdx !== -1) splitterBombs.splice(sbIdx, 1);

        // Fire an 8-way radial burst of glowing violet projectiles in all directions!
        const shardCount = 8;
        const baseRot = Math.random() * (Math.PI / 4);
        const shardSpeed = 290 + Math.min(110, stage * 4.5);
        for (let k = 0; k < shardCount; k++) {
          const a = baseRot + (k / shardCount) * Math.PI * 2;
          bossBullets.push({
            x: sb.x + Math.cos(a) * 14,
            y: sb.y + Math.sin(a) * 14,
            vx: Math.cos(a) * shardSpeed,
            vy: Math.sin(a) * shardSpeed,
            radius: 5.8,
            grazed: false,
            color: palette.splitter,
            isDart: true
          });
        }
        syncStageUI();
        checkStageClear();
      }
    }
  }

  function updateEnemyMines(dt) {
    for (let i = enemyMines.length - 1; i >= 0; i--) {
      const em = enemyMines[i];
      if (em.armTimer > 0) em.armTimer = Math.max(0, em.armTimer - dt);
      em.timer -= dt;

      // Proximity trigger: drifting close arms a rapid 0.45s detonation
      if (em.armTimer <= 0 && !em.triggered && em.timer > 0.45) {
        if (distSq(player.x, player.y, em.x, em.y) <= (em.radius * 0.65) ** 2) {
          em.triggered = true;
          em.timer = 0.45;
          addRing(em.x, em.y, palette.beamHot, em.radius * 0.65, 1.8);
        }
      }

      if (em.timer <= 0) {
        enemyMines.splice(i, 1);
        audio.playEmp();
        addShake(4.5);
        addRing(em.x, em.y, palette.sentinel, em.radius, 3);
        addRing(em.x, em.y, palette.beamHot, em.radius * 0.78, 2);
        addRipple(em.x, em.y, palette.sentinel, em.radius + 55, 12);
        spawnShatterParticles(em.x, em.y, palette.sentinel, 12, 230);
        spawnSparks(em.x, em.y, palette.beamHot, 7);

        const d2 = distSq(player.x, player.y, em.x, em.y);
        const hitR = em.radius + player.hurtRadius * 0.5;
        if (d2 <= hitR * hitR) {
          if (!player.dashActive && player.invulnTimer <= 0) {
            damagePlayer(em.x, em.y, 28);
            if (gameState !== STATE.PLAYING) return;
          }
        } else if (!em.grazed && d2 <= (em.radius + 34) ** 2) {
          em.grazed = true;
          onGraze(player.x, player.y - 10, 24);
        }
      }
    }
  }

  function updateBeams(dt) {
    for (let i = beams.length - 1; i >= 0; i--) {
      const b = beams[i];
      b.timer -= dt;

      if (b.state === "warn" && b.timer <= 0) {
        b.state = "fire";
        b.timer = b.fireDuration;
        b.zipProgress = 0;
        b.sparkTick = 0;
        audio.playLaserFire();
        addShake(4.5);
      } else if (b.state === "fire") {
        const elapsedFire = b.fireDuration - Math.max(0, b.timer);
        b.zipProgress = clamp(elapsedFire / Math.max(0.01, b.zipDuration), 0, 1);
        const tipX = b.x1 + (b.x2 - b.x1) * b.zipProgress;
        const tipY = b.y1 + (b.y2 - b.y1) * b.zipProgress;

        if (b.zipProgress < 1) {
          b.sparkTick -= dt;
          if (b.sparkTick <= 0) {
            b.sparkTick = 0.025;
            spawnSparks(tipX, tipY, palette.beamHot, 2);
          }
        }

        if (player.dashActive || player.invulnTimer > 0 || isTetherSurging()) {
          const crossed =
            segmentsIntersect(player.prevX, player.prevY, player.x, player.y, b.x1, b.y1, tipX, tipY) ||
            pointToSegmentDistSq(player.x, player.y, b.x1, b.y1, tipX, tipY) < 26 * 26;
          if (crossed && !b.phased && player.dashActive) {
            b.phased = true;
            player.dashHitCount += 1;
            player.dashCooldown = 0;
            bumpCombo(1, "PHASE!");
            const pts = 120 * combo;
            addScore(pts);
            addFloater(player.x, player.y - 18, `PHASE! +${formatNumber(pts)}`, palette.player, 1.15);
            addRing(player.x, player.y, palette.player, 68, 2.5);
            spawnSparks(player.x, player.y, palette.player, 10);
            audio.playPhase();
          }
        } else {
          const d2 = pointToSegmentDistSq(player.x, player.y, b.x1, b.y1, tipX, tipY);
          if (d2 <= (player.hurtRadius + 6) ** 2) {
            damagePlayer(player.x, player.y, 30);
            if (gameState !== STATE.PLAYING) return;
          } else if (!b.grazed && d2 <= 34 * 34) {
            b.grazed = true;
            onGraze(player.x, player.y - 10, 35);
          }
        }

        if (b.timer <= 0) {
          b.state = "fade";
          b.timer = b.fadeDuration;
        }
      } else if (b.state === "fade" && b.timer <= 0) {
        beams.splice(i, 1);
      }
    }
  }

  function updateMotes(dt) {
    const magnetR = coreStyle === "construct" ? 130 : 105;
    for (let i = motes.length - 1; i >= 0; i--) {
      const m = motes[i];
      m.life -= dt;
      m.rot += dt * 4.5;
      if (m.life <= 0) {
        motes.splice(i, 1);
        continue;
      }

      const dx = player.x - m.x;
      const dy = player.y - m.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < magnetR * magnetR) {
        const dist = Math.sqrt(d2) || 1;
        const pull = 780 * (1 - dist / magnetR) + 220;
        m.vx += (dx / dist) * pull * dt * 6;
        m.vy += (dy / dist) * pull * dt * 6;
      }

      m.vx *= Math.pow(0.08, dt);
      m.vy *= Math.pow(0.08, dt);
      m.x += m.vx * dt;
      m.y += m.vy * dt;

      if (d2 < 24 * 24) {
        motes.splice(i, 1);
        collectMote(m);
      }
    }
  }

  function updateParticlesAndVfx(dt) {
    if (shakeMag > 0.05) {
      shakeMag *= Math.pow(0.0008, dt);
      shakeX = (Math.random() - 0.5) * 2 * shakeMag;
      shakeY = (Math.random() - 0.5) * 2 * shakeMag;
    } else {
      shakeMag = 0;
      shakeX = 0;
      shakeY = 0;
    }

    if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - dt * 1.1);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.04, dt);
      p.vy *= Math.pow(0.04, dt);
      p.rot += p.rotSpeed * dt;
    }

    for (let i = slashArcs.length - 1; i >= 0; i--) {
      slashArcs[i].life -= dt;
      if (slashArcs[i].life <= 0) slashArcs.splice(i, 1);
    }

    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life -= dt * 2.4;
      r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 10);
      if (r.life <= 0) rings.splice(i, 1);
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.life -= dt * 1.8;
      rp.radius += (rp.maxRadius - rp.radius) * Math.min(1, dt * 7);
      if (rp.life <= 0) ripples.splice(i, 1);
    }

    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.life -= dt * 1.35;
      f.y += f.vy * dt;
      f.vy *= Math.pow(0.15, dt);
      if (f.life <= 0) floaters.splice(i, 1);
    }
  }

  // ---------- Rendering ----------
  function drawPolygonPath(sides, radius) {
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      const px = Math.cos(a) * radius;
      const py = Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawCurvedTri3Path(radius) {
    ctx.beginPath();
    ctx.moveTo(radius * 1.36, 0);
    ctx.lineTo(-radius * 0.96, radius * 0.9);
    ctx.quadraticCurveTo(-radius * 0.24, 0, -radius * 0.96, -radius * 0.9);
    ctx.closePath();
  }

  function drawCurvedStar5Path(radius) {
    const rc = radius * 0.14;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a0 = -Math.PI / 2 + (k / 5) * Math.PI * 2;
      const a1 = -Math.PI / 2 + ((k + 1) / 5) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const x0 = Math.cos(a0) * radius;
      const y0 = Math.sin(a0) * radius;
      const x1 = Math.cos(a1) * radius;
      const y1 = Math.sin(a1) * radius;
      const cx = Math.cos(am) * rc;
      const cy = Math.sin(am) * rc;
      if (k === 0) ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
    }
    ctx.closePath();
  }

  function drawBackgroundGrid() {
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, width, height);

    const spacing = 46;
    const cols = Math.ceil(width / spacing) + 1;
    const rows = Math.ceil(height / spacing) + 1;
    const offsetX = (width % spacing) * 0.5;
    const offsetY = (height % spacing) * 0.5;

    for (let r = 0; r < rows; r++) {
      const baseY = offsetY + r * spacing;
      for (let c = 0; c < cols; c++) {
        const baseX = offsetX + c * spacing;
        let ox = 0;
        let oy = 0;
        let highlight = 0;
        let tint = null;

        for (let k = 0; k < ripples.length; k++) {
          const rp = ripples[k];
          const dx = baseX - rp.x;
          const dy = baseY - rp.y;
          const d = Math.hypot(dx, dy);
          const band = Math.abs(d - rp.radius);
          if (band < 58 && d > 1) {
            const factor = (1 - band / 58) * rp.life;
            ox += (dx / d) * rp.strength * factor;
            oy += (dy / d) * rp.strength * factor;
            if (factor > highlight) {
              highlight = factor;
              tint = rp.color;
            }
          }
        }

        const x = baseX + ox;
        const y = baseY + oy;
        const size = highlight > 0.1 ? 1.5 + highlight * 1.6 : 1.35;

        if (highlight > 0.12 && tint) {
          ctx.globalAlpha = Math.min(0.85, highlight * 0.9);
          ctx.fillStyle = tint;
        } else {
          ctx.globalAlpha = 1;
          ctx.fillStyle = palette.gridDot;
        }

        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawAttract() {
    for (const s of attractShapes) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.globalAlpha = currentTheme === "dark" ? 0.28 : 0.24;
      const color =
        s.kind === "seeker"
          ? palette.seeker
          : s.kind === "lancer"
            ? palette.lancer
            : s.kind === "splitter"
              ? palette.splitter
              : palette.sentinel;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;

      if (s.kind === "splitter") {
        drawPolygonPath(6, s.size);
        ctx.stroke();
      } else if (s.kind === "sentinel") {
        drawPolygonPath(4, s.size);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, s.size * 0.42, 0, Math.PI * 2);
        ctx.stroke();
      } else if (s.kind === "seeker") {
        drawPolygonPath(4, s.size);
        ctx.stroke();
      } else {
        drawPolygonPath(3, s.size);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawConstructs() {
    // Aftershock / Phantom mines
    for (const m of mines) {
      const progress = 1 - m.timer / m.maxTimer;
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.strokeStyle = m.color;
      ctx.globalAlpha = 0.35 + progress * 0.55;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, m.radius * (0.35 + progress * 0.65), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = m.color;
      drawPolygonPath(4, 6 + progress * 5);
      ctx.fill();
      ctx.restore();
    }

    // Volatile Purple Splitter Death-Detonations (telegraphed ring -> blast + 2 minions)
    for (const sb of splitterBombs) {
      const progress = clamp(1 - sb.timer / Math.max(0.01, sb.maxTimer), 0, 1);
      const jitter = progress > 0.65 ? (Math.random() - 0.5) * 3.5 : 0;
      ctx.save();
      ctx.translate(sb.x + jitter, sb.y + jitter);

      // Soft pulsing danger zone fill
      ctx.fillStyle = palette.splitter;
      ctx.globalAlpha = 0.06 + progress * 0.14;
      ctx.beginPath();
      ctx.arc(0, 0, sb.radius, 0, Math.PI * 2);
      ctx.fill();

      // Dashed outer detonation perimeter
      ctx.strokeStyle = palette.splitter;
      ctx.globalAlpha = 0.45 + progress * 0.5;
      ctx.lineWidth = 1.6 + progress * 1.2;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, sb.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Expanding inner charge wave reaching the perimeter at detonation
      ctx.globalAlpha = 0.65 + progress * 0.35;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 10 + progress * (sb.radius - 10), 0, Math.PI * 2);
      ctx.stroke();

      // Unstable glowing core hex
      ctx.rotate(elapsed * (3 + progress * 8));
      ctx.fillStyle = progress > 0.78 && Math.sin(elapsed * 45) > 0 ? palette.playerCore : palette.splitter;
      ctx.globalAlpha = 0.92;
      drawPolygonPath(6, 9 + progress * 5);
      ctx.fill();
      ctx.restore();
    }

    // Hostile Sentinel Timed Mines (teal hex shell + coral danger core & blast ring)
    for (const em of enemyMines) {
      const progress = clamp(1 - em.timer / Math.max(0.01, em.maxTimer), 0, 1);
      const urgent = em.triggered || em.timer < 0.6;
      const blink = urgent ? 0.55 + 0.45 * Math.sin(elapsed * 38) : 1;
      ctx.save();
      ctx.translate(em.x, em.y);

      // Soft hostile blast zone fill
      ctx.fillStyle = palette.beamHot;
      ctx.globalAlpha = (0.04 + progress * 0.1) * blink;
      ctx.beginPath();
      ctx.arc(0, 0, em.radius, 0, Math.PI * 2);
      ctx.fill();

      // Dashed hostile perimeter ring
      ctx.strokeStyle = urgent ? palette.beamHot : palette.sentinel;
      ctx.globalAlpha = (0.35 + progress * 0.55) * blink;
      ctx.lineWidth = urgent ? 2.1 : 1.4;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, em.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Shrinking/expanding inner fuse ring
      ctx.strokeStyle = palette.beamHot;
      ctx.globalAlpha = (0.5 + progress * 0.45) * blink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 12 + progress * (em.radius - 12), 0, Math.PI * 2);
      ctx.stroke();

      // Teal hex mine body with glowing coral warning core
      ctx.rotate(elapsed * (urgent ? 5.5 : 1.6));
      ctx.strokeStyle = palette.sentinel;
      ctx.globalAlpha = 0.92;
      ctx.lineWidth = 2.2;
      drawPolygonPath(6, 10.5);
      ctx.stroke();
      ctx.fillStyle = urgent && Math.sin(elapsed * 42) > 0 ? palette.playerCore : palette.beamHot;
      ctx.beginPath();
      ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Sentinel Magnetic Proximity Mines
    for (const dc of decoys) {
      const frac = clamp(dc.timer / Math.max(0.01, dc.maxTimer), 0, 1);
      const armed = dc.armTimer <= 0;
      const triggerR = dc.triggerRadius || 24;
      const snapR = dc.snapRadius || 96;
      const expiring = dc.timer < 0.75;
      const blink = expiring ? 0.55 + 0.45 * Math.sin(elapsed * 32) : 1;
      ctx.save();
      ctx.translate(dc.x, dc.y);

      // Subtle blast-radius preview halo
      ctx.strokeStyle = palette.construct;
      ctx.globalAlpha = (dc.snapping ? 0.2 : dc.gravity ? 0.14 : 0.08) * blink;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, dc.blastRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle magnetic snap sensor ring when armed
      if (armed) {
        ctx.strokeStyle = palette.construct;
        ctx.globalAlpha = (dc.snapping ? 0.34 : 0.14) * blink;
        ctx.lineWidth = dc.snapping ? 1.6 : 1.1;
        ctx.setLineDash([3, 7]);
        ctx.beginPath();
        ctx.arc(0, 0, snapR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Magnetic lock tether beam while lunging toward target
      if (dc.snapping) {
        ctx.strokeStyle = palette.construct;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(dc.snapTargetX - dc.x, dc.snapTargetY - dc.y);
        ctx.stroke();
      }

      // Proximity trigger ring
      ctx.strokeStyle = dc.snapping ? palette.playerCore : palette.construct;
      ctx.globalAlpha = (dc.snapping ? 0.85 : armed ? 0.42 + Math.sin(dc.pulse) * 0.16 : 0.22) * blink;
      ctx.lineWidth = dc.snapping ? 2.1 : 1.7;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, triggerR + (armed ? Math.sin(dc.pulse) * 1.6 : 0), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Remaining fuse arc around trigger ring
      ctx.strokeStyle = palette.construct;
      ctx.globalAlpha = 0.7 * blink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, triggerR + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      ctx.stroke();

      // Hexagonal mine chassis + glowing armed sensor core
      ctx.rotate(dc.pulse * (dc.snapping ? 0.95 : expiring ? 0.55 : 0.22));
      ctx.globalAlpha = 0.95 * blink;
      ctx.strokeStyle = dc.snapping ? palette.playerCore : palette.construct;
      ctx.lineWidth = 2.3;
      drawPolygonPath(6, dc.snapping ? 13 : 12);
      ctx.stroke();
      ctx.fillStyle = palette.construct;
      ctx.globalAlpha = (dc.snapping ? 0.55 : 0.34) * blink;
      ctx.fill();
      ctx.fillStyle = armed ? palette.playerCore : palette.construct;
      ctx.globalAlpha = armed ? 0.95 * blink : 0.5;
      ctx.beginPath();
      ctx.arc(0, 0, dc.snapping ? 4.6 : 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Auto-Turret Pylons
    for (const p of pylons) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = clamp(p.life, 0.2, 1);
      ctx.strokeStyle = palette.construct;
      ctx.lineWidth = 2.4;
      drawPolygonPath(3, 14);
      ctx.stroke();
      ctx.fillStyle = palette.construct;
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Construct Aegis Bastion Defensive Aura
    const bastionLv = getLv("aegis_bastion");
    if (bastionLv > 0 && gameState === STATE.PLAYING) {
      const auraR = 88 + bastionLv * 28;
      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.strokeStyle = palette.construct;
      ctx.globalAlpha = 0.22 + Math.sin(elapsed * 4) * 0.06;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Orbit Drones
    const droneColor =
      droneOverclockTimer > 0 ? palette.mote : palette.construct;
    for (const d of drones) {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angleOffset * 2);
      ctx.shadowColor = droneColor;
      ctx.shadowBlur = droneOverclockTimer > 0 ? 16 : 10;
      ctx.fillStyle = droneColor;
      drawPolygonPath(4, droneOverclockTimer > 0 ? 8.8 : 7.5);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = palette.playerCore;
      drawPolygonPath(4, 3);
      ctx.fill();
      ctx.restore();
    }

    // Solar Flare burning plasma rings (Pulse)
    for (const f of flares) {
      const alpha = clamp(f.timer / f.maxTimer, 0, 1);
      ctx.save();
      ctx.strokeStyle = palette.splitter;
      ctx.globalAlpha = alpha * 0.72;
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Laser Trail Ribbon (Tether — continuous light-cycle laser streaming behind movement!)
    for (const t of tethers) {
      ctx.save();
      ctx.lineCap = "round";
      if (t.armTimer > 0) {
        ctx.strokeStyle = palette.tether;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(t.x1, t.y1);
        ctx.lineTo(t.x2, t.y2);
        ctx.stroke();
      } else {
        const alpha = clamp(t.timer / Math.min(0.45, t.maxTimer), 0, 1);
        const surgeBoost = t.surged ? 1.35 : 0.9;
        ctx.strokeStyle = palette.tether;
        ctx.globalAlpha = alpha * (t.surged ? 0.36 : 0.22);
        ctx.lineWidth = Math.max(8, t.width * 1.15) * surgeBoost * alpha;
        ctx.beginPath();
        ctx.moveTo(t.x1, t.y1);
        ctx.lineTo(t.x2, t.y2);
        ctx.stroke();

        ctx.globalAlpha = alpha * (t.surged ? 1 : 0.85);
        ctx.lineWidth = (t.surged ? 4.8 : 3.4) * alpha;
        ctx.beginPath();
        ctx.moveTo(t.x1, t.y1);
        ctx.lineTo(t.x2, t.y2);
        ctx.stroke();

        ctx.strokeStyle = palette.playerCore;
        ctx.lineWidth = (t.surged ? 2.1 : 1.3) * alpha;
        ctx.beginPath();
        ctx.moveTo(t.x1, t.y1);
        ctx.lineTo(t.x2, t.y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Striker & Prime Hold-to-Charge Dotted Aim Line & Target Reticle
    if (canChargeStriker() && tetherCharging && gameState === STATE.PLAYING) {
      const chargeFrac = clamp(tetherChargeTime / Math.max(0.01, getTetherChargeMax()), 0, 1);
      const dx = Math.cos(tetherChargeAngle);
      const dy = Math.sin(tetherChargeAngle);
      const desiredDist = getTetherChargeDistance(chargeFrac);
      const aimEnd = clipRayToArena(player.x, player.y, dx, dy, desiredDist, 0);

      ctx.save();
      // Soft charging danger lane
      ctx.strokeStyle = palette.tether;
      ctx.globalAlpha = 0.08 + chargeFrac * 0.14;
      ctx.lineWidth = 10 + chargeFrac * 6;
      ctx.beginPath();
      ctx.moveTo(player.x, player.y);
      ctx.lineTo(aimEnd.x, aimEnd.y);
      ctx.stroke();

      // Dotted aim line indicator growing with charge
      ctx.strokeStyle = palette.tether;
      ctx.globalAlpha = 0.65 + chargeFrac * 0.35;
      ctx.lineWidth = 2 + chargeFrac * 1.4;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(player.x, player.y);
      ctx.lineTo(aimEnd.x, aimEnd.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Converging guide rails (mirroring Red Striker telegraph!)
      const nx = -dy;
      const ny = dx;
      const spread = (1 - chargeFrac) * 18;
      ctx.globalAlpha = 0.25 + chargeFrac * 0.4;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(player.x + nx * spread, player.y + ny * spread);
      ctx.lineTo(aimEnd.x + nx * spread, aimEnd.y + ny * spread);
      ctx.moveTo(player.x - nx * spread, player.y - ny * spread);
      ctx.lineTo(aimEnd.x - nx * spread, aimEnd.y - ny * spread);
      ctx.stroke();

      // Landing endpoint reticle diamond
      ctx.translate(aimEnd.x, aimEnd.y);
      ctx.rotate(tetherChargeAngle);
      ctx.strokeStyle = chargeFrac >= 0.99 ? palette.playerCore : palette.tether;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 1.8;
      drawPolygonPath(4, 7 + chargeFrac * 3.5);
      ctx.stroke();
      ctx.restore();
    }

    // Live laser beam painting behind Striker / Prime while mid-zoom!
    if (canChargeStriker() && tetherZip && gameState === STATE.PLAYING) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = palette.tether;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(tetherZip.startX, tetherZip.startY);
      ctx.lineTo(player.x, player.y);
      ctx.stroke();

      ctx.globalAlpha = 0.98;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(tetherZip.startX, tetherZip.startY);
      ctx.lineTo(player.x, player.y);
      ctx.stroke();

      ctx.strokeStyle = palette.playerCore;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tetherZip.startX, tetherZip.startY);
      ctx.lineTo(player.x, player.y);
      ctx.stroke();
      ctx.restore();
    }

    // Live connector from last ribbon node directly to ship tail (Prime Surge)
    if (
      tetherActiveTimer > 0 &&
      gameState === STATE.PLAYING &&
      Math.hypot(player.x - tetherLastX, player.y - tetherLastY) < 90
    ) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = palette.tether;
      ctx.globalAlpha = tetherActiveTimer > 0 ? 0.82 : 0.5;
      ctx.lineWidth = tetherActiveTimer > 0 ? 3.8 : 2.4;
      ctx.beginPath();
      ctx.moveTo(tetherLastX, tetherLastY);
      ctx.lineTo(player.x, player.y);
      ctx.stroke();
      ctx.restore();
    }

    // Prism Cannon & Prime Forward-Cone Lock-On Arc & Reticle
    if ((coreStyle === "cannon" || coreStyle === "prime") && gameState === STATE.PLAYING) {
      const aim = getAimDirection();
      const aimAng = Math.atan2(aim.dy, aim.dx);
      const halfCone = Math.acos(0.6); // ~53 deg forward half-cone
      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.strokeStyle = palette.bolt;
      ctx.globalAlpha = cannonLockTarget ? 0.24 : 0.13;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, 56, aimAng - halfCone, aimAng + halfCone);
      ctx.stroke();
      ctx.restore();
    }

    if ((coreStyle === "cannon" || coreStyle === "prime") && cannonLockTarget && gameState === STATE.PLAYING) {
      const t = cannonLockTarget;
      const r = (t.radius || 16) + 12;
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.rotate(elapsed * 2.2);
      ctx.strokeStyle = palette.bolt;
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 1.8;
      for (let c = 0; c < 4; c++) {
        const a = (c * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(0, 0, r, a - 0.28, a + 0.28);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Flux Chain Lightning Lock-On Reticle
    if (coreStyle === "flux" && fluxLockTarget && gameState === STATE.PLAYING) {
      const t = fluxLockTarget;
      const r = (t.radius || 16) + 11;
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.rotate(-elapsed * 3.1);
      ctx.strokeStyle = palette.flux;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 5]);
      drawPolygonPath(4, r);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  function drawJaggedLightning(x1, y1, x2, y2, color, lineWidth, alpha, seed = 0) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 4) return;
    const nx = -dy / len;
    const ny = dx / len;
    const segs = Math.max(4, Math.min(12, Math.floor(len / 28)));

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const tracePath = () => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (let s = 1; s < segs; s++) {
        const t = s / segs;
        const jag = Math.sin(seed * 17.3 + s * 9.7 + elapsed * 48) * Math.min(16, len * 0.08);
        ctx.lineTo(x1 + dx * t + nx * jag, y1 + dy * t + ny * jag);
      }
      ctx.lineTo(x2, y2);
    };

    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.globalAlpha = alpha * 0.9;
    ctx.lineWidth = lineWidth * 1.9;
    tracePath();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = palette.playerCore;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = Math.max(1.2, lineWidth * 0.65);
    tracePath();
    ctx.stroke();
    ctx.restore();
  }

  function drawSolarAndFlux() {
    // 1. Solar Wake Burning Embers
    for (const em of solarEmbers) {
      const frac = clamp(em.life / Math.max(0.01, em.maxLife), 0, 1);
      ctx.save();
      ctx.translate(em.x, em.y);
      ctx.fillStyle = palette.solar;
      ctx.globalAlpha = frac * 0.2;
      ctx.beginPath();
      ctx.arc(0, 0, em.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = palette.solar;
      ctx.globalAlpha = frac * 0.55;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, em.radius * (0.65 + (1 - frac) * 0.35), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Solar Boomerang Chakrams
    for (const c of chakrams) {
      const returning = c.phase === "return";
      const supercharged = returning && c.recalled;
      if (c.trail && c.trail.length > 1) {
        ctx.save();
        for (let t = 1; t < c.trail.length; t++) {
          const p0 = c.trail[t - 1];
          const p1 = c.trail[t];
          const f = t / c.trail.length;
          ctx.strokeStyle = supercharged ? palette.playerCore : palette.solar;
          ctx.globalAlpha = f * (returning ? 0.62 : 0.42);
          ctx.lineWidth = f * c.radius * (returning ? 0.78 : 0.6);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.save();
      ctx.translate(c.x, c.y);
      if (returning) {
        ctx.strokeStyle = supercharged ? palette.playerCore : palette.solar;
        ctx.globalAlpha = supercharged ? 0.75 : 0.48;
        ctx.lineWidth = supercharged ? 2.4 : 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, c.radius * 1.24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.rotate(c.rot * (returning ? 1.35 : 1));
      ctx.shadowColor = palette.solar;
      ctx.shadowBlur = returning ? 20 : 14;
      ctx.fillStyle = palette.solar;
      drawCurvedStar5Path(c.radius * (returning ? 1.18 : 1.12));
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = palette.playerCore;
      ctx.lineWidth = returning ? 2.5 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, c.radius * 0.34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Corona Orbit Blades around player
    const haloLv = getLv("solar_halo");
    if (solarHaloTimer > 0 && haloLv > 0 && gameState === STATE.PLAYING) {
      const bladeCount = haloLv >= 2 ? 2 : 1;
      const orbitR = haloLv >= 2 ? 64 : 54;
      ctx.save();
      ctx.strokeStyle = palette.solar;
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(player.x, player.y, orbitR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      for (let b = 0; b < bladeCount; b++) {
        const a = solarHaloAngle + (b / bladeCount) * Math.PI * 2;
        const bx = player.x + Math.cos(a) * orbitR;
        const by = player.y + Math.sin(a) * orbitR;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(elapsed * 14);
        ctx.fillStyle = palette.solar;
        ctx.shadowColor = palette.solar;
        ctx.shadowBlur = 10;
        drawPolygonPath(4, 11);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = palette.playerCore;
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 4. Flux Static Field Nodes (+ Twin Node Tether)
    if (fluxNodes.length >= 2) {
      drawJaggedLightning(
        fluxNodes[0].x,
        fluxNodes[0].y,
        fluxNodes[1].x,
        fluxNodes[1].y,
        palette.flux,
        2.6,
        0.92,
        1.7
      );
    }
    for (const n of fluxNodes) {
      const frac = clamp(n.life / Math.max(0.01, n.maxLife), 0, 1);
      ctx.save();
      ctx.translate(n.x, n.y);
      ctx.strokeStyle = palette.flux;
      ctx.globalAlpha = frac * 0.22;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, n.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.rotate(elapsed * 3.5);
      ctx.globalAlpha = clamp(frac + 0.2, 0, 1);
      ctx.fillStyle = palette.flux;
      ctx.shadowColor = palette.flux;
      ctx.shadowBlur = 12;
      drawPolygonPath(4, 10);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = palette.playerCore;
      ctx.beginPath();
      ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Player Flux Chain Lightning Bolts
    for (const arc of fluxArcs) {
      const frac = clamp(arc.life / Math.max(0.01, arc.maxLife), 0, 1);
      drawJaggedLightning(arc.x1, arc.y1, arc.x2, arc.y2, arc.color, arc.width, frac, arc.seed);
    }

    // 6. Enemy Indigo Coil Electric Links
    for (const ea of enemyArcs) {
      if (ea.state === "warn") {
        ctx.save();
        ctx.strokeStyle = palette.flux;
        ctx.globalAlpha = 0.45 + 0.35 * Math.sin(elapsed * 32);
        ctx.lineWidth = 1.8;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.moveTo(ea.x1, ea.y1);
        ctx.lineTo(ea.x2, ea.y2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      } else {
        drawJaggedLightning(ea.x1, ea.y1, ea.x2, ea.y2, palette.flux, 3.0, 0.96, ea.seed || 2.1);
      }
    }
  }

  function drawBolts() {
    for (const b of bolts) {
      // Glowing curving contrail for Homing Missiles
      if (b.isMissile && b.trail && b.trail.length > 1) {
        ctx.save();
        for (let t = 1; t < b.trail.length; t++) {
          const p0 = b.trail[t - 1];
          const p1 = b.trail[t];
          const frac = t / b.trail.length;
          ctx.strokeStyle = b.color;
          ctx.globalAlpha = frac * 0.52;
          ctx.lineWidth = frac * 4.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      if (b.isChakram) {
        const sColor = b.color || palette.solar;
        ctx.rotate(b.rot || elapsed * 12);
        ctx.fillStyle = sColor;
        ctx.shadowColor = sColor;
        ctx.shadowBlur = 12;
        drawCurvedStar5Path(b.radius * 1.28);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = palette.playerCore;
        ctx.beginPath();
        ctx.arc(0, 0, b.radius * 0.34, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.isCrescent) {
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 14;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(-b.radius * 0.35, 0, b.radius, -1.05, 1.05);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = palette.playerCore;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-b.radius * 0.28, 0, b.radius, -0.85, 0.85);
        ctx.stroke();
      } else {
        ctx.shadowColor = b.color;
        ctx.shadowBlur = b.isMissile ? 16 : 12;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(b.radius * 2.1, 0);
        ctx.lineTo(-b.radius * 1.1, b.radius * 0.72);
        ctx.lineTo(-b.radius * 0.55, 0);
        ctx.lineTo(-b.radius * 1.1, -b.radius * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = palette.playerCore;
        ctx.beginPath();
        ctx.arc(1, 0, b.radius * 0.36, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawBoss() {
    if (boss) {
      // Apex Prime Dash / Striker Zoom afterimages
      if (boss.isFinal && boss.afterimages && boss.afterimages.length > 0) {
        for (const ai of boss.afterimages) {
          const a = clamp(ai.life / ai.maxLife, 0, 1);
          ctx.save();
          ctx.translate(ai.x, ai.y);
          ctx.rotate(ai.rot);
          ctx.globalAlpha = a * 0.35;
          ctx.fillStyle = ai.color;
          drawPolygonPath(4, boss.radius * 1.05);
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.save();
      ctx.translate(boss.x, boss.y);

      if (boss.spawnTimer > 0) {
        const t = boss.spawnTimer / 0.85;
        const spawnColor =
          boss.archetype === "sentinel"
            ? palette.sentinel
            : boss.archetype === "flux"
              ? palette.flux
              : boss.archetype === "nova"
                ? palette.splitter
                : boss.archetype === "striker"
                  ? palette.tether
                  : palette.mote;
        ctx.strokeStyle = spawnColor;
        ctx.globalAlpha = 0.85 - t * 0.4;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, boss.radius + t * 65, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else {
        // Unified Telegraph Overlays for all 5 Spectral Champion Bosses!
        const r = boss.radius;

        if (boss.charging && boss.primeMode) {
          const p = clamp(1 - boss.chargeTimer / Math.max(0.01, boss.chargeMax || 0.7), 0, 1);
          if (boss.primeMode === "nova") {
            const nr = 155;
            ctx.save();
            ctx.fillStyle = palette.splitter;
            ctx.globalAlpha = 0.06 + p * 0.14;
            ctx.beginPath();
            ctx.arc(0, 0, nr, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = palette.splitter;
            ctx.globalAlpha = 0.45 + p * 0.5;
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.arc(0, 0, nr, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.globalAlpha = 0.7 + p * 0.3;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.arc(0, 0, r + p * (nr - r), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          } else if (boss.primeMode === "cannon") {
            const shots = boss.hp <= boss.maxHp * 0.5 ? 7 : 5;
            const step = 0.17;
            const half = (shots - 1) / 2;
            ctx.save();
            ctx.strokeStyle = palette.lancer;
            ctx.globalAlpha = 0.25 + p * 0.5;
            ctx.lineWidth = 1.4 + p * 0.9;
            ctx.setLineDash([7, 7]);
            for (let i = 0; i < shots; i++) {
              const a = boss.aimAngle + (i - half) * step;
              ctx.beginPath();
              ctx.moveTo(Math.cos(a) * (r + 6), Math.sin(a) * (r + 6));
              ctx.lineTo(Math.cos(a) * 320, Math.sin(a) * 320);
              ctx.stroke();
            }
            ctx.setLineDash([]);
            ctx.restore();
          } else if (boss.primeMode === "sentinel" || boss.primeMode === "sentinel_volley") {
            ctx.save();
            ctx.strokeStyle = palette.sentinel;
            ctx.globalAlpha = 0.35 + p * 0.55;
            ctx.lineWidth = 2.4;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.arc(0, 0, 105, 0, Math.PI * 2);
            ctx.stroke();
            if (boss.primeMode === "sentinel_volley") {
              const shots = boss.hp <= boss.maxHp * 0.5 ? 5 : 3;
              const half = (shots - 1) / 2;
              for (let i = 0; i < shots; i++) {
                const a = boss.aimAngle + (i - half) * 0.24;
                ctx.beginPath();
                ctx.moveTo(Math.cos(a) * (r + 6), Math.sin(a) * (r + 6));
                ctx.lineTo(Math.cos(a) * 260, Math.sin(a) * 260);
                ctx.stroke();
              }
            }
            ctx.setLineDash([]);
            ctx.restore();
          } else if (boss.primeMode === "nova_spiral") {
            const shots = boss.hp <= boss.maxHp * 0.5 ? 9 : 7;
            const half = (shots - 1) / 2;
            ctx.save();
            ctx.strokeStyle = palette.splitter;
            ctx.globalAlpha = 0.28 + p * 0.52;
            ctx.lineWidth = 1.6 + p;
            ctx.setLineDash([7, 7]);
            for (let i = 0; i < shots; i++) {
              const a = boss.aimAngle + (i - half) * 0.16;
              ctx.beginPath();
              ctx.moveTo(Math.cos(a) * (r + 6), Math.sin(a) * (r + 6));
              ctx.lineTo(Math.cos(a) * 280, Math.sin(a) * 280);
              ctx.stroke();
            }
            ctx.setLineDash([]);
            ctx.restore();
          } else if (boss.primeMode === "flux_web") {
            const shots = boss.hp <= boss.maxHp * 0.5 ? 7 : 5;
            const half = (shots - 1) / 2;
            ctx.save();
            ctx.strokeStyle = palette.flux;
            ctx.globalAlpha = 0.3 + p * 0.55;
            ctx.lineWidth = 1.8 + p;
            ctx.setLineDash([6, 6]);
            for (let i = 0; i < shots; i++) {
              const a = boss.aimAngle + (i - half) * 0.2;
              ctx.beginPath();
              ctx.moveTo(Math.cos(a) * (r + 6), Math.sin(a) * (r + 6));
              ctx.lineTo(Math.cos(a) * 280, Math.sin(a) * 280);
              ctx.stroke();
            }
            ctx.setLineDash([]);
            ctx.restore();
          } else if (boss.primeMode === "striker_cross") {
            const enraged = boss.hp <= boss.maxHp * 0.5;
            const spread = enraged ? 0.26 : 0.34;
            const angles = [boss.aimAngle - spread, boss.aimAngle + spread];
            if (enraged) angles.push(boss.aimAngle);
            ctx.save();
            ctx.strokeStyle = palette.beamHot;
            for (const a of angles) {
              const endPt = clipRayToArena(boss.x, boss.y, Math.cos(a), Math.sin(a), Math.hypot(width, height), 0);
              ctx.globalAlpha = 0.08 + p * 0.14;
              ctx.lineWidth = 14;
              ctx.setLineDash([]);
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(endPt.x - boss.x, endPt.y - boss.y);
              ctx.stroke();

              ctx.globalAlpha = 0.55 + p * 0.45;
              ctx.lineWidth = 2 + p * 1.8;
              ctx.setLineDash([9, 7]);
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(endPt.x - boss.x, endPt.y - boss.y);
              ctx.stroke();
            }
            ctx.setLineDash([]);
            ctx.restore();
          } else if (boss.primeMode === "blade") {
            // Colossal cyan cleave arc telegraph aimed at player!
            const cleaveR = 178;
            const halfArc = 1.22;
            ctx.save();
            ctx.rotate(boss.aimAngle);
            ctx.fillStyle = palette.blade;
            ctx.globalAlpha = 0.08 + p * 0.16;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, cleaveR, -halfArc, halfArc);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = palette.blade;
            ctx.globalAlpha = 0.5 + p * 0.5;
            ctx.lineWidth = 2.2;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.arc(0, 0, cleaveR, -halfArc, halfArc);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
          } else if (boss.primeMode === "solar") {
            // Orange Solar Chakram spread telegraph
            const discs = boss.hp <= boss.maxHp * 0.5 ? 5 : 3;
            const step = 0.28;
            const half = (discs - 1) / 2;
            ctx.save();
            ctx.strokeStyle = palette.solar;
            ctx.globalAlpha = 0.35 + p * 0.55;
            ctx.lineWidth = 1.8 + p * 1.1;
            ctx.setLineDash([7, 6]);
            for (let i = 0; i < discs; i++) {
              const a = boss.aimAngle + (i - half) * step;
              ctx.beginPath();
              ctx.moveTo(Math.cos(a) * (r + 8), Math.sin(a) * (r + 8));
              ctx.lineTo(Math.cos(a) * 260, Math.sin(a) * 260);
              ctx.stroke();
            }
            ctx.setLineDash([]);
            ctx.restore();
          } else if (boss.primeMode === "flux") {
            // Indigo Flux Lightning cone telegraph
            const rays = boss.hp <= boss.maxHp * 0.5 ? 3 : 2;
            const spread = 0.42;
            const half = (rays - 1) / 2;
            ctx.save();
            ctx.strokeStyle = palette.flux;
            ctx.globalAlpha = 0.35 + p * 0.55;
            ctx.lineWidth = 2.0 + p * 1.2;
            ctx.setLineDash([6, 6]);
            for (let i = 0; i < rays; i++) {
              const a = boss.aimAngle + (i - half) * spread;
              ctx.beginPath();
              ctx.moveTo(Math.cos(a) * (r + 6), Math.sin(a) * (r + 6));
              ctx.lineTo(Math.cos(a) * 320, Math.sin(a) * 320);
              ctx.stroke();
            }
            ctx.setLineDash([]);
            ctx.restore();
          } else if (boss.primeMode === "striker") {
            const tColor = palette.beamHot;
            const dxL = boss.zipEndX - boss.x;
            const dyL = boss.zipEndY - boss.y;
            const lenL = Math.hypot(dxL, dyL) || 1;
            const nxL = -dyL / lenL;
            const nyL = dxL / lenL;
            const spread = (1 - p) * 28;
            ctx.save();
            ctx.strokeStyle = tColor;
            ctx.globalAlpha = 0.08 + p * 0.16;
            ctx.lineWidth = 18;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(dxL, dyL);
            ctx.stroke();

            ctx.globalAlpha = 0.55 + p * 0.45;
            ctx.lineWidth = 2 + p * 2;
            ctx.setLineDash([9, 7]);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(dxL, dyL);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.globalAlpha = 0.3 + p * 0.5;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(nxL * spread, nyL * spread);
            ctx.lineTo(dxL + nxL * spread, dyL + nyL * spread);
            ctx.moveTo(-nxL * spread, -nyL * spread);
            ctx.lineTo(dxL - nxL * spread, dyL - nyL * spread);
            ctx.stroke();
            ctx.restore();
          }
        }

        // Bespoke Colossal Boss Body matching each locked Spectral Ship!
        if (boss.archetype === "prime") {
          // Stage 25 Final Boss: APEX PRIME — Circular (∞-sided) 7-Color ROYGBIV Prism Crest
          const spectral = [
            palette.bolt,
            palette.blade,
            palette.solar,
            palette.construct,
            palette.flux,
            palette.splitter,
            palette.tether
          ];
          ctx.save();
          ctx.rotate(-boss.rot * 0.45);
          for (let s = 0; s < 7; s++) {
            const a0 = -Math.PI / 2 + (s / 7) * Math.PI * 2;
            const a1 = -Math.PI / 2 + ((s + 1) / 7) * Math.PI * 2;
            ctx.strokeStyle = spectral[s];
            ctx.globalAlpha = 0.78;
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.arc(0, 0, r * 1.32, a0, a1);
            ctx.stroke();
          }
          ctx.rotate(boss.rot * 0.25);
          ctx.strokeStyle = palette.playerCore;
          ctx.globalAlpha = 0.24;
          ctx.lineWidth = 1.4;
          ctx.setLineDash([12, 8]);
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.48, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          ctx.rotate(boss.zipTimer > 0 ? boss.aimAngle : boss.rot * 0.65);
          const pR = r * 1.14;
          ctx.shadowColor = boss.hitFlash > 0 ? palette.playerCore : palette.mote;
          ctx.shadowBlur = 24;

          if (boss.hitFlash > 0) {
            ctx.fillStyle = palette.playerCore;
            ctx.beginPath();
            ctx.arc(0, 0, pR, 0, Math.PI * 2);
            ctx.fill();
          } else {
            for (let s = 0; s < 7; s++) {
              const a0 = -Math.PI / 2 + (s / 7) * Math.PI * 2;
              const a1 = -Math.PI / 2 + ((s + 1) / 7) * Math.PI * 2;
              ctx.fillStyle = spectral[s];
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.arc(0, 0, pR, a0, a1);
              ctx.closePath();
              ctx.fill();
            }
          }

          ctx.shadowBlur = 0;
          ctx.strokeStyle = palette.playerCore;
          ctx.globalAlpha = 0.94;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(0, 0, pR, 0, Math.PI * 2);
          ctx.stroke();

          // Dark obsidian void center ringed in white to distinguish Boss from player Prime!
          ctx.fillStyle = palette.bg;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = palette.playerCore;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        } else {
          const bColor =
            boss.archetype === "sentinel"
              ? palette.sentinel
              : boss.archetype === "flux"
                ? palette.flux
                : boss.archetype === "nova"
                  ? palette.splitter
                  : palette.tether;
          const bodyColor = boss.hitFlash > 0 ? palette.playerCore : bColor;

          // Outer spectral tactical aura ring
          ctx.save();
          ctx.rotate(-boss.rot * 0.55);
          ctx.strokeStyle = bColor;
          ctx.globalAlpha = 0.52;
          ctx.lineWidth = 2.2;
          ctx.setLineDash([10, 8]);
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.32, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          ctx.shadowColor = bColor;
          ctx.shadowBlur = 20;
          ctx.fillStyle = bodyColor;

          if (boss.archetype === "sentinel") {
            // Stage 5: APEX SENTINEL — Colossal Green 6-Sided Armored Hexagon
            ctx.rotate(boss.rot * 0.55);
            drawPolygonPath(6, r * 1.12);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.strokeStyle = palette.bg;
            ctx.globalAlpha = 0.42;
            ctx.lineWidth = 3;
            drawPolygonPath(6, r * 0.68);
            ctx.stroke();
          } else if (boss.archetype === "flux") {
            // Stage 10: APEX FLUX — Colossal Blue 7-Sided Twin-Prong Coil w/ Center Tip
            ctx.rotate(boss.aimAngle);
            ctx.beginPath();
            ctx.moveTo(r * 1.26, -r * 0.72);
            ctx.lineTo(r * 0.16, -r * 0.26);
            ctx.lineTo(r * 0.62, 0);
            ctx.lineTo(r * 0.16, r * 0.26);
            ctx.lineTo(r * 1.26, r * 0.72);
            ctx.lineTo(-r * 0.92, r * 0.62);
            ctx.lineTo(-r * 0.92, -r * 0.62);
            ctx.closePath();
            ctx.fill();
          } else if (boss.archetype === "nova") {
            // Stage 15: APEX NOVA — Colossal Indigo 8-Point Concentric Octa-Star
            ctx.rotate(boss.rot * 0.7);
            drawPolygonPath(4, r * 1.14);
            ctx.fill();
            ctx.rotate(Math.PI / 4);
            drawPolygonPath(4, r * 0.98);
            ctx.fill();
          } else {
            // Stage 20: APEX STRIKER — Colossal Violet 9-Sided Winged Ultraviolet Lance
            ctx.rotate(boss.aimAngle);
            ctx.beginPath();
            ctx.moveTo(r * 1.42, 0);
            ctx.lineTo(r * 0.34, r * 0.34);
            ctx.lineTo(r * 0.12, r * 1.04);
            ctx.lineTo(-r * 0.46, r * 0.42);
            ctx.lineTo(-r * 1.06, r * 0.64);
            ctx.lineTo(-r * 1.06, -r * 0.64);
            ctx.lineTo(-r * 0.46, -r * 0.42);
            ctx.lineTo(r * 0.12, -r * 1.04);
            ctx.lineTo(r * 0.34, -r * 0.34);
            ctx.closePath();
            ctx.fill();
          }
        }

        ctx.restore();
      }
    }

    // Enemy Artillery Darts & Boss Projectiles
    for (const b of bossBullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      if (b.isChakram) {
        const sColor = b.color || palette.solar;
        ctx.rotate(b.rot || elapsed * 12);
        ctx.fillStyle = sColor;
        ctx.shadowColor = sColor;
        ctx.shadowBlur = 12;
        drawCurvedStar5Path(b.radius * 1.28);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = palette.playerCore;
        ctx.beginPath();
        ctx.arc(0, 0, b.radius * 0.34, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.isCrescent) {
        const cColor = b.color || palette.blade;
        ctx.rotate(Math.atan2(b.vy, b.vx));
        ctx.strokeStyle = cColor;
        ctx.shadowColor = cColor;
        ctx.shadowBlur = 12;
        ctx.lineWidth = 4.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(-b.radius * 0.35, 0, b.radius, -1.05, 1.05);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = palette.playerCore;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(-b.radius * 0.28, 0, b.radius, -0.85, 0.85);
        ctx.stroke();
      } else if (b.isDart) {
        const dartColor = b.color || palette.lancer;
        ctx.rotate(Math.atan2(b.vy, b.vx));
        ctx.fillStyle = dartColor;
        ctx.shadowColor = dartColor;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(b.radius * 2.0, 0);
        ctx.lineTo(-b.radius * 1.0, b.radius * 0.75);
        ctx.lineTo(-b.radius * 0.45, 0);
        ctx.lineTo(-b.radius * 1.0, -b.radius * 0.75);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = palette.playerCore;
        ctx.beginPath();
        ctx.arc(1, 0, b.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = b.color || palette.bossAccent;
        ctx.shadowColor = palette.boss;
        ctx.shadowBlur = 8;
        drawPolygonPath(4, b.radius);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawRedStrikerShip(x, y, angle, scale = 1, alpha = 1) {
    const r = 14;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = palette.beamHot;
    ctx.shadowColor = palette.beamHot;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(r * 1.42, 0);
    ctx.lineTo(r * 0.34, r * 0.34);
    ctx.lineTo(r * 0.12, r * 1.04);
    ctx.lineTo(-r * 0.46, r * 0.42);
    ctx.lineTo(-r * 1.06, r * 0.64);
    ctx.lineTo(-r * 1.06, -r * 0.64);
    ctx.lineTo(-r * 0.46, -r * 0.42);
    ctx.lineTo(r * 0.12, -r * 1.04);
    ctx.lineTo(r * 0.34, -r * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  function drawBeams() {
    for (const b of beams) {
      ctx.save();
      if (b.state === "warn") {
        const progress = 1 - b.timer / b.warnDuration;
        const blink = progress > 0.7 ? 0.6 + 0.4 * Math.sin(elapsed * 38) : 1;

        // Soft red danger lane ribbon so the beam path is immediately readable
        ctx.strokeStyle = palette.beamHot;
        ctx.globalAlpha = (0.06 + progress * 0.14) * blink;
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        ctx.strokeStyle = progress > 0.75 ? palette.beamHot : palette.beamWarn;
        ctx.globalAlpha = (0.55 + progress * 0.45) * blink;
        ctx.lineWidth = 1.8 + progress * 2.4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
        ctx.setLineDash([]);

        const nx = -(b.y2 - b.y1);
        const ny = b.x2 - b.x1;
        const len = Math.hypot(nx, ny) || 1;
        const spread = (1 - progress) * 30;
        const ux = (nx / len) * spread;
        const uy = (ny / len) * spread;
        ctx.globalAlpha = (0.3 + progress * 0.55) * blink;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(b.x1 + ux, b.y1 + uy);
        ctx.lineTo(b.x2 + ux, b.y2 + uy);
        ctx.moveTo(b.x1 - ux, b.y1 - uy);
        ctx.lineTo(b.x2 - ux, b.y2 - uy);
        ctx.stroke();

        // Red Striker Ship revving at the far arena edge ready to zoom across!
        const peekT = 0.036 + progress * 0.018;
        const jitter = progress > 0.6 ? (Math.random() - 0.5) * 3.5 : 0;
        const sx = b.x1 + (b.x2 - b.x1) * peekT + (nx / len) * jitter;
        const sy = b.y1 + (b.y2 - b.y1) * peekT + (ny / len) * jitter;
        ctx.restore();
        drawRedStrikerShip(sx, sy, b.angle, 0.92 + progress * 0.25, 0.6 + progress * 0.4);
        continue;
      } else {
        const isFading = b.state === "fade";
        const alpha = isFading ? clamp(b.timer / b.fadeDuration, 0, 1) : 1;
        const p = isFading ? 1 : b.zipProgress;
        const tipX = b.x1 + (b.x2 - b.x1) * p;
        const tipY = b.y1 + (b.y2 - b.y1) * p;

        ctx.lineCap = "round";
        ctx.strokeStyle = palette.beamHot;
        ctx.lineWidth = 16 * alpha;
        ctx.globalAlpha = alpha * 0.28;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.lineWidth = 7 * alpha;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        ctx.strokeStyle = palette.beamCore;
        ctx.lineWidth = 2.5 * alpha;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();
        ctx.restore();

        // Zooming Red Striker Ship painting the laser wake across the screen (Boss sweeps)
        if (!isFading && !b.noShipDraw && p < 1) {
          for (let g = 2; g >= 1; g--) {
            const gp = Math.max(0, p - g * 0.045);
            const gx = b.x1 + (b.x2 - b.x1) * gp;
            const gy = b.y1 + (b.y2 - b.y1) * gp;
            drawRedStrikerShip(gx, gy, b.angle, 1.05 - g * 0.08, 0.28 / g);
          }
          drawRedStrikerShip(tipX, tipY, b.angle, 1.15, 1);
        }
        continue;
      }
    }
  }

  function drawEnemies() {
    for (const e of enemies) {
      const color =
        e.stunTimer > 0
          ? palette.stunned
          : e.kind === "seeker"
            ? palette.seeker
            : e.kind === "lancer"
              ? palette.lancer
              : e.kind === "splitter"
                ? palette.splitter
                : e.kind === "sentinel"
                  ? palette.sentinel
                  : e.kind === "striker"
                    ? palette.tether
                    : e.kind === "spinner"
                      ? palette.solar
                      : e.kind === "coil"
                        ? palette.flux
                        : palette.mini;

      ctx.save();
      ctx.translate(e.x, e.y);

      if (e.spawnTimer > 0) {
        const t = e.spawnTimer / 0.55;
        ctx.strokeStyle = color;
        ctx.globalAlpha = clamp(1 - t * 0.6, 0.2, 0.85);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius + t * 26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius * (1 - t * 0.5), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      if (e.kind === "seeker" && e.slashWindup > 0 && e.stunTimer <= 0) {
        const p = clamp(1 - e.slashWindup / Math.max(0.01, e.slashWindupMax || 0.42), 0, 1);
        const sR = e.slashRange || 96;
        ctx.save();
        ctx.rotate(e.slashAngle);
        ctx.fillStyle = palette.seeker;
        ctx.globalAlpha = 0.08 + p * 0.16;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, sR, -1.05, 1.05);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = palette.seeker;
        ctx.globalAlpha = 0.45 + p * 0.55;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, sR, -1.05, 1.05);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      if (e.kind === "spinner" && e.phase === "windup" && e.stunTimer <= 0) {
        const p = clamp(1 - e.phaseTimer / Math.max(0.01, e.windupDuration || 0.65), 0, 1);
        ctx.save();
        ctx.strokeStyle = palette.solar;
        ctx.globalAlpha = 0.35 + p * 0.55;
        ctx.lineWidth = 1.6 + p;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, e.radius + 8 + (1 - p) * 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.rotate(e.aimAngle);
        ctx.beginPath();
        ctx.moveTo(e.radius + 4, 0);
        ctx.lineTo(e.radius + 78 * p + 18, 0);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      if (e.kind === "lancer" && e.phase === "aim" && e.stunTimer <= 0) {
        const charge = clamp(1 - e.phaseTimer / Math.max(0.01, e.aimDuration || 0.8), 0, 1);
        ctx.save();
        ctx.rotate(e.angle);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.28 + charge * 0.45;
        ctx.lineWidth = 1.2 + charge * 1.1;
        ctx.setLineDash([6, 7]);
        ctx.beginPath();
        ctx.moveTo(e.radius + 6, 0);
        ctx.lineTo(Math.min(480, Math.max(width, height) * 0.58), 0);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = palette.playerCore;
        ctx.globalAlpha = 0.45 + charge * 0.55;
        ctx.beginPath();
        ctx.arc(e.radius * 1.4, 0, 1.8 + charge * 3.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (e.kind === "splitter" && e.pulseCharge > 0 && e.stunTimer <= 0) {
        const progress = clamp(1 - e.pulseCharge / Math.max(0.01, e.pulseChargeMax || 0.95), 0, 1);
        const pr = e.pulseRadius || 88;
        ctx.save();
        ctx.fillStyle = palette.splitter;
        ctx.globalAlpha = 0.05 + progress * 0.12;
        ctx.beginPath();
        ctx.arc(0, 0, pr, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = palette.splitter;
        ctx.globalAlpha = 0.4 + progress * 0.5;
        ctx.lineWidth = 1.4 + progress * 1.1;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, pr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.globalAlpha = 0.65 + progress * 0.35;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius + progress * (pr - e.radius), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (e.kind === "striker" && e.phase === "charge" && e.stunTimer <= 0) {
        const progress = clamp(1 - e.phaseTimer / Math.max(0.01, e.chargeDuration || 1.4), 0, 1);
        const blink = progress > 0.7 ? 0.6 + 0.4 * Math.sin(elapsed * 38) : 1;
        const dxL = e.zipEndX - e.x;
        const dyL = e.zipEndY - e.y;
        const lenL = Math.hypot(dxL, dyL) || 1;
        const nxL = -dyL / lenL;
        const nyL = dxL / lenL;
        const spread = (1 - progress) * 24;

        ctx.save();
        // Soft red danger lane inside frame
        ctx.strokeStyle = palette.beamHot;
        ctx.globalAlpha = (0.06 + progress * 0.14) * blink;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(dxL, dyL);
        ctx.stroke();

        // Dotted laser aim line
        ctx.strokeStyle = progress > 0.72 ? palette.beamHot : palette.beamWarn;
        ctx.globalAlpha = (0.55 + progress * 0.45) * blink;
        ctx.lineWidth = 1.6 + progress * 2.0;
        ctx.setLineDash([8, 7]);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(dxL, dyL);
        ctx.stroke();
        ctx.setLineDash([]);

        // Converging guide rails
        ctx.globalAlpha = (0.28 + progress * 0.5) * blink;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(nxL * spread, nyL * spread);
        ctx.lineTo(dxL + nxL * spread, dyL + nyL * spread);
        ctx.moveTo(-nxL * spread, -nyL * spread);
        ctx.lineTo(dxL - nxL * spread, dyL - nyL * spread);
        ctx.stroke();

        // In-frame landing reticle diamond
        ctx.translate(dxL, dyL);
        ctx.rotate(e.angle);
        ctx.strokeStyle = palette.beamHot;
        ctx.globalAlpha = (0.65 + progress * 0.35) * blink;
        ctx.lineWidth = 1.6;
        drawPolygonPath(4, 7 + progress * 3);
        ctx.stroke();
        ctx.restore();
      }

      ctx.rotate(e.angle);

      if (e.kind === "seeker") {
        // Orange 4-sided Directional Diamond (no white core so player stands out!)
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(e.radius * 1.38, 0);
        ctx.lineTo(0, e.radius * 0.78);
        ctx.lineTo(-e.radius * 0.92, 0);
        ctx.lineTo(0, -e.radius * 0.78);
        ctx.closePath();
        ctx.fill();
      } else if (e.kind === "lancer") {
        // Red 3-sided Razor Delta
        ctx.fillStyle = color;
        drawCurvedTri3Path(e.radius);
        ctx.fill();
      } else if (e.kind === "splitter") {
        // Indigo 8-point Concentric Octa-Star
        ctx.fillStyle = color;
        drawPolygonPath(4, e.radius * 1.08);
        ctx.fill();
        ctx.rotate(Math.PI / 4);
        drawPolygonPath(4, e.radius * 0.94);
        ctx.fill();
      } else if (e.kind === "sentinel") {
        // Green 6-sided Armored Hexagon
        const pulse = 1 + Math.sin(elapsed * 6) * 0.07;
        ctx.scale(pulse, pulse);
        ctx.fillStyle = color;
        drawPolygonPath(6, e.radius * 1.05);
        ctx.fill();
      } else if (e.kind === "striker") {
        // Violet 9-sided Winged Lance
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = e.phase === "charge" ? 16 : 10;
        ctx.beginPath();
        ctx.moveTo(e.radius * 1.42, 0);
        ctx.lineTo(e.radius * 0.34, e.radius * 0.34);
        ctx.lineTo(e.radius * 0.12, e.radius * 1.04);
        ctx.lineTo(-e.radius * 0.46, e.radius * 0.42);
        ctx.lineTo(-e.radius * 1.06, e.radius * 0.64);
        ctx.lineTo(-e.radius * 1.06, -e.radius * 0.64);
        ctx.lineTo(-e.radius * 0.46, -e.radius * 0.42);
        ctx.lineTo(e.radius * 0.12, -e.radius * 1.04);
        ctx.lineTo(e.radius * 0.34, -e.radius * 0.34);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
      } else if (e.kind === "spinner") {
        // Yellow 5-Curved-Side Star
        ctx.rotate(-e.angle + (e.spin || elapsed * 4.5));
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = e.phase === "windup" ? 16 : 8;
        drawCurvedStar5Path(e.radius * 1.28);
        ctx.fill();
        ctx.shadowBlur = 0;
      } else if (e.kind === "coil") {
        // Blue 7-sided Twin-Prong Coil w/ Center Tip
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(e.radius * 1.26, -e.radius * 0.72);
        ctx.lineTo(e.radius * 0.16, -e.radius * 0.26);
        ctx.lineTo(e.radius * 0.62, 0);
        ctx.lineTo(e.radius * 0.16, e.radius * 0.26);
        ctx.lineTo(e.radius * 1.26, e.radius * 0.72);
        ctx.lineTo(-e.radius * 0.92, e.radius * 0.62);
        ctx.lineTo(-e.radius * 0.92, -e.radius * 0.62);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
      } else if (e.kind === "mini") {
        ctx.fillStyle = color;
        drawPolygonPath(3, e.radius * 1.15);
        ctx.fill();
      }

      if (e.stunTimer > 0) {
        ctx.globalAlpha = 0.8;
        ctx.strokeStyle = palette.stunned;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, e.radius + 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Elite Golden Halo & Diegetic Enemy Health Bar
      if (e.elite) {
        ctx.save();
        ctx.rotate(-e.angle + elapsed * 1.2);
        ctx.strokeStyle = e.hitFlash > 0 ? palette.playerCore : palette.mote;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 2;
        drawPolygonPath(4, e.radius + 7);
        ctx.stroke();
        ctx.restore();
      }

      if (e.maxHp > 0 && (e.hp < e.maxHp || e.tough || e.elite)) {
        ctx.save();
        ctx.rotate(-e.angle);
        const barW = Math.max(26, e.radius * 2.15);
        const barH = 4;
        const bx = -barW * 0.5;
        const by = e.radius + 9;
        const pct = clamp(e.hp / e.maxHp, 0, 1);

        ctx.fillStyle = currentTheme === "dark" ? "rgba(15, 23, 42, 0.78)" : "rgba(15, 23, 42, 0.22)";
        ctx.globalAlpha = 0.92;
        ctx.fillRect(bx, by, barW, barH);

        ctx.fillStyle = e.hitFlash > 0 ? palette.playerCore : e.elite ? palette.mote : color;
        ctx.globalAlpha = 0.96;
        ctx.fillRect(bx, by, barW * pct, barH);
        ctx.restore();
      }

      ctx.restore();
    }
  }

  function drawMotes() {
    const needsHeal = player.hp < player.maxHp;
    for (const m of motes) {
      ctx.save();
      ctx.translate(m.x, m.y);
      const fadeAlpha = m.life < 1.4
        ? clamp(m.life / 1.4, 0, 1) * (0.55 + 0.45 * Math.sin(elapsed * 22))
        : 1;
      // Independent gentle starlight twinkle per mote
      const twinkle = 0.5 + 0.5 * Math.sin(elapsed * 6.5 + m.rot * 2.3);
      const baseR = needsHeal ? 3.2 : 2.7;
      const r = baseR * (0.76 + twinkle * 0.42);
      const starAlpha = fadeAlpha * (0.55 + twinkle * 0.45);

      // Soft distant-star halo glow
      ctx.globalAlpha = starAlpha * (needsHeal ? 0.34 : 0.22);
      ctx.fillStyle = palette.moteOrb;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Delicate twinkling 4-point starlight cross-glint
      const glintLen = r * (1.8 + twinkle * 1.9);
      ctx.strokeStyle = currentTheme === "light" ? palette.moteRim : palette.moteOrb;
      ctx.globalAlpha = starAlpha * (0.28 + twinkle * 0.52);
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-glintLen, 0);
      ctx.lineTo(glintLen, 0);
      ctx.moveTo(0, -glintLen);
      ctx.lineTo(0, glintLen);
      ctx.stroke();

      // Crisp pinpoint white circle core
      ctx.globalAlpha = starAlpha;
      ctx.shadowColor = palette.moteOrb;
      ctx.shadowBlur = 4 + twinkle * 7;
      ctx.fillStyle = palette.moteOrb;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      if (currentTheme === "light") {
        ctx.shadowBlur = 0;
        ctx.strokeStyle = palette.moteRim;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawPlayer() {
    if (gameState === STATE.GAMEOVER || gameState === STATE.MENU) return;

    const styleColor =
      coreStyle === "cannon"
        ? palette.bolt
        : coreStyle === "construct"
          ? palette.construct
          : coreStyle === "pulse"
            ? palette.splitter
            : coreStyle === "tether"
              ? palette.tether
              : coreStyle === "solar"
                ? palette.solar
                : coreStyle === "flux"
                  ? palette.flux
                  : coreStyle === "prime"
                    ? palette.mote
                    : palette.blade;

    // Silk ribbon trail in the active class's spectral color
    if (player.trail.length > 1) {
      ctx.save();
      ctx.strokeStyle = styleColor;
      ctx.lineCap = "round";
      for (let i = 1; i < player.trail.length; i++) {
        const p0 = player.trail[i - 1];
        const p1 = player.trail[i];
        const t = i / player.trail.length;
        ctx.globalAlpha = t * (player.dashActive ? 0.65 : 0.32);
        ctx.lineWidth = t * (player.dashActive ? (coreStyle === "blade" ? 16 : 11) : 6.5);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Dash afterimages
    for (const a of player.afterimages) {
      const alpha = (a.life / a.maxLife) * 0.45;
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.angle);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = styleColor;
      drawPolygonPath(4, player.radius * (coreStyle === "blade" ? 1.32 : 1.08));
      ctx.fill();
      ctx.restore();
    }

    // Blink softly during post-hit invulnerability frames (not during Surge phase)
    if (
      player.invulnTimer > 0.2 &&
      !player.dashActive &&
      !isTetherSurging() &&
      Math.floor(elapsed * 22) % 2 === 0
    ) {
      return;
    }

    ctx.save();
    ctx.translate(player.x, player.y);

    // Diegetic Action Active / Charge / Cooldown / Ready Ring
    const ringR = player.radius + 11;
    if (canChargeStriker() && tetherCharging) {
      const chargeFrac = clamp(tetherChargeTime / Math.max(0.01, getTetherChargeMax()), 0, 1);
      ctx.strokeStyle = styleColor;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = chargeFrac >= 0.99 ? palette.playerCore : styleColor;
      ctx.globalAlpha = 0.96;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, -Math.PI / 2, -Math.PI / 2 + chargeFrac * Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (isTetherSurging()) {
      const remain =
        canChargeStriker() && tetherZip
          ? clamp(tetherZip.timer / Math.max(0.01, tetherZip.duration), 0, 1)
          : clamp(tetherActiveTimer / Math.max(0.01, tetherActiveMax), 0, 1);
      // Translucent phase shield aura while invulnerable during Surge
      ctx.fillStyle = styleColor;
      ctx.globalAlpha = 0.14;
      ctx.beginPath();
      ctx.arc(0, 0, ringR + 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = styleColor;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = 0.98;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, -Math.PI / 2, -Math.PI / 2 + remain * Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (coreStyle === "solar" && chakrams.length >= getSolarMaxChakrams()) {
      // Waiting to catch returning Chakram(s) before relaunching
      ctx.save();
      ctx.rotate(elapsed * 2.4);
      ctx.strokeStyle = styleColor;
      ctx.globalAlpha = 0.35 + Math.sin(elapsed * 10) * 0.14;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    } else if (player.dashCooldown > 0) {
      const progress = 1 - player.dashCooldown / Math.max(0.01, player.dashCooldownMax);
      ctx.strokeStyle = palette.cooldownRing;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = styleColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = styleColor;
      ctx.globalAlpha = 0.28 + player.readyFlash * 1.8;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, ringR + player.readyFlash * 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Phase Blade / Prime wide cleave aura while dashing
    if (player.dashActive && (coreStyle === "blade" || coreStyle === "prime")) {
      ctx.save();
      ctx.rotate(player.angle);
      ctx.strokeStyle = styleColor;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(4, 0, 26, -Math.PI * 0.55, Math.PI * 0.55);
      ctx.stroke();
      ctx.restore();
    }

    // Directional aim indicator tick
    const solarReady = coreStyle !== "solar" || chakrams.length < getSolarMaxChakrams();
    if (!player.dashActive && player.dashCooldown <= 0 && solarReady) {
      ctx.save();
      ctx.rotate(player.angle);
      ctx.fillStyle = styleColor;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.moveTo(ringR + 7, 0);
      ctx.lineTo(ringR + 1, -3.2);
      ctx.lineTo(ringR + 1, 3.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Subtle golden dashed aura when localhost invulnerability is active
    if (debugInvuln) {
      ctx.save();
      ctx.rotate(-elapsed * 1.6);
      ctx.strokeStyle = palette.mote;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, ringR + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Unique Geometric Ship Silhouette per Class
    ctx.shadowColor = styleColor;
    ctx.shadowBlur = player.dashActive ? 22 : 12;

    if (coreStyle === "cannon") {
      // Red 3-Sided Razor Delta + White Regular Triangle core
      ctx.rotate(player.angle);
      ctx.fillStyle = styleColor;
      drawCurvedTri3Path(player.radius);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = palette.playerCore;
      ctx.save();
      ctx.translate(player.radius * 0.04, 0);
      drawPolygonPath(3, player.radius * 0.36);
      ctx.fill();
      ctx.restore();
    } else if (coreStyle === "solar") {
      // Yellow 5-Curved-Side Star + White Regular Pentagon core
      ctx.rotate(player.spin * 0.9);
      ctx.fillStyle = styleColor;
      drawCurvedStar5Path(player.radius * 1.28);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = palette.playerCore;
      ctx.save();
      ctx.rotate(-Math.PI / 2);
      drawPolygonPath(5, player.radius * 0.36);
      ctx.fill();
      ctx.restore();
    } else if (coreStyle === "construct") {
      // Green 6-Sided Armored Hexagon + White Regular Hexagon core
      ctx.rotate(player.spin * 0.5);
      ctx.fillStyle = styleColor;
      drawPolygonPath(6, player.radius * 1.06);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = palette.playerCore;
      drawPolygonPath(6, player.radius * 0.44);
      ctx.fill();
    } else if (coreStyle === "flux") {
      // Blue 7-Sided Twin-Prong Coil w/ Center Tip + White Regular Heptagon core
      ctx.rotate(player.angle);
      ctx.fillStyle = styleColor;
      ctx.beginPath();
      ctx.moveTo(player.radius * 1.26, -player.radius * 0.72);
      ctx.lineTo(player.radius * 0.16, -player.radius * 0.26);
      ctx.lineTo(player.radius * 0.62, 0);
      ctx.lineTo(player.radius * 0.16, player.radius * 0.26);
      ctx.lineTo(player.radius * 1.26, player.radius * 0.72);
      ctx.lineTo(-player.radius * 0.92, player.radius * 0.62);
      ctx.lineTo(-player.radius * 0.92, -player.radius * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = palette.playerCore;
      ctx.save();
      ctx.translate(-player.radius * 0.26, 0);
      drawPolygonPath(7, player.radius * 0.32);
      ctx.fill();
      ctx.restore();
    } else if (coreStyle === "pulse") {
      // Indigo 8-Point Concentric Octa-Star + White Regular Octagon core
      ctx.rotate(player.spin * 0.7);
      ctx.fillStyle = styleColor;
      drawPolygonPath(4, player.radius * 1.06);
      ctx.fill();
      ctx.rotate(Math.PI / 4);
      drawPolygonPath(4, player.radius * 0.92);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = palette.playerCore;
      ctx.save();
      ctx.rotate(Math.PI / 8);
      drawPolygonPath(8, player.radius * 0.38);
      ctx.fill();
      ctx.restore();
    } else if (coreStyle === "tether") {
      // Violet 9-Sided Winged Ultraviolet Lance + White Regular Nonagon core
      ctx.rotate(player.angle);
      ctx.fillStyle = styleColor;
      ctx.beginPath();
      ctx.moveTo(player.radius * 1.42, 0);
      ctx.lineTo(player.radius * 0.34, player.radius * 0.34);
      ctx.lineTo(player.radius * 0.12, player.radius * 1.04);
      ctx.lineTo(-player.radius * 0.46, player.radius * 0.42);
      ctx.lineTo(-player.radius * 1.06, player.radius * 0.64);
      ctx.lineTo(-player.radius * 1.06, -player.radius * 0.64);
      ctx.lineTo(-player.radius * 0.46, -player.radius * 0.42);
      ctx.lineTo(player.radius * 0.12, -player.radius * 1.04);
      ctx.lineTo(player.radius * 0.34, -player.radius * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = palette.playerCore;
      ctx.save();
      ctx.translate(-player.radius * 0.14, 0);
      drawPolygonPath(9, player.radius * 0.32);
      ctx.fill();
      ctx.restore();
    } else if (coreStyle === "prime") {
      // Prime Circular (∞-Sided) 7-Color ROYGBIV Spectral Prism + White Circle core
      const r = player.radius;
      const spectral = [
        palette.bolt,
        palette.blade,
        palette.solar,
        palette.construct,
        palette.flux,
        palette.splitter,
        palette.tether
      ];

      ctx.rotate(player.dashActive || tetherZip ? player.angle : player.spin * 0.52);
      if (player.dashActive || tetherZip) ctx.scale(1.2, 0.86);

      const pR = r * 1.18;
      for (let s = 0; s < 7; s++) {
        const a0 = -Math.PI / 2 + (s / 7) * Math.PI * 2;
        const a1 = -Math.PI / 2 + ((s + 1) / 7) * Math.PI * 2;
        ctx.fillStyle = spectral[s];
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, pR, a0, a1);
        ctx.closePath();
        ctx.fill();
      }

      // Crisp white circular glass prism rim
      ctx.shadowBlur = 0;
      ctx.strokeStyle = palette.playerCore;
      ctx.globalAlpha = 0.94;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, pR, 0, Math.PI * 2);
      ctx.stroke();

      // Pure white circular core (∞-gon)
      ctx.globalAlpha = 1;
      ctx.fillStyle = palette.playerCore;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Orange BLADE: 4-Sided Directional Diamond + Diamond-oriented Regular Square core
      ctx.rotate(player.angle);
      if (player.dashActive) ctx.scale(1.24, 0.84);
      ctx.fillStyle = styleColor;
      ctx.beginPath();
      ctx.moveTo(player.radius * 1.38, 0);
      ctx.lineTo(0, player.radius * 0.78);
      ctx.lineTo(-player.radius * 0.92, 0);
      ctx.lineTo(0, -player.radius * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = palette.playerCore;
      ctx.save();
      ctx.translate(player.radius * 0.06, 0);
      drawPolygonPath(4, player.radius * 0.38);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawVfx() {
    // Plasma Slash Arcs (Blade, Prime, Seeker, and Apex Prime cleaves)
    for (const sa of slashArcs) {
      const frac = clamp(sa.life / Math.max(0.01, sa.maxLife), 0, 1);
      const sweepR = sa.radius * (0.86 + (1 - frac) * 0.16);
      ctx.save();
      ctx.translate(sa.x, sa.y);
      ctx.rotate(sa.angle);
      ctx.lineCap = "round";

      // Soft translucent plasma sweep fill
      ctx.fillStyle = sa.color;
      ctx.globalAlpha = frac * 0.22;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, sweepR, -sa.halfArc, sa.halfArc);
      ctx.closePath();
      ctx.fill();

      // Outer glowing crescent rim
      ctx.strokeStyle = sa.color;
      ctx.shadowColor = sa.color;
      ctx.shadowBlur = 14;
      ctx.globalAlpha = frac * 0.95;
      ctx.lineWidth = 10 * frac;
      ctx.beginPath();
      ctx.arc(0, 0, sweepR, -sa.halfArc, sa.halfArc);
      ctx.stroke();

      // Crisp white leading edge
      ctx.shadowBlur = 0;
      ctx.strokeStyle = palette.playerCore;
      ctx.globalAlpha = frac;
      ctx.lineWidth = 3 * frac;
      ctx.beginPath();
      ctx.arc(0, 0, sweepR, -sa.halfArc * 0.88, sa.halfArc * 0.88);
      ctx.stroke();
      ctx.restore();
    }

    for (const r of rings) {
      ctx.save();
      ctx.globalAlpha = clamp(r.life, 0, 1);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth * clamp(r.life, 0.2, 1);
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.shape === "spark") {
        ctx.fillRect(-p.size * 1.4, -1, p.size * 2.8, 2);
      } else if (p.shape === "diamond") {
        drawPolygonPath(4, p.size);
        ctx.fill();
      } else {
        drawPolygonPath(3, p.size);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const f of floaters) {
      const alpha = clamp(f.life, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${Math.round(13 * f.scale)}px "Inter", -apple-system, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    if (flashAlpha > 0.005) {
      ctx.save();
      ctx.globalAlpha = flashAlpha;
      ctx.fillStyle = flashColor;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }

  function drawTouchControls() {
    // Dedicated bottom control deck renders the thumbstick outside the playable arena
  }

  // ---------- Main Animation Loop ----------
  let lastTime = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    const rawDt = (now - lastTime) / 1000;
    lastTime = now;
    const dt = Math.min(rawDt, 0.05);

    if (unlockToastTimer > 0) {
      unlockToastTimer -= dt;
      if (unlockToastTimer <= 0 && unlockToastEl) {
        unlockToastEl.hidden = true;
      }
    }

    if (gameState === STATE.MENU) {
      updateAttract(dt);
    } else if (gameState === STATE.PLAYING) {
      updatePlaying(dt);
    } else if (gameState === STATE.STAGE_CLEAR) {
      updateStageClear(dt);
    } else if (gameState === STATE.GAMEOVER) {
      updateParticlesAndVfx(dt);
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);
    drawBackgroundGrid();

    if (gameState === STATE.MENU) {
      drawAttract();
    } else {
      drawBeams();
      drawConstructs();
      drawMotes();
      drawBolts();
      drawSolarAndFlux();
      drawEnemies();
      drawBoss();
      drawPlayer();
      drawVfx();
    }

    ctx.restore();
    drawTouchControls();
  }

  requestAnimationFrame(frame);

  // ---------- Event Listeners ----------
  canvas.addEventListener("mousemove", (e) => {
    if (performance.now() - lastTouchTime < 600) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = (e.clientX - rect.left) / worldScale;
    pointer.y = (e.clientY - rect.top) / worldScale;
    pointer.active = true;
    inputMode = "mouse";
  });

  canvas.addEventListener("mousedown", (e) => {
    if (e.button !== 0 || performance.now() - lastTouchTime < 600) return;
    audio.unlock();
    const rect = canvas.getBoundingClientRect();
    pointer.x = (e.clientX - rect.left) / worldScale;
    pointer.y = (e.clientY - rect.top) / worldScale;
    pointer.active = true;
    inputMode = "mouse";
    if (gameState === STATE.PLAYING) {
      actionHeld = true;
      requestDash();
    }
  });

  window.addEventListener("mouseup", (e) => {
    if (e.button !== 0 || performance.now() - lastTouchTime < 600) return;
    if (actionHeld || tetherCharging || primeHolding) {
      releaseAction();
    }
  });

  window.addEventListener("blur", () => {
    if (actionHeld || tetherCharging || primeHolding) {
      releaseAction();
    }
  });

  function updateJoystickFromPoint(x, y, boundsW, boundsH) {
    const maxR = joystick.maxRadius;
    const padX = Math.min(44, boundsW * 0.35);
    const padY = Math.min(44, boundsH * 0.42);
    const dx = x - joystick.originX;
    const dy = y - joystick.originY;
    const dist = Math.hypot(dx, dy);

    if (dist > maxR) {
      const pull = dist - maxR;
      const ux = dx / dist;
      const uy = dy / dist;
      joystick.originX = clamp(joystick.originX + ux * pull, padX, Math.max(padX, boundsW - padX));
      joystick.originY = clamp(joystick.originY + uy * pull, padY, Math.max(padY, boundsH - padY));
    }

    const rdx = x - joystick.originX;
    const rdy = y - joystick.originY;
    const rdist = Math.hypot(rdx, rdy);
    const clampedDist = Math.min(rdist, maxR);

    if (rdist > 0.001) {
      joystick.nx = rdx / rdist;
      joystick.ny = rdy / rdist;
    } else {
      joystick.nx = 0;
      joystick.ny = 0;
    }

    joystick.knobX = joystick.originX + joystick.nx * clampedDist;
    joystick.knobY = joystick.originY + joystick.ny * clampedDist;

    if (rdist <= joystick.deadzone) {
      joystick.mag = 0;
    } else {
      joystick.mag = clamp(
        (rdist - joystick.deadzone) / (maxR - joystick.deadzone),
        0,
        1
      );
    }

    if (mobileStickBaseEl) {
      mobileStickBaseEl.style.left = `${joystick.originX}px`;
      mobileStickBaseEl.style.top = `${joystick.originY}px`;
    }
    if (mobileStickKnobEl) {
      const offX = joystick.nx * clampedDist;
      const offY = joystick.ny * clampedDist;
      mobileStickKnobEl.style.left = `calc(50% + ${offX.toFixed(1)}px)`;
      mobileStickKnobEl.style.top = `calc(50% + ${offY.toFixed(1)}px)`;
    }
  }

  // Dedicated bottom control deck thumbstick (never obstructs playable arena!)
  if (mobileStickZoneEl) {
    mobileStickZoneEl.addEventListener(
      "touchstart",
      (e) => {
        e.preventDefault();
        lastTouchTime = performance.now();
        isTouchDevice = true;
        inputMode = "touch";
        audio.unlock();

        const rect = mobileStickZoneEl.getBoundingClientRect();
        const touches = e.changedTouches ? Array.from(e.changedTouches) : [];
        for (const touch of touches) {
          if (joystick.touchId === null) {
            const tx = touch.clientX - rect.left;
            const ty = touch.clientY - rect.top;
            const padX = Math.min(44, rect.width * 0.35);
            const padY = Math.min(44, rect.height * 0.42);
            joystick.touchId = touch.identifier;
            joystick.active = true;
            joystick.maxRadius = Math.min(44, Math.max(32, rect.height * 0.34));
            joystick.originX = clamp(tx, padX, Math.max(padX, rect.width - padX));
            joystick.originY = clamp(ty, padY, Math.max(padY, rect.height - padY));
            joystick.knobX = joystick.originX;
            joystick.knobY = joystick.originY;
            joystick.nx = 0;
            joystick.ny = 0;
            joystick.mag = 0;
            mobileStickZoneEl.classList.add("active");
            updateJoystickFromPoint(tx, ty, rect.width, rect.height);
          }
        }
      },
      { passive: false }
    );

    mobileStickZoneEl.addEventListener(
      "touchmove",
      (e) => {
        e.preventDefault();
        lastTouchTime = performance.now();
        const rect = mobileStickZoneEl.getBoundingClientRect();
        const touches = e.changedTouches ? Array.from(e.changedTouches) : [];
        for (const touch of touches) {
          if (touch.identifier === joystick.touchId) {
            updateJoystickFromPoint(
              touch.clientX - rect.left,
              touch.clientY - rect.top,
              rect.width,
              rect.height
            );
          }
        }
      },
      { passive: false }
    );

    const releaseStickTouch = (e) => {
      lastTouchTime = performance.now();
      const touches = e.changedTouches ? Array.from(e.changedTouches) : [];
      for (const touch of touches) {
        if (touch.identifier === joystick.touchId) {
          resetJoystick();
        }
      }
    };
    mobileStickZoneEl.addEventListener("touchend", releaseStickTouch);
    mobileStickZoneEl.addEventListener("touchcancel", releaseStickTouch);
  }

  // If a touch device touches the arena before the control deck appeared, surface the deck cleanly
  canvas.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      lastTouchTime = performance.now();
      isTouchDevice = true;
      inputMode = "touch";
      audio.unlock();
      if (gameState === STATE.PLAYING && mobileControlsEl && mobileControlsEl.hidden) {
        syncMobileControlsVisibility();
      }
    },
    { passive: false }
  );

  mobileDashBtn.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      lastTouchTime = performance.now();
      isTouchDevice = true;
      inputMode = "touch";
      actionHeld = true;
      requestDash();
    },
    { passive: false }
  );
  mobileDashBtn.addEventListener("touchend", (e) => {
    e.preventDefault();
    e.stopPropagation();
    lastTouchTime = performance.now();
    releaseAction();
  });
  mobileDashBtn.addEventListener("touchcancel", (e) => {
    e.stopPropagation();
    releaseAction();
  });
  mobileDashBtn.addEventListener("mousedown", (e) => {
    e.stopPropagation();
    if (performance.now() - lastTouchTime < 600) return;
    actionHeld = true;
    requestDash();
  });

  // Upgrade draft clicks
  upgradeCardsEl.addEventListener("click", (e) => {
    const card = e.target.closest(".upgrade-card");
    if (!card) return;
    const idx = parseInt(card.dataset.draftIdx, 10);
    if (Number.isFinite(idx)) selectDraftOption(idx);
  });

  // Keyboard controls
  window.addEventListener("keydown", (e) => {
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }

    if (gameState === STATE.UPGRADING) {
      if (e.code === "Digit1") selectDraftOption(0);
      else if (e.code === "Digit2") selectDraftOption(1);
      else if (e.code === "Digit3") selectDraftOption(2);
      return;
    }

    if (
      ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
        e.code
      )
    ) {
      keys.add(e.code);
      inputMode = "keyboard";
    }

    if (e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight") {
      if (gameState === STATE.MENU || gameState === STATE.GAMEOVER) {
        startGame();
      } else if (gameState === STATE.PLAYING && !e.repeat) {
        actionHeld = true;
        requestDash();
      }
    } else if (e.code === "KeyR" && (gameState === STATE.GAMEOVER || gameState === STATE.PAUSED)) {
      startGame();
    } else if (e.code === "KeyP" || e.code === "Escape") {
      if (gameState === STATE.PLAYING) pauseGame();
      else if (gameState === STATE.PAUSED) resumeGame();
    } else if (e.code === "KeyM") {
      audio.toggleMute();
      syncMuteUI();
    } else if (e.code === "KeyT") {
      applyTheme(currentTheme === "dark" ? "light" : "dark");
    } else if (IS_LOCALHOST && e.code === "KeyI") {
      debugInvuln = !debugInvuln;
      syncInvulnUI();
      if (gameState === STATE.PLAYING) {
        addFloater(
          player.x,
          player.y - 26,
          debugInvuln ? "INVULN ON" : "INVULN OFF",
          palette.mote,
          0.95
        );
      }
    } else if (IS_LOCALHOST && e.code === "KeyU") {
      debugUnlockAll = !debugUnlockAll;
      syncUnlockAllUI();
      renderClassSelector();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
    if (e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight") {
      if (actionHeld || tetherCharging || primeHolding) {
        releaseAction();
      }
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && gameState === STATE.PLAYING) {
      pauseGame();
    }
  });

  if (classGridEl) {
    classGridEl.addEventListener("click", (e) => {
      e.stopPropagation();
      const btn = e.target.closest(".class-card");
      if (!btn) return;
      const cid = btn.dataset.classId;
      if (!cid || !isClassUnlocked(cid)) return;
      coreStyle = cid;
      saveSelectedClass(cid);
      audio.unlock();
      audio.playUiPing();
      renderClassSelector();
    });
  }

  playBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    startGame();
  });

  startOverlay.addEventListener("click", (e) => {
    if (e.target === startOverlay) startGame();
  });

  if (unlockAllBtn) {
    unlockAllBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!IS_LOCALHOST) return;
      debugUnlockAll = !debugUnlockAll;
      syncUnlockAllUI();
      renderClassSelector();
    });
  }

  if (invulnBtn) {
    invulnBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!IS_LOCALHOST) return;
      debugInvuln = !debugInvuln;
      syncInvulnUI();
      if (gameState === STATE.PLAYING) {
        addFloater(
          player.x,
          player.y - 26,
          debugInvuln ? "INVULN ON" : "INVULN OFF",
          palette.mote,
          0.95
        );
      }
    });
  }

  pauseBtn.addEventListener("click", () => {
    if (gameState === STATE.PLAYING) pauseGame();
    else if (gameState === STATE.PAUSED) resumeGame();
  });

  resumeBtn.addEventListener("click", resumeGame);
  restartFromPauseBtn.addEventListener("click", startGame);
  if (changeClassPauseBtn) changeClassPauseBtn.addEventListener("click", returnToClassSelect);
  retryBtn.addEventListener("click", startGame);
  if (changeClassOverBtn) changeClassOverBtn.addEventListener("click", returnToClassSelect);

  themeBtn.addEventListener("click", () => {
    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });

  muteBtn.addEventListener("click", () => {
    audio.toggleMute();
    syncMuteUI();
  });

  shareBtn.addEventListener("click", async () => {
    const styleLabel = coreStyle ? ` (${getStyleName()})` : "";
    const prefix = runVictory ? "★ VICTORY · " : "";
    const summary = `◆ PRISM WARS — ${prefix}Stage ${stage}/${MAX_STAGE}${styleLabel} | ${formatNumber(score)} pts | ×${maxCombo} Chain | ${shatteredCount} Shattered`;
    try {
      await navigator.clipboard.writeText(summary);
      shareBtn.textContent = "COPIED!";
      setTimeout(() => {
        shareBtn.textContent = "COPY SCORE";
      }, 1800);
    } catch {
      window.prompt("Copy your score:", summary);
    }
  });
})();
