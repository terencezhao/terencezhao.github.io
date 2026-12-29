/* ==========================================================================
   PRISM DASH — Core Game Engine
   Sleek modern geometric reflex arcade game (Zero dependencies)
   ========================================================================== */

(function () {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // UI elements
  const scoreValueEl = document.getElementById("scoreValue");
  const bestValueEl = document.getElementById("bestValue");
  const comboHudEl = document.getElementById("comboHud");
  const comboMultEl = document.getElementById("comboMult");
  const comboLabelEl = document.getElementById("comboLabel");
  const comboBarEl = document.getElementById("comboBar");
  const pauseBtn = document.getElementById("pauseBtn");
  const themeBtn = document.getElementById("themeBtn");
  const themeIconDark = document.getElementById("themeIconDark");
  const themeIconLight = document.getElementById("themeIconLight");
  const muteBtn = document.getElementById("muteBtn");
  const soundOnIcon = document.getElementById("soundOnIcon");
  const soundOffIcon = document.getElementById("soundOffIcon");
  const startOverlay = document.getElementById("startOverlay");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const playBtn = document.getElementById("playBtn");
  const resumeBtn = document.getElementById("resumeBtn");
  const restartFromPauseBtn = document.getElementById("restartFromPauseBtn");
  const retryBtn = document.getElementById("retryBtn");
  const shareBtn = document.getElementById("shareBtn");
  const newBestBadge = document.getElementById("newBestBadge");
  const finalScoreEl = document.getElementById("finalScore");
  const bestCompareEl = document.getElementById("bestCompare");
  const statMaxChainEl = document.getElementById("statMaxChain");
  const statShatteredEl = document.getElementById("statShattered");
  const statGrazesEl = document.getElementById("statGrazes");
  const statTimeEl = document.getElementById("statTime");
  const mobileDashBtn = document.getElementById("mobileDashBtn");
  const mobileDashRing = document.getElementById("mobileDashRing");
  const liveTip = document.getElementById("liveTip");
  const DASH_RING_CIRCUMFERENCE = 251.33;

  const audio = window.PrismAudio;
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Theme palettes for canvas rendering
  const PALETTES = {
    dark: {
      bg: "#0b0e14",
      gridDot: "rgba(148, 163, 184, 0.16)",
      gridLine: "rgba(148, 163, 184, 0.04)",
      player: "#38bdf8",
      playerCore: "#f8fafc",
      playerTrail: "56, 189, 248",
      cooldownRing: "rgba(148, 163, 184, 0.25)",
      seeker: "#fb7185",
      lancer: "#fbbf24",
      splitter: "#a78bfa",
      mini: "#c4b5fd",
      sentinel: "#2dd4bf",
      beamWarn: "rgba(251, 113, 133, 0.45)",
      beamHot: "#f43f5e",
      beamCore: "#fff1f2",
      mote: "#fbbf24",
      graze: "#38bdf8",
      text: "#f8fafc",
      stunned: "#7dd3fc"
    },
    light: {
      bg: "#f6f5f0",
      gridDot: "rgba(15, 23, 42, 0.14)",
      gridLine: "rgba(15, 23, 42, 0.04)",
      player: "#0284c7",
      playerCore: "#ffffff",
      playerTrail: "2, 132, 199",
      cooldownRing: "rgba(15, 23, 42, 0.18)",
      seeker: "#e11d48",
      lancer: "#d97706",
      splitter: "#7c3aed",
      mini: "#8b5cf6",
      sentinel: "#0d9488",
      beamWarn: "rgba(225, 29, 72, 0.35)",
      beamHot: "#e11d48",
      beamCore: "#ffffff",
      mote: "#d97706",
      graze: "#0284c7",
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
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Persistent best score
  let bestScore = loadBestScore();
  bestValueEl.textContent = formatNumber(bestScore);

  // Game state
  const STATE = {
    MENU: "menu",
    PLAYING: "playing",
    PAUSED: "paused",
    GAMEOVER: "gameover"
  };

  let gameState = STATE.MENU;
  let score = 0;
  let displayScore = 0;
  let elapsed = 0;
  let combo = 1;
  let maxCombo = 1;
  let comboTimer = 0;
  const COMBO_DURATION = 4.2;
  const MAX_COMBO = 12;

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
  let inputMode = isTouchDevice ? "touch" : "mouse"; // 'mouse' | 'keyboard' | 'touch'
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
  let tipDismissed = false;

  // Entities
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
    dashActive: false,
    dashTimer: 0,
    dashDuration: 0.135,
    dashDirX: 1,
    dashDirY: 0,
    dashSpeed: 1820,
    dashCooldown: 0,
    dashCooldownMax: 0.88,
    dashHitCount: 0,
    invulnTimer: 0,
    readyFlash: 0,
    trail: [],
    afterimages: []
  };

  let enemies = [];
  let beams = [];
  let motes = [];
  let particles = [];
  let rings = [];
  let floaters = [];
  let ripples = [];
  let attractShapes = [];

  // ---------- Storage & Theme Helpers ----------
  function loadBestScore() {
    try {
      const val = parseInt(localStorage.getItem("prism_dash_best") || "0", 10);
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch {
      return 0;
    }
  }

  function saveBestScore(val) {
    try {
      localStorage.setItem("prism_dash_best", String(Math.floor(val)));
    } catch {
      // ignore in restricted contexts
    }
  }

  function loadTheme() {
    try {
      const saved = localStorage.getItem("theme") || localStorage.getItem("prism_dash_theme");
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
      localStorage.setItem("prism_dash_theme", theme);
    } catch {
      // ignore
    }
  }

  function syncMuteUI() {
    soundOnIcon.hidden = audio.muted;
    soundOffIcon.hidden = !audio.muted;
  }
  syncMuteUI();

  function formatNumber(n) {
    return Math.floor(n).toLocaleString("en-US");
  }

  // ---------- Resize & Attract Mode ----------
  function resize() {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    player.x = clamp(player.x, 24, width - 24);
    player.y = clamp(player.y, 24, height - 24);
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
    ripples.push({
      x,
      y,
      color,
      radius: 10,
      maxRadius,
      strength,
      life: 1
    });
  }

  function addRing(x, y, color, maxRadius = 60, lineWidth = 2.5) {
    rings.push({
      x,
      y,
      color,
      radius: 8,
      maxRadius,
      lineWidth,
      life: 1
    });
  }

  function addFloater(x, y, text, color, scale = 1) {
    floaters.push({
      x,
      y,
      vy: -54,
      text,
      color,
      scale,
      life: 1
    });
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
    comboTimer = COMBO_DURATION;
    comboLabelEl.textContent = label;
    comboHudEl.hidden = false;
    comboHudEl.classList.remove("pop");
    void comboHudEl.offsetWidth;
    comboHudEl.classList.add("pop");
    updateComboUI();
  }

  function refreshComboTimer(bonus = 1.6) {
    if (combo > 1) {
      comboTimer = Math.min(COMBO_DURATION, comboTimer + bonus);
    }
  }

  function updateComboUI() {
    comboMultEl.textContent = `×${combo}`;
    comboMultEl.classList.toggle("hot", combo >= 5 && combo < 9);
    comboMultEl.classList.toggle("blazing", combo >= 9);
    const pct = combo > 1 ? clamp((comboTimer / COMBO_DURATION) * 100, 0, 100) : 0;
    comboBarEl.style.width = pct + "%";
    if (combo <= 1 && comboTimer <= 0) {
      comboHudEl.hidden = true;
    }
  }

  // ---------- Spawning Logic ----------
  function pickSafeSpawnPos(minDist = 200) {
    const margin = 44;
    for (let attempt = 0; attempt < 20; attempt++) {
      const x = margin + Math.random() * Math.max(40, width - margin * 2);
      const y = margin + Math.random() * Math.max(40, height - margin * 2);
      if (distSq(x, y, player.x, player.y) >= minDist * minDist) {
        return { x, y };
      }
    }
    // Fallback opposite quadrant
    return {
      x: player.x < width / 2 ? width - 64 : 64,
      y: player.y < height / 2 ? height - 64 : 64
    };
  }

  function spawnEnemy(kind, customPos = null) {
    const pos = customPos || pickSafeSpawnPos(210);
    const diff = Math.min(1, elapsed / 75);

    if (kind === "seeker") {
      enemies.push({
        kind: "seeker",
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        angle: Math.atan2(player.y - pos.y, player.x - pos.x),
        radius: 14,
        speed: 155 + diff * 105,
        turnRate: 3.1 + diff * 1.3,
        spawnTimer: 0.55,
        stunTimer: 0,
        grazeCd: 0,
        points: 100
      });
    } else if (kind === "lancer") {
      const angle = Math.atan2(player.y - pos.y, player.x - pos.x);
      enemies.push({
        kind: "lancer",
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        angle,
        radius: 13,
        phase: "aim", // 'aim' -> 'charge'
        phaseTimer: 0.72 - diff * 0.14,
        chargeSpeed: 640 + diff * 220,
        spawnTimer: 0.45,
        stunTimer: 0,
        grazeCd: 0,
        points: 140
      });
    } else if (kind === "splitter") {
      const a = Math.random() * Math.PI * 2;
      const sp = 85 + diff * 48;
      enemies.push({
        kind: "splitter",
        x: pos.x,
        y: pos.y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        angle: Math.random() * Math.PI * 2,
        rotSpeed: 1.6,
        radius: 19,
        spawnTimer: 0.6,
        stunTimer: 0,
        grazeCd: 0,
        points: 160
      });
    } else if (kind === "sentinel") {
      const a = Math.random() * Math.PI * 2;
      const sp = 68;
      enemies.push({
        kind: "sentinel",
        x: pos.x,
        y: pos.y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        angle: 0,
        radius: 17,
        spawnTimer: 0.55,
        stunTimer: 0,
        grazeCd: 0,
        points: 200,
        life: 11.5
      });
    } else if (kind === "mini") {
      const a = Math.random() * Math.PI * 2;
      enemies.push({
        kind: "mini",
        x: pos.x,
        y: pos.y,
        vx: Math.cos(a) * 210,
        vy: Math.sin(a) * 210,
        angle: a,
        radius: 9.5,
        speed: 195 + diff * 70,
        spawnTimer: 0,
        stunTimer: 0.38, // Brief pop-out grace before chasing
        grazeCd: 0.4,
        points: 75
      });
    }
  }

  function spawnWave() {
    const diff = Math.min(1, elapsed / 80);
    const maxActive = Math.floor(8 + diff * 14);
    if (enemies.length >= maxActive) return;

    const r = Math.random();
    if (elapsed < 7) {
      spawnEnemy("seeker");
      if (enemies.length < 3) spawnEnemy("seeker");
    } else if (elapsed < 18) {
      if (r < 0.55) spawnEnemy("seeker");
      else if (r < 0.85) spawnEnemy("lancer");
      else spawnEnemy("splitter");
    } else {
      // Varied formations at higher intensity
      if (r < 0.34) {
        // Seeker pair
        spawnEnemy("seeker");
        if (Math.random() < 0.65) spawnEnemy("seeker");
      } else if (r < 0.64) {
        // Lancer ambush
        spawnEnemy("lancer");
        if (diff > 0.35 && Math.random() < 0.5) spawnEnemy("lancer");
      } else if (r < 0.9) {
        spawnEnemy("splitter");
      } else {
        // Triangle flank
        spawnEnemy("seeker");
        spawnEnemy("lancer");
      }
    }
  }

  function spawnBeam() {
    // Laser beam cutting across near player's current position
    const horizontal = Math.random() < 0.5;
    let x1, y1, x2, y2;
    if (horizontal) {
      const targetY = clamp(player.y + (Math.random() - 0.5) * 140, 70, height - 70);
      const tilt = (Math.random() - 0.5) * 160;
      x1 = -20;
      y1 = clamp(targetY - tilt, 40, height - 40);
      x2 = width + 20;
      y2 = clamp(targetY + tilt, 40, height - 40);
    } else {
      const targetX = clamp(player.x + (Math.random() - 0.5) * 140, 70, width - 70);
      const tilt = (Math.random() - 0.5) * 160;
      x1 = clamp(targetX - tilt, 40, width - 40);
      y1 = -20;
      x2 = clamp(targetX + tilt, 40, width - 40);
      y2 = height + 20;
    }
    beams.push({
      x1,
      y1,
      x2,
      y2,
      state: "warn", // 'warn' -> 'fire' -> 'fade'
      timer: 1.15,
      warnDuration: 1.15,
      fireDuration: 0.42,
      fadeDuration: 0.22,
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
        life: 6.5,
        rot: Math.random() * Math.PI
      });
    }
  }

  // ---------- Dash Action ----------
  function requestDash() {
    if (gameState !== STATE.PLAYING) return;
    dashBufferTimer = 0.12;
    tryExecuteDash();
  }

  function tryExecuteDash() {
    if (player.dashActive || player.dashCooldown > 0) return;

    // Determine dash direction cleanly from current input mode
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
    player.dashDirX = dx / len;
    player.dashDirY = dy / len;
    player.angle = Math.atan2(player.dashDirY, player.dashDirX);
    player.dashActive = true;
    player.dashTimer = player.dashDuration;
    player.dashHitCount = 0;
    player.invulnTimer = player.dashDuration + 0.095;
    dashBufferTimer = 0;

    if (!tipDismissed) {
      tipDismissed = true;
      liveTip.hidden = true;
    }

    audio.playDash();
    addRing(player.x, player.y, palette.player, 52, 2.2);
    addRipple(player.x, player.y, palette.player, 180, 10);
    spawnSparks(player.x, player.y, palette.player, 7);
  }

  function shatterEnemy(e, index) {
    enemies.splice(index, 1);
    shatteredCount += 1;
    player.dashHitCount += 1;

    // Instant dash cooldown reset on shatter!
    player.dashCooldown = 0;

    const multi = player.dashHitCount;
    const label =
      multi >= 4
        ? "ULTRA!"
        : multi === 3
          ? "TRIPLE!"
          : multi === 2
            ? "DOUBLE!"
            : "SHATTER";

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
              : palette.mini;

    spawnShatterParticles(e.x, e.y, color, e.kind === "splitter" ? 20 : 14, 320);
    addRing(e.x, e.y, color, e.kind === "sentinel" ? 250 : 72, e.kind === "sentinel" ? 3.5 : 2.5);
    addRipple(e.x, e.y, color, e.kind === "sentinel" ? 340 : 230, e.kind === "sentinel" ? 20 : 14);
    addShake(multi >= 2 ? 9.5 : 6.2);
    hitstopTimer = Math.max(hitstopTimer, multi >= 2 ? 0.042 : 0.03);
    flashColor = color;
    flashAlpha = Math.max(flashAlpha, 0.14);

    if (multi >= 2) {
      addFloater(e.x, e.y - 16, `${label} +${formatNumber(pts)}`, palette.mote, 1.2);
    } else {
      addFloater(e.x, e.y - 10, `+${formatNumber(pts)}`, color, 1.0);
    }

    audio.playShatter(combo, multi);

    // Special enemy shatter behaviors
    if (e.kind === "splitter") {
      spawnMotes(e.x, e.y, 3);
      for (let k = 0; k < 2; k++) {
        spawnEnemy("mini", {
          x: e.x + (Math.random() - 0.5) * 18,
          y: e.y + (Math.random() - 0.5) * 18
        });
      }
    } else if (e.kind === "sentinel") {
      audio.playEmp();
      addFloater(e.x, e.y - 30, "EMP PULSE!", palette.sentinel, 1.25);
      spawnMotes(e.x, e.y, 4);
      const empRadiusSq = 265 * 265;
      for (let j = 0; j < enemies.length; j++) {
        const other = enemies[j];
        if (distSq(e.x, e.y, other.x, other.y) <= empRadiusSq) {
          other.stunTimer = Math.max(other.stunTimer, 1.65);
          spawnSparks(other.x, other.y, palette.sentinel, 5);
        }
      }
    } else {
      spawnMotes(e.x, e.y, e.kind === "mini" ? 1 : 2);
    }
  }

  // ---------- Game Lifecycle ----------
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

    spawnTimer = 0.45;
    beamTimer = 15.5;
    sentinelTimer = 12.0;

    enemies = [];
    beams = [];
    motes = [];
    particles = [];
    rings = [];
    floaters = [];
    ripples = [];

    player.x = width / 2;
    player.y = height / 2;
    player.prevX = player.x;
    player.prevY = player.y;
    player.vx = 0;
    player.vy = 0;
    player.dashActive = false;
    player.dashTimer = 0;
    player.dashCooldown = 0;
    player.dashHitCount = 0;
    player.invulnTimer = 0.6;
    player.readyFlash = 0;
    player.trail = [];
    player.afterimages = [];
    joystick.active = false;
    joystick.touchId = null;
    joystick.nx = 0;
    joystick.ny = 0;
    joystick.mag = 0;
    dashBufferTimer = 0;

    scoreValueEl.textContent = "0";
    comboHudEl.hidden = true;
    startOverlay.classList.remove("active");
    pauseOverlay.classList.remove("active");
    gameOverOverlay.classList.remove("active");
    pauseBtn.hidden = false;
    mobileDashBtn.hidden = !isTouchDevice;
    if (isTouchDevice) {
      liveTip.querySelector("span").textContent = "LEFT THUMB TO STEER · RIGHT THUMB TO DASH";
    }
    liveTip.hidden = tipDismissed;

    // Seed 2 welcoming Seekers at safe distance for instant action
    spawnEnemy("seeker");
    spawnEnemy("seeker");
    addRing(player.x, player.y, palette.player, 90, 2.5);
    addRipple(player.x, player.y, palette.player, 260, 14);
  }

  function resetJoystick() {
    joystick.active = false;
    joystick.touchId = null;
    joystick.nx = 0;
    joystick.ny = 0;
    joystick.mag = 0;
  }

  function pauseGame() {
    if (gameState !== STATE.PLAYING) return;
    gameState = STATE.PAUSED;
    resetJoystick();
    pauseOverlay.classList.add("active");
    mobileDashBtn.hidden = true;
  }

  function resumeGame() {
    if (gameState !== STATE.PAUSED) return;
    gameState = STATE.PLAYING;
    pauseOverlay.classList.remove("active");
    mobileDashBtn.hidden = !isTouchDevice;
  }

  function triggerGameOver() {
    if (gameState !== STATE.PLAYING) return;
    gameState = STATE.GAMEOVER;
    resetJoystick();
    audio.playGameOver();

    spawnShatterParticles(player.x, player.y, palette.player, 28, 380);
    spawnShatterParticles(player.x, player.y, palette.coral || palette.seeker, 16, 260);
    addRing(player.x, player.y, palette.seeker, 160, 3.5);
    addRipple(player.x, player.y, palette.seeker, 360, 22);
    addShake(12);
    flashColor = palette.seeker;
    flashAlpha = 0.28;

    const finalScore = Math.floor(score);
    displayScore = finalScore;
    scoreValueEl.textContent = formatNumber(finalScore);
    comboHudEl.hidden = true;
    const isNewBest = finalScore > bestScore && finalScore > 0;
    if (isNewBest) {
      bestScore = finalScore;
      saveBestScore(bestScore);
      bestValueEl.textContent = formatNumber(bestScore);
    }

    finalScoreEl.textContent = formatNumber(finalScore);
    bestCompareEl.textContent = `BEST ${formatNumber(bestScore)}`;
    newBestBadge.hidden = !isNewBest;
    statMaxChainEl.textContent = `×${maxCombo}`;
    statShatteredEl.textContent = String(shatteredCount);
    statGrazesEl.textContent = String(grazeCount);
    statTimeEl.textContent = `${elapsed.toFixed(1)}s`;
    shareBtn.textContent = "COPY SCORE";

    pauseBtn.hidden = true;
    mobileDashBtn.hidden = true;
    liveTip.hidden = true;

    // Slight dramatic pause before showing summary card
    setTimeout(() => {
      if (gameState === STATE.GAMEOVER) {
        gameOverOverlay.classList.add("active");
      }
    }, 340);
  }

  // ---------- Update Loop ----------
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

  function updatePlaying(dt) {
    if (hitstopTimer > 0) {
      hitstopTimer -= dt;
      updateParticlesAndVfx(dt * 0.25);
      return;
    }

    elapsed += dt;
    // Gentle survival trickle
    addScore(dt * 12 * combo);

    // Smooth score readout
    displayScore += (score - displayScore) * Math.min(1, dt * 16);
    scoreValueEl.textContent = formatNumber(Math.ceil(displayScore));

    // Combo decay
    if (combo > 1) {
      comboTimer -= dt;
      if (comboTimer <= 0) {
        combo = 1;
        comboTimer = 0;
      }
      updateComboUI();
    }

    // Player previous position for swept dash hit checks
    player.prevX = player.x;
    player.prevY = player.y;

    // Timers
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.readyFlash > 0) player.readyFlash = Math.max(0, player.readyFlash - dt);

    if (player.dashCooldown > 0) {
      player.dashCooldown = Math.max(0, player.dashCooldown - dt);
      if (player.dashCooldown === 0) {
        player.readyFlash = 0.28;
        addRing(player.x, player.y, palette.player, 32, 1.8);
      }
    }

    if (dashBufferTimer > 0) {
      dashBufferTimer -= dt;
      tryExecuteDash();
    }

    // Update mobile dash button state & cooldown ring
    if (isTouchDevice) {
      const onCooldown = player.dashCooldown > 0 && !player.dashActive;
      mobileDashBtn.classList.toggle("cooldown", onCooldown);
      if (mobileDashRing) {
        const progress = onCooldown
          ? clamp(1 - player.dashCooldown / player.dashCooldownMax, 0, 1)
          : 1;
        mobileDashRing.style.strokeDashoffset = String(
          DASH_RING_CIRCUMFERENCE * (1 - progress)
        );
      }
    }

    // Movement
    if (player.dashActive) {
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

      // Soft wall bounce/clamp during dash
      const pad = 18;
      if (player.x < pad) player.x = pad;
      if (player.x > width - pad) player.x = width - pad;
      if (player.y < pad) player.y = pad;
      if (player.y > height - pad) player.y = height - pad;

      if (player.dashTimer <= 0) {
        player.dashActive = false;
        player.vx *= 0.24;
        player.vy *= 0.24;
        if (player.dashHitCount === 0) {
          player.dashCooldown = player.dashCooldownMax;
        } else {
          player.dashCooldown = 0;
          player.readyFlash = 0.22;
        }
      }
    } else {
      const maxSpeed = 480;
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
          const followFactor = Math.min(1, dt * 15);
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
    }

    player.spin += dt * (player.dashActive ? 14 : 2.6);

    // Record ribbon trail
    player.trail.push({ x: player.x, y: player.y });
    const maxTrail = player.dashActive ? 18 : 14;
    while (player.trail.length > maxTrail) {
      player.trail.shift();
    }

    // Update afterimages
    for (let i = player.afterimages.length - 1; i >= 0; i--) {
      player.afterimages[i].life -= dt;
      if (player.afterimages[i].life <= 0) player.afterimages.splice(i, 1);
    }

    // Spawners
    const diff = Math.min(1, elapsed / 85);
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnWave();
      spawnTimer = Math.max(0.55, 1.85 - diff * 1.15);
    }

    if (elapsed > 14 || score > 1200) {
      beamTimer -= dt;
      if (beamTimer <= 0) {
        spawnBeam();
        beamTimer = Math.max(4.4, 9.2 - diff * 4.2);
      }
    }

    sentinelTimer -= dt;
    if (sentinelTimer <= 0) {
      const hasSentinel = enemies.some((e) => e.kind === "sentinel");
      if (!hasSentinel) {
        spawnEnemy("sentinel");
      }
      sentinelTimer = 13.5 + Math.random() * 4;
    }

    // Update enemies & collisions
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];

      if (e.spawnTimer > 0) {
        e.spawnTimer = Math.max(0, e.spawnTimer - dt);
        continue;
      }

      if (e.grazeCd > 0) e.grazeCd -= dt;

      if (e.stunTimer > 0) {
        e.stunTimer = Math.max(0, e.stunTimer - dt);
        e.x += e.vx * dt * 0.25;
        e.y += e.vy * dt * 0.25;
        e.vx *= Math.pow(0.25, dt);
        e.vy *= Math.pow(0.25, dt);
      } else if (e.kind === "seeker") {
        const targetAngle = Math.atan2(player.y - e.y, player.x - e.x);
        let diffA = targetAngle - e.angle;
        while (diffA > Math.PI) diffA -= Math.PI * 2;
        while (diffA < -Math.PI) diffA += Math.PI * 2;
        e.angle += clamp(diffA, -e.turnRate * dt, e.turnRate * dt);
        e.vx = Math.cos(e.angle) * e.speed;
        e.vy = Math.sin(e.angle) * e.speed;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
      } else if (e.kind === "lancer") {
        if (e.phase === "aim") {
          const targetAngle = Math.atan2(player.y - e.y, player.x - e.x);
          let diffA = targetAngle - e.angle;
          while (diffA > Math.PI) diffA -= Math.PI * 2;
          while (diffA < -Math.PI) diffA += Math.PI * 2;
          e.angle += diffA * Math.min(1, dt * 8);
          e.phaseTimer -= dt;
          if (e.phaseTimer <= 0) {
            e.phase = "charge";
            e.vx = Math.cos(e.angle) * e.chargeSpeed;
            e.vy = Math.sin(e.angle) * e.chargeSpeed;
            spawnSparks(e.x, e.y, palette.lancer, 6);
          }
        } else {
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          if (e.x < -80 || e.x > width + 80 || e.y < -80 || e.y > height + 80) {
            enemies.splice(i, 1);
            continue;
          }
        }
      } else if (e.kind === "splitter") {
        e.angle += e.rotSpeed * dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.x < e.radius && e.vx < 0) e.vx *= -1;
        if (e.x > width - e.radius && e.vx > 0) e.vx *= -1;
        if (e.y < e.radius && e.vy < 0) e.vy *= -1;
        if (e.y > height - e.radius && e.vy > 0) e.vy *= -1;
      } else if (e.kind === "sentinel") {
        e.angle += 1.4 * dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.life -= dt;
        if (e.x < 30 && e.vx < 0) e.vx *= -1;
        if (e.x > width - 30 && e.vx > 0) e.vx *= -1;
        if (e.y < 30 && e.vy < 0) e.vy *= -1;
        if (e.y > height - 30 && e.vy > 0) e.vy *= -1;
        if (e.life <= 0) {
          enemies.splice(i, 1);
          continue;
        }
      } else if (e.kind === "mini") {
        const targetAngle = Math.atan2(player.y - e.y, player.x - e.x);
        e.angle = targetAngle;
        e.vx += (Math.cos(targetAngle) * e.speed - e.vx) * Math.min(1, dt * 3.8);
        e.vy += (Math.sin(targetAngle) * e.speed - e.vy) * Math.min(1, dt * 3.8);
        e.x += e.vx * dt;
        e.y += e.vy * dt;
      }

      // Collision detection
      if (player.dashActive) {
        // Swept dash-to-enemy check (generous radius so dashing feels awesome!)
        const shatterR = e.radius + 26;
        const d2 = pointToSegmentDistSq(e.x, e.y, player.prevX, player.prevY, player.x, player.y);
        if (d2 <= shatterR * shatterR) {
          shatterEnemy(e, i);
          continue;
        }
      } else {
        const d2 = distSq(player.x, player.y, e.x, e.y);
        const hitR = player.hurtRadius + e.radius * 0.78;
        if (d2 <= hitR * hitR) {
          if (player.invulnTimer <= 0 && e.kind !== "sentinel" && e.stunTimer <= 0) {
            triggerGameOver();
            return;
          }
        } else if (e.kind !== "sentinel" && e.grazeCd <= 0) {
          const grazeR = e.radius + 38;
          if (d2 <= grazeR * grazeR) {
            e.grazeCd = 0.6;
            grazeCount += 1;
            const gPts = 20 * combo;
            addScore(gPts);
            refreshComboTimer(1.25);
            if (player.dashCooldown > 0) {
              player.dashCooldown = Math.max(0, player.dashCooldown - 0.18);
            }
            const mx = (player.x + e.x) * 0.5;
            const my = (player.y + e.y) * 0.5;
            spawnSparks(mx, my, palette.graze, 5);
            addFloater(mx, my - 8, `GRAZE +${formatNumber(gPts)}`, palette.graze, 0.85);
            audio.playGraze();
          }
        }
      }
    }

    // Update beams
    for (let i = beams.length - 1; i >= 0; i--) {
      const b = beams[i];
      b.timer -= dt;

      if (b.state === "warn" && b.timer <= 0) {
        b.state = "fire";
        b.timer = b.fireDuration;
        audio.playLaserFire();
        addShake(4.5);
      } else if (b.state === "fire") {
        // Check player interaction with live laser
        if (player.dashActive) {
          const crossed =
            segmentsIntersect(player.prevX, player.prevY, player.x, player.y, b.x1, b.y1, b.x2, b.y2) ||
            pointToSegmentDistSq(player.x, player.y, b.x1, b.y1, b.x2, b.y2) < 26 * 26;
          if (crossed && !b.phased) {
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
        } else if (player.invulnTimer <= 0) {
          const d2 = pointToSegmentDistSq(player.x, player.y, b.x1, b.y1, b.x2, b.y2);
          if (d2 <= (player.hurtRadius + 6) * (player.hurtRadius + 6)) {
            triggerGameOver();
            return;
          } else if (!b.grazed && d2 <= 34 * 34) {
            b.grazed = true;
            grazeCount += 1;
            const gPts = 35 * combo;
            addScore(gPts);
            refreshComboTimer(1.3);
            addFloater(player.x, player.y - 14, `GRAZE +${formatNumber(gPts)}`, palette.graze, 0.88);
            audio.playGraze();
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

    // Update motes (magnetic pickups)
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
      if (d2 < 145 * 145) {
        const dist = Math.sqrt(d2) || 1;
        const pull = 780 * (1 - dist / 145) + 220;
        m.vx += (dx / dist) * pull * dt * 6;
        m.vy += (dy / dist) * pull * dt * 6;
      }

      m.vx *= Math.pow(0.08, dt);
      m.vy *= Math.pow(0.08, dt);
      m.x += m.vx * dt;
      m.y += m.vy * dt;

      if (d2 < 24 * 24) {
        motes.splice(i, 1);
        const pts = 25 * combo;
        addScore(pts);
        refreshComboTimer(0.7);
        spawnSparks(m.x, m.y, palette.mote, 4);
        audio.playPickup();
      }
    }

    updateParticlesAndVfx(dt);
  }

  function updateParticlesAndVfx(dt) {
    // Shake decay
    if (shakeMag > 0.05) {
      shakeMag *= Math.pow(0.0008, dt);
      shakeX = (Math.random() - 0.5) * 2 * shakeMag;
      shakeY = (Math.random() - 0.5) * 2 * shakeMag;
    } else {
      shakeMag = 0;
      shakeX = 0;
      shakeY = 0;
    }

    if (flashAlpha > 0) {
      flashAlpha = Math.max(0, flashAlpha - dt * 1.1);
    }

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
      } else {
        drawPolygonPath(3, s.size);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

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

  function drawBeams() {
    for (const b of beams) {
      ctx.save();
      if (b.state === "warn") {
        const progress = 1 - b.timer / b.warnDuration;
        ctx.strokeStyle = palette.beamWarn;
        ctx.lineWidth = 1.5 + progress * 2;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Charging tension rails closing in
        const nx = -(b.y2 - b.y1);
        const ny = b.x2 - b.x1;
        const len = Math.hypot(nx, ny) || 1;
        const spread = (1 - progress) * 26;
        const ux = (nx / len) * spread;
        const uy = (ny / len) * spread;
        ctx.globalAlpha = 0.25 + progress * 0.45;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(b.x1 + ux, b.y1 + uy);
        ctx.lineTo(b.x2 + ux, b.y2 + uy);
        ctx.moveTo(b.x1 - ux, b.y1 - uy);
        ctx.lineTo(b.x2 - ux, b.y2 - uy);
        ctx.stroke();
      } else {
        const alpha = b.state === "fade" ? clamp(b.timer / b.fadeDuration, 0, 1) : 1;
        ctx.globalAlpha = alpha;
        ctx.lineCap = "round";

        // Outer glow beam
        ctx.strokeStyle = palette.beamHot;
        ctx.lineWidth = 16 * alpha;
        ctx.globalAlpha = alpha * 0.28;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        // Main laser body
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 7 * alpha;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        // Bright inner core
        ctx.strokeStyle = palette.beamCore;
        ctx.lineWidth = 2.5 * alpha;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
      }
      ctx.restore();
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
                  : palette.mini;

      ctx.save();
      ctx.translate(e.x, e.y);

      // Materializing telegraph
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

      // Lancer sightline during aim
      if (e.kind === "lancer" && e.phase === "aim" && e.stunTimer <= 0) {
        ctx.save();
        ctx.rotate(e.angle);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.42;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 7]);
        ctx.beginPath();
        ctx.moveTo(e.radius + 4, 0);
        ctx.lineTo(Math.max(width, height), 0);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      ctx.rotate(e.angle);

      if (e.kind === "seeker") {
        // Sharp modern chevron
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(e.radius * 1.25, 0);
        ctx.lineTo(-e.radius * 0.9, e.radius * 0.85);
        ctx.lineTo(-e.radius * 0.4, 0);
        ctx.lineTo(-e.radius * 0.9, -e.radius * 0.85);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = palette.playerCore;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(1.5, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (e.kind === "lancer") {
        // Elongated dart triangle
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(e.radius * 1.55, 0);
        ctx.lineTo(-e.radius * 1.05, e.radius * 0.65);
        ctx.lineTo(-e.radius * 0.72, 0);
        ctx.lineTo(-e.radius * 1.05, -e.radius * 0.65);
        ctx.closePath();
        ctx.fill();
      } else if (e.kind === "splitter") {
        // Hollow + core hexagon
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        drawPolygonPath(6, e.radius);
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.globalAlpha = 0.25;
        ctx.fill();

        ctx.globalAlpha = 1;
        drawPolygonPath(6, e.radius * 0.42);
        ctx.fill();
      } else if (e.kind === "sentinel") {
        // Pulsing EMP diamond ring
        const pulse = 1 + Math.sin(elapsed * 6) * 0.08;
        ctx.scale(pulse, pulse);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.6;
        drawPolygonPath(4, e.radius);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, e.radius * 0.48, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      } else if (e.kind === "mini") {
        ctx.fillStyle = color;
        drawPolygonPath(3, e.radius * 1.15);
        ctx.fill();
      }

      // Stunned crystalline halo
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

      ctx.restore();
    }
  }

  function drawMotes() {
    for (const m of motes) {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.rot);
      ctx.globalAlpha = clamp(m.life, 0, 1);
      ctx.fillStyle = palette.mote;
      drawPolygonPath(4, 5.5);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawPlayer() {
    if (gameState === STATE.GAMEOVER || gameState === STATE.MENU) return;

    // Silk ribbon trail
    if (player.trail.length > 1) {
      for (let i = 1; i < player.trail.length; i++) {
        const p0 = player.trail[i - 1];
        const p1 = player.trail[i];
        const t = i / player.trail.length;
        ctx.strokeStyle = `rgba(${palette.playerTrail}, ${t * (player.dashActive ? 0.65 : 0.35)})`;
        ctx.lineWidth = t * (player.dashActive ? 11 : 6.5);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
    }

    // Dash afterimages
    for (const a of player.afterimages) {
      const alpha = (a.life / a.maxLife) * 0.45;
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.angle);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = palette.player;
      drawPolygonPath(4, player.radius * 1.08);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(player.x, player.y);

    // Diegetic Dash Cooldown / Ready Ring
    const ringR = player.radius + 11;
    if (player.dashCooldown > 0) {
      const progress = 1 - player.dashCooldown / player.dashCooldownMax;
      ctx.strokeStyle = palette.cooldownRing;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = palette.player;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
      ctx.stroke();
    } else {
      // Crisp ready halo
      ctx.strokeStyle = palette.player;
      ctx.globalAlpha = 0.28 + player.readyFlash * 1.8;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, ringR + player.readyFlash * 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Directional aim indicator tick (subtle)
    if (!player.dashActive && player.dashCooldown <= 0) {
      ctx.save();
      ctx.rotate(player.angle);
      ctx.fillStyle = palette.player;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.moveTo(ringR + 6, 0);
      ctx.lineTo(ringR + 1, -3);
      ctx.lineTo(ringR + 1, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Outer geometric prism
    ctx.rotate(player.dashActive ? player.angle : player.spin * 0.6);
    if (player.dashActive) {
      ctx.scale(1.38, 0.76);
    }

    ctx.shadowColor = palette.player;
    ctx.shadowBlur = player.dashActive ? 22 : 12;
    ctx.fillStyle = palette.player;
    drawPolygonPath(4, player.radius);
    ctx.fill();

    // Inner bright core
    ctx.shadowBlur = 0;
    ctx.fillStyle = palette.playerCore;
    drawPolygonPath(4, player.radius * 0.44);
    ctx.fill();

    ctx.restore();
  }

  function drawVfx() {
    // Expanding geometric rings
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

    // Particles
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

    // Floating score / callout text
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

    // Subtle screen impact tint
    if (flashAlpha > 0.005) {
      ctx.save();
      ctx.globalAlpha = flashAlpha;
      ctx.fillStyle = flashColor;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }

  function drawTouchControls() {
    if (!isTouchDevice || gameState !== STATE.PLAYING) return;

    ctx.save();
    if (joystick.active) {
      // Dynamic floating joystick base ring
      ctx.strokeStyle = palette.player;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(joystick.originX, joystick.originY, joystick.maxRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle fill inside base
      ctx.fillStyle = palette.player;
      ctx.globalAlpha = 0.06;
      ctx.fill();

      // Direction stem
      if (joystick.mag > 0.05) {
        ctx.strokeStyle = palette.player;
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(joystick.originX, joystick.originY);
        ctx.lineTo(joystick.knobX, joystick.knobY);
        ctx.stroke();
      }

      // Thumb puck
      ctx.globalAlpha = 0.82;
      ctx.fillStyle = palette.player;
      ctx.beginPath();
      ctx.arc(joystick.knobX, joystick.knobY, 17, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.9;
      ctx.fillStyle = palette.playerCore;
      ctx.beginPath();
      ctx.arc(joystick.knobX, joystick.knobY, 6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Subtle resting home-zone cue in bottom-left corner so players know where to rest left thumb
      const homeX = 76;
      const homeY = height - 74;
      ctx.strokeStyle = palette.player;
      ctx.globalAlpha = 0.2;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(homeX, homeY, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = palette.player;
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.arc(homeX, homeY, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- Main Animation Loop ----------
  let lastTime = performance.now();

  function frame(now) {
    const rawDt = (now - lastTime) / 1000;
    lastTime = now;
    const dt = Math.min(rawDt, 0.05);

    if (gameState === STATE.MENU) {
      updateAttract(dt);
    } else if (gameState === STATE.PLAYING) {
      updatePlaying(dt);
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
      drawMotes();
      drawEnemies();
      drawPlayer();
      drawVfx();
    }

    ctx.restore();
    drawTouchControls();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);

  // ---------- Event Listeners ----------
  canvas.addEventListener("mousemove", (e) => {
    if (performance.now() - lastTouchTime < 600) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;
    inputMode = "mouse";
  });

  canvas.addEventListener("mousedown", (e) => {
    if (e.button !== 0 || performance.now() - lastTouchTime < 600) return;
    audio.unlock();
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;
    inputMode = "mouse";
    if (gameState === STATE.PLAYING) {
      requestDash();
    }
  });

  function updateJoystickFromPoint(x, y) {
    const dx = x - joystick.originX;
    const dy = y - joystick.originY;
    const dist = Math.hypot(dx, dy);

    if (dist > joystick.maxRadius) {
      // Dynamic floating anchor: follows thumb smoothly so direction reversals are instant
      const pull = dist - joystick.maxRadius;
      const ux = dx / dist;
      const uy = dy / dist;
      joystick.originX = clamp(joystick.originX + ux * pull, 34, width - 34);
      joystick.originY = clamp(joystick.originY + uy * pull, 34, height - 34);
    }

    const rdx = x - joystick.originX;
    const rdy = y - joystick.originY;
    const rdist = Math.hypot(rdx, rdy);
    const clampedDist = Math.min(rdist, joystick.maxRadius);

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
        (rdist - joystick.deadzone) / (joystick.maxRadius - joystick.deadzone),
        0,
        1
      );
    }
  }

  // Touch support: floating dynamic thumbstick to steer, Dash button or second finger to Phase Dash
  canvas.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      lastTouchTime = performance.now();
      isTouchDevice = true;
      inputMode = "touch";
      audio.unlock();
      if (gameState === STATE.PLAYING) {
        mobileDashBtn.hidden = false;
      }

      const rect = canvas.getBoundingClientRect();
      const touches = e.changedTouches ? Array.from(e.changedTouches) : [];
      for (const touch of touches) {
        const tx = touch.clientX - rect.left;
        const ty = touch.clientY - rect.top;
        if (joystick.touchId === null) {
          joystick.touchId = touch.identifier;
          joystick.active = true;
          joystick.originX = clamp(tx, 34, width - 34);
          joystick.originY = clamp(ty, 34, height - 34);
          joystick.knobX = joystick.originX;
          joystick.knobY = joystick.originY;
          joystick.nx = 0;
          joystick.ny = 0;
          joystick.mag = 0;
        } else if (gameState === STATE.PLAYING) {
          // Any second finger tap fires Phase Dash cleanly!
          requestDash();
        }
      }
    },
    { passive: false }
  );

  canvas.addEventListener(
    "touchmove",
    (e) => {
      e.preventDefault();
      lastTouchTime = performance.now();
      const rect = canvas.getBoundingClientRect();
      const touches = e.changedTouches ? Array.from(e.changedTouches) : [];
      for (const touch of touches) {
        if (touch.identifier === joystick.touchId) {
          updateJoystickFromPoint(touch.clientX - rect.left, touch.clientY - rect.top);
        }
      }
    },
    { passive: false }
  );

  function releaseTouch(e) {
    lastTouchTime = performance.now();
    const touches = e.changedTouches ? Array.from(e.changedTouches) : [];
    for (const touch of touches) {
      if (touch.identifier === joystick.touchId) {
        joystick.touchId = null;
        joystick.active = false;
        joystick.nx = 0;
        joystick.ny = 0;
        joystick.mag = 0;
      }
    }
  }
  canvas.addEventListener("touchend", releaseTouch);
  canvas.addEventListener("touchcancel", releaseTouch);

  mobileDashBtn.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      lastTouchTime = performance.now();
      isTouchDevice = true;
      inputMode = "touch";
      requestDash();
    },
    { passive: false }
  );
  mobileDashBtn.addEventListener("mousedown", (e) => {
    e.stopPropagation();
    if (performance.now() - lastTouchTime < 600) return;
    requestDash();
  });

  // Keyboard controls
  window.addEventListener("keydown", (e) => {
    if (
      ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)
    ) {
      e.preventDefault();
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
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  // Auto-pause if tab loses focus while playing
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && gameState === STATE.PLAYING) {
      pauseGame();
    }
  });

  // UI buttons
  playBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    startGame();
  });

  startOverlay.addEventListener("click", (e) => {
    if (e.target === startOverlay) {
      startGame();
    }
  });

  pauseBtn.addEventListener("click", () => {
    if (gameState === STATE.PLAYING) pauseGame();
    else if (gameState === STATE.PAUSED) resumeGame();
  });

  resumeBtn.addEventListener("click", resumeGame);
  restartFromPauseBtn.addEventListener("click", startGame);
  retryBtn.addEventListener("click", startGame);

  themeBtn.addEventListener("click", () => {
    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });

  muteBtn.addEventListener("click", () => {
    audio.toggleMute();
    syncMuteUI();
  });

  shareBtn.addEventListener("click", async () => {
    const summary = `◆ PRISM DASH — ${formatNumber(score)} pts | ×${maxCombo} Max Chain | ${shatteredCount} Shattered (${elapsed.toFixed(1)}s)`;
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
