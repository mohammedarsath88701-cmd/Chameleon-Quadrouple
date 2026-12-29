(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const W = canvas.width;
  const H = canvas.height;

  // UI elements
  const levelDisplay = document.getElementById("levelDisplay");
  const scoreDisplay = document.getElementById("scoreDisplay");
  const bestDisplay = document.getElementById("bestDisplay");
  const goalDisplay = document.getElementById("goalDisplay");
  const comboDisplay = document.getElementById("comboDisplay");
  const comboPill = document.getElementById("comboPill");
  const heartsDisplay = document.getElementById("heartsDisplay");
  const muteBtn = document.getElementById("muteBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const resumeBtn = document.getElementById("resumeBtn");
  const pauseRestartBtn = document.getElementById("pauseRestartBtn");
  const pauseMenuBtn = document.getElementById("pauseMenuBtn");

  const startOverlay = document.getElementById("startOverlay");
  const instructionsOverlay = document.getElementById("instructionsOverlay");
  const levelSelectOverlay = document.getElementById("levelSelectOverlay");
  const levelOverlay = document.getElementById("levelOverlay");
  const endOverlay = document.getElementById("endOverlay");

  const startBtn = document.getElementById("startBtn");
  const levelSelectBtn = document.getElementById("levelSelectBtn");
  const instructionsBtn = document.getElementById("instructionsBtn");
  const instructionsBackBtn = document.getElementById("instructionsBackBtn");
  const instructionsPlayBtn = document.getElementById("instructionsPlayBtn");
  const levelSelectBackBtn = document.getElementById("levelSelectBackBtn");
  const levelCards = [...document.querySelectorAll(".level-card")];
  const nextLevelBtn = document.getElementById("nextLevelBtn");
  const restartBtn = document.getElementById("restartBtn");

  const levelBadge = document.getElementById("levelBadge");
  const levelTitle = document.getElementById("levelTitle");
  const levelSubtitle = document.getElementById("levelSubtitle");
  const levelScore = document.getElementById("levelScore");
  const levelTime = document.getElementById("levelTime");
  const levelCombo = document.getElementById("levelCombo");

  const endBadge = document.getElementById("endBadge");
  const endTitle = document.getElementById("endTitle");
  const endSubtitle = document.getElementById("endSubtitle");
  const endScore = document.getElementById("endScore");
  const endLevel = document.getElementById("endLevel");

  const colorButtons = [...document.querySelectorAll(".color-btn")];

  // 4 Chameleon Quadrouple colors
  const COLORS = [
    { name: "Emerald", main: "#22c55e", dark: "#15803d", light: "#86efac", glow: "rgba(74, 222, 128, 0.55)" },
    { name: "Ruby", main: "#ef4444", dark: "#991b1b", light: "#fca5a5", glow: "rgba(248, 113, 113, 0.55)" },
    { name: "Amber", main: "#f59e0b", dark: "#b45309", light: "#fde68a", glow: "rgba(251, 191, 36, 0.55)" },
    { name: "Sapphire", main: "#3b82f6", dark: "#1d4ed8", light: "#93c5fd", glow: "rgba(96, 165, 250, 0.55)" }
  ];

  // 3 Distinct Jungle Levels
  const LEVELS = [
    {
      num: 1,
      name: "Sunlit Canopy",
      nextHint: "Next up: Misty Waterfall — bugs fly faster and weave!",
      goal: 10,
      spawnInterval: 1.55,
      bugSpeed: [62, 105],
      maxBugs: 5,
      zigzag: 18,
      skyTop: "#134e3a",
      skyMid: "#1e6f4f",
      skyBot: "#2c8a56",
      hillFar: "#14532d",
      hillMid: "#0f3f26",
      mist: "rgba(254, 249, 195, 0.12)",
      sunrays: true,
      fireflies: 12,
      branchTop: "#5c3a21",
      branchBot: "#3b2314",
      moss: "#4ade80"
    },
    {
      num: 2,
      name: "Misty Waterfall",
      nextHint: "Final stage: Bioluminescent Night — full jungle rush!",
      goal: 15,
      spawnInterval: 1.25,
      bugSpeed: [85, 138],
      maxBugs: 6,
      zigzag: 36,
      skyTop: "#0f3b4c",
      skyMid: "#155e75",
      skyBot: "#0e7490",
      hillFar: "#0b3b3c",
      hillMid: "#082f31",
      mist: "rgba(186, 230, 253, 0.16)",
      sunrays: true,
      waterfall: true,
      fireflies: 18,
      branchTop: "#4b382a",
      branchBot: "#2e2017",
      moss: "#2dd4bf"
    },
    {
      num: 3,
      name: "Bioluminescent Night",
      nextHint: "You mastered all 3 jungle levels!",
      goal: 20,
      spawnInterval: 0.98,
      bugSpeed: [108, 165],
      maxBugs: 7,
      zigzag: 52,
      skyTop: "#0b1026",
      skyMid: "#1a1f4a",
      skyBot: "#0f2e3a",
      hillFar: "#0c1f29",
      hillMid: "#07151c",
      mist: "rgba(167, 139, 250, 0.14)",
      sunrays: false,
      waterfall: true,
      fireflies: 34,
      branchTop: "#3d2c3b",
      branchBot: "#221622",
      moss: "#34d399"
    }
  ];

  // Simple Web Audio synth + looping jungle background music (no external files)
  let audioCtx = null;
  let muted = false;
  let musicTimer = null;
  const MELODY = [262, 330, 392, 523, 392, 330, 294, 349, 440, 523, 440, 349];
  let noteStep = 0;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function startMusic() {
    if (muted || musicTimer) return;
    ensureAudio();
    musicTimer = setInterval(() => {
      if (muted || mode !== "playing") return;
      const freq = MELODY[noteStep % MELODY.length];
      noteStep++;
      playTone(freq, 0.22, "triangle", 0.032);
    }, 340);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function playTone(freq, duration, type = "sine", volume = 0.08, slideTo = null) {
    if (muted) return;
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  // Game state
  const MAX_LIVES = 5;
  const HIGH_SCORE_KEY = "chameleon_quad_high_score";
  const PROGRESS_KEY = "chameleon_quad_unlocked_level";
  let highScore = Number(localStorage.getItem(HIGH_SCORE_KEY) || 0);
  let unlockedLevel = Number(localStorage.getItem(PROGRESS_KEY) || 1);

  function saveProgress(nextUnlocked = unlockedLevel) {
    if (score > highScore) {
      highScore = score;
      localStorage.setItem(HIGH_SCORE_KEY, String(highScore));
    }
    if (nextUnlocked > unlockedLevel) {
      unlockedLevel = Math.min(LEVELS.length, nextUnlocked);
      localStorage.setItem(PROGRESS_KEY, String(unlockedLevel));
    }
  }

  let mode = "menu"; // menu | playing | levelclear | gameover | victory
  let levelIndex = 0;
  let score = 0;
  let caughtInLevel = 0;
  let lives = MAX_LIVES;
  let combo = 1;
  let maxCombo = 1;
  let colorIndex = 0;
  let spawnTimer = 0;
  let levelElapsed = 0;
  let time = 0;
  let lastTs = 0;

  const GROUND_Y = 492;
  const GRAVITY = 1350;
  const JUMP_FORCE = -590;

  let mouse = { x: W * 0.65, y: H * 0.35 };
  let keys = {};
  let chameleon = {
    x: 165,
    y: GROUND_Y - 40,
    vx: 0,
    vy: 0,
    pulse: 0,
    accel: 1600,
    maxSpeed: 290,
    friction: 0.86,
    onGround: true,
    invuln: 0,
    speedBoost: 0,
    shield: 0
  };

  // Level 1 platforms & obstacles
  const LEVEL1_PLATFORMS = [
    { x: 250, y: 390, w: 150, h: 18 },
    { x: 470, y: 325, w: 165, h: 18 },
    { x: 700, y: 265, w: 150, h: 18 }
  ];
  const LEVEL1_OBSTACLES = [
    { x: 345, y: GROUND_Y - 34, w: 46, h: 34 },
    { x: 605, y: GROUND_Y - 42, w: 52, h: 42 },
    { x: 805, y: GROUND_Y - 34, w: 44, h: 34 }
  ];
  const LEVEL1_COLLECTIBLES_TEMPLATE = [
    { x: 220, y: GROUND_Y - 26, type: "coin", value: 20 },
    { x: 300, y: 355, type: "coin", value: 20 },
    { x: 360, y: 355, type: "coin", value: 20 },
    { x: 520, y: 290, type: "coin", value: 20 },
    { x: 585, y: 290, type: "gem", value: 50 },
    { x: 750, y: 230, type: "coin", value: 20 },
    { x: 805, y: 230, type: "gem", value: 50 },
    { x: 485, y: GROUND_Y - 26, type: "coin", value: 20 },
    { x: 720, y: GROUND_Y - 26, type: "coin", value: 20 }
  ];
  const LEVEL2_PLATFORMS = [
    { x: 180, y: 400, w: 120, h: 18 },
    { x: 350, y: 335, w: 125, h: 18, baseX: 350, moveX: 48, speed: 1.7, phase: 0 },
    { x: 525, y: 270, w: 115, h: 18, baseY: 270, moveY: 36, speed: 2.1, phase: 1.4 },
    { x: 690, y: 330, w: 120, h: 18, baseX: 690, moveX: 42, speed: 1.9, phase: 2.2 },
    { x: 800, y: 245, w: 115, h: 18 }
  ];
  const LEVEL2_OBSTACLES = [
    { x: 265, y: GROUND_Y - 38, w: 46, h: 38 },
    { x: 420, y: GROUND_Y - 46, w: 50, h: 46 },
    { x: 575, y: GROUND_Y - 42, w: 52, h: 42 },
    { x: 735, y: GROUND_Y - 46, w: 50, h: 46 }
  ];
  const LEVEL2_COLLECTIBLES_TEMPLATE = [
    { x: 235, y: 365, type: "speed", value: 30 },
    { x: 410, y: 300, type: "coin", value: 20 },
    { x: 580, y: 235, type: "shield", value: 30 },
    { x: 748, y: 295, type: "coin", value: 20 },
    { x: 855, y: 210, type: "gem", value: 50 },
    { x: 345, y: GROUND_Y - 26, type: "coin", value: 20 },
    { x: 660, y: GROUND_Y - 26, type: "coin", value: 20 }
  ];
  const LEVEL2_ENEMIES_TEMPLATE = [
    { x: 200, y: GROUND_Y - 22, minX: 120, maxX: 255, vx: 130, r: 20 },
    { x: 330, y: GROUND_Y - 22, minX: 315, maxX: 412, vx: 145, r: 20 },
    { x: 500, y: GROUND_Y - 22, minX: 475, maxX: 568, vx: -155, r: 20 },
    { x: 675, y: GROUND_Y - 22, minX: 632, maxX: 728, vx: 165, r: 20 },
    { x: 830, y: 223, minX: 810, maxX: 895, vx: -95, r: 18 }
  ];
  const LEVEL2_FINISH = { x: 865, y: 196, r: 30 };

  const LEVEL3_PLATFORMS = [
    { x: 130, y: 410, w: 110, h: 18 },
    { x: 290, y: 345, w: 105, h: 18, baseX: 290, moveX: 55, speed: 2.2, phase: 0 },
    { x: 455, y: 275, w: 100, h: 18, baseY: 275, moveY: 48, speed: 2.4, phase: 1.1 },
    { x: 615, y: 225, w: 100, h: 18, baseX: 615, moveX: 45, speed: 2.3, phase: 2.0 },
    { x: 765, y: 310, w: 105, h: 18, baseY: 310, moveY: 40, speed: 2.6, phase: 0.7 },
    { x: 825, y: 190, w: 105, h: 18 }
  ];
  const LEVEL3_OBSTACLES = [
    { x: 215, y: GROUND_Y - 42, w: 46, h: 42 },
    { x: 365, y: GROUND_Y - 50, w: 52, h: 50, baseX: 365, moveX: 36, speed: 2.3, phase: 0 },
    { x: 520, y: GROUND_Y - 46, w: 50, h: 46, baseY: GROUND_Y - 46, moveY: 32, speed: 2.6, phase: 1.2 },
    { x: 675, y: GROUND_Y - 52, w: 52, h: 52, baseX: 675, moveX: 34, speed: 2.5, phase: 2.1 },
    { x: 825, y: GROUND_Y - 44, w: 48, h: 44 }
  ];
  const LEVEL3_COLLECTIBLES_TEMPLATE = [
    { x: 185, y: 375, type: "speed", value: 30 },
    { x: 342, y: 310, type: "coin", value: 20 },
    { x: 505, y: 240, type: "shield", value: 30 },
    { x: 665, y: 190, type: "gem", value: 50 },
    { x: 815, y: 275, type: "coin", value: 20 },
    { x: 878, y: 155, type: "gem", value: 50 },
    { x: 295, y: GROUND_Y - 26, type: "coin", value: 20 },
    { x: 595, y: GROUND_Y - 26, type: "gem", value: 50 },
    { x: 96, y: 150, type: "secret", value: 150 },
    { x: 560, y: 118, type: "secret", value: 150 }
  ];
  const LEVEL3_ENEMIES_TEMPLATE = [
    { x: 290, y: GROUND_Y - 22, minX: 268, maxX: 358, vx: 165, r: 20 },
    { x: 455, y: GROUND_Y - 22, minX: 422, maxX: 512, vx: -175, r: 20 },
    { x: 615, y: GROUND_Y - 22, minX: 576, maxX: 668, vx: 185, r: 20 },
    { x: 765, y: GROUND_Y - 22, minX: 732, maxX: 818, vx: -180, r: 20 },
    { x: 845, y: 168, minX: 830, maxX: 912, vx: -105, r: 18 }
  ];
  const LEVEL3_FINISH = { x: 878, y: 142, r: 30 };

  function getCourse(idx) {
    if (idx === 0) {
      return {
        platforms: LEVEL1_PLATFORMS,
        obstacles: LEVEL1_OBSTACLES,
        collectibles: LEVEL1_COLLECTIBLES_TEMPLATE,
        enemies: LEVEL1_ENEMIES_TEMPLATE,
        finish: LEVEL1_FINISH
      };
    }
    if (idx === 1) {
      return {
        platforms: LEVEL2_PLATFORMS,
        obstacles: LEVEL2_OBSTACLES,
        collectibles: LEVEL2_COLLECTIBLES_TEMPLATE,
        enemies: LEVEL2_ENEMIES_TEMPLATE,
        finish: LEVEL2_FINISH
      };
    }
    if (idx === 2) {
      return {
        platforms: LEVEL3_PLATFORMS,
        obstacles: LEVEL3_OBSTACLES,
        collectibles: LEVEL3_COLLECTIBLES_TEMPLATE,
        enemies: LEVEL3_ENEMIES_TEMPLATE,
        finish: LEVEL3_FINISH
      };
    }
    return null;
  }

  let collectibles = [];
  const LEVEL1_ENEMIES_TEMPLATE = [
    { x: 430, y: GROUND_Y - 22, minX: 398, maxX: 580, vx: 85, r: 20 },
    { x: 700, y: GROUND_Y - 22, minX: 665, maxX: 790, vx: -95, r: 20 }
  ];
  let enemies = [];
  let boss = null;
  let bossProjectiles = [];
  const LEVEL1_FINISH = { x: 825, y: 218, r: 30 };
  let tongue = { active: false, phase: "out", progress: 0, tx: 0, ty: 0, targetBug: null };
  let bugs = [];
  let particles = [];
  let popups = [];
  let fireflies = [];

  function initFireflies(count) {
    fireflies = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: 40 + Math.random() * (H - 120),
      r: 1.8 + Math.random() * 2.8,
      speed: 10 + Math.random() * 22,
      phase: Math.random() * Math.PI * 2
    }));
  }

  initFireflies(LEVELS[0].fireflies);

  function setActiveColor(idx) {
    colorIndex = idx;
    chameleon.pulse = 1;
    colorButtons.forEach((btn, i) => btn.classList.toggle("active", i === idx));
    playTone(320 + idx * 90, 0.08, "triangle", 0.05);
  }

  function updateHUD() {
    const lvl = LEVELS[levelIndex];
    levelDisplay.textContent = `${lvl.num} / ${LEVELS.length}`;
    scoreDisplay.textContent = score;
    if (bestDisplay) bestDisplay.textContent = Math.max(highScore, score);
    goalDisplay.textContent = `${caughtInLevel} / ${lvl.goal}`;
    comboDisplay.textContent = `x${combo}`;
    comboPill.classList.toggle("hot", combo >= 3);
    heartsDisplay.textContent =
      "❤️".repeat(Math.max(0, lives)) + "🖤".repeat(Math.max(0, MAX_LIVES - lives));
  }

  function hideOverlays() {
    startOverlay.classList.remove("active");
    instructionsOverlay.classList.remove("active");
    levelSelectOverlay.classList.remove("active");
    pauseOverlay.classList.remove("active");
    levelOverlay.classList.remove("active");
    endOverlay.classList.remove("active");
  }

  function togglePause() {
    if (mode === "playing") {
      mode = "paused";
      stopMusic();
      pauseOverlay.classList.add("active");
      pauseBtn.textContent = "▶";
    } else if (mode === "paused") {
      mode = "playing";
      pauseOverlay.classList.remove("active");
      pauseBtn.textContent = "⏸";
      startMusic();
    }
  }

  function showMenu() {
    hideOverlays();
    startOverlay.classList.add("active");
    mode = "menu";
  }

  function startLevelFromMenu(idx) {
    score = 0;
    lives = MAX_LIVES;
    combo = 1;
    maxCombo = 1;
    setActiveColor(0);
    startLevel(idx);
  }

  function startLevel(idx) {
    levelIndex = idx;
    caughtInLevel = 0;
    levelElapsed = 0;
    bugs = [];
    particles = [];
    popups = [];
    tongue.active = false;
    chameleon.x = 165;
    chameleon.y = GROUND_Y - 40;
    chameleon.vx = 0;
    chameleon.vy = 0;
    chameleon.onGround = true;
    chameleon.invuln = 0;
    chameleon.speedBoost = 0;
    chameleon.shield = 0;
    const course = getCourse(idx);
    collectibles = course
      ? course.collectibles.map((c, i) => ({ ...c, phase: i * 0.7 }))
      : [];
    enemies = course
      ? course.enemies.map((e) => ({ ...e }))
      : [];
    bossProjectiles = [];
    boss = idx === 1
      ? {
        name: "MISTY GUARDIAN",
        x: 680,
        y: GROUND_Y - 40,
        r: 36,
        hp: 5,
        maxHp: 5,
        vx: -115,
        attackTimer: 2.2,
        dashTimer: 0,
        hitFlash: 0,
        alive: true,
        isFinal: false
      }
      : idx === 2
        ? {
          name: "JUNGLE OVERLORD",
          x: 700,
          y: GROUND_Y - 44,
          r: 42,
          hp: 8,
          maxHp: 8,
          vx: -145,
          attackTimer: 1.8,
          dashTimer: 0,
          hitFlash: 0,
          alive: true,
          isFinal: true
        }
        : null;
    spawnTimer = 0.5;
    initFireflies(LEVELS[idx].fireflies);
    hideOverlays();
    mode = "playing";
    startMusic();
    updateHUD();
  }

  function startNewGame() {
    score = 0;
    lives = MAX_LIVES;
    combo = 1;
    maxCombo = 1;
    setActiveColor(0);
    startLevel(0);
  }

  function spawnBug() {
    const lvl = LEVELS[levelIndex];
    if (bugs.length >= lvl.maxBugs) return;
    const fromRight = Math.random() > 0.18;
    const colorIdx = Math.floor(Math.random() * COLORS.length);
    const speed = lvl.bugSpeed[0] + Math.random() * (lvl.bugSpeed[1] - lvl.bugSpeed[0]);
    const y = 70 + Math.random() * 270;
    bugs.push({
      x: fromRight ? W + 34 : -34,
      y,
      baseY: y,
      vx: fromRight ? -speed : speed,
      radius: 22,
      colorIdx,
      flapPhase: Math.random() * Math.PI * 2,
      amp: 12 + Math.random() * lvl.zigzag,
      freq: 2.2 + Math.random() * 2.2,
      caught: false
    });
  }

  function addParticles(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 190;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 3 + Math.random() * 4.5,
        color,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75
      });
    }
  }

  function addPopup(x, y, text, color = "#fde047") {
    popups.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  }

  function getMouthPos() {
    return { x: chameleon.x + 56, y: chameleon.y - 28 };
  }

  function shootTongue(x, y) {
    if (mode !== "playing" || tongue.active) return;

    // Check if clicking near the Level 2 mini-boss to hit it with tongue!
    if (boss && boss.alive && Math.hypot(boss.x - x, boss.y - y) < boss.r + 34) {
      tongue = {
        active: true,
        phase: "out",
        progress: 0,
        tx: boss.x,
        ty: boss.y,
        targetBug: null,
        hitBoss: true
      };
      playTone(540, 0.08, "sine", 0.06, 820);
      return;
    }

    // Check if clicking near a bug for generous aim assist
    let hit = null;
    let bestDist = 52;
    for (const bug of bugs) {
      if (bug.caught) continue;
      const d = Math.hypot(bug.x - x, bug.y - y);
      if (d < bestDist) {
        bestDist = d;
        hit = bug;
      }
    }

    tongue = {
      active: true,
      phase: "out",
      progress: 0,
      tx: hit ? hit.x : x,
      ty: hit ? hit.y : y,
      targetBug: hit
    };
    playTone(540, 0.08, "sine", 0.06, 820);
  }

  function handleBugHit(bug) {
    if (bug.colorIdx === colorIndex) {
      const pts = 10 * combo;
      score += pts;
      caughtInLevel++;
      combo = Math.min(4, combo + 1);
      maxCombo = Math.max(maxCombo, combo);
      addParticles(bug.x, bug.y, COLORS[bug.colorIdx].light, 18);
      addPopup(bug.x, bug.y - 16, combo === 4 ? `+${pts} QUAD!` : `+${pts}`, COLORS[bug.colorIdx].light);
      playTone(520 + combo * 100, 0.14, "sine", 0.09, 880 + combo * 80);

      if (caughtInLevel >= LEVELS[levelIndex].goal) {
        completeLevel();
      }
    } else {
      lives--;
      combo = 1;
      addParticles(bug.x, bug.y, "#fca5a5", 16);
      addPopup(bug.x, bug.y - 16, "WRONG COLOR!", "#f87171");
      playTone(210, 0.22, "sawtooth", 0.08, 110);

      if (lives <= 0) {
        gameOver();
      }
    }
    bugs = bugs.filter((b) => b !== bug);
    updateHUD();
  }

  function completeLevel() {
    const lvl = LEVELS[levelIndex];
    saveProgress(levelIndex + 2);
    if (levelIndex < LEVELS.length - 1) {
      mode = "levelclear";
      levelBadge.textContent = lvl.num === 2 ? "LEVEL 2 VICTORY" : `LEVEL ${lvl.num} CLEAR`;
      levelTitle.textContent = `${lvl.name} Conquered!`;
      levelSubtitle.textContent = lvl.nextHint;
      levelScore.textContent = score;
      levelTime.textContent = `${levelElapsed.toFixed(1)}s`;
      levelCombo.textContent = `x${maxCombo}`;
      levelOverlay.classList.add("active");
      playTone(523, 0.16, "triangle", 0.1, 784);
    } else {
      mode = "victory";
      endBadge.textContent = "🎉 VICTORY!";
      endTitle.textContent = "Congratulations, Jungle Champion!";
      endSubtitle.textContent = "You defeated the Jungle Overlord and conquered all 3 levels of Chameleon Quadrouple!";
      endScore.textContent = score;
      endLevel.textContent = "All 3 Levels Clear";
      endOverlay.classList.add("active");
      for (let i = 0; i < 6; i++) {
        addParticles(
          160 + i * 130,
          140 + (i % 2) * 80,
          COLORS[i % COLORS.length].light,
          20
        );
      }
      playTone(659, 0.25, "triangle", 0.12, 1046);
    }
  }

  function gameOver(reason = "Match your chameleon's color before shooting a bug!") {
    saveProgress();
    mode = "gameover";
    endBadge.textContent = "GAME OVER";
    endTitle.textContent = "Out of Lives!";
    endSubtitle.textContent = reason;
    endScore.textContent = score;
    endLevel.textContent = `Level ${LEVELS[levelIndex].num}`;
    endOverlay.classList.add("active");
  }

  function damageBoss(amount) {
    if (!boss || !boss.alive) return;
    boss.hp -= amount;
    boss.hitFlash = 0.25;
    addParticles(boss.x, boss.y, "#fde047", 16);
    addPopup(boss.x, boss.y - 44, `-${amount} HP`, "#fde047");
    playTone(300, 0.14, "square", 0.08, 190);
    if (boss.hp <= 0) {
      boss.hp = 0;
      boss.alive = false;
      const bonus = boss.isFinal ? 500 : 200;
      score += bonus;
      addParticles(boss.x, boss.y, "#a78bfa", 36);
      addPopup(boss.x, boss.y - 48, `+${bonus} ${boss.isFinal ? "FINAL BOSS DEFEATED!" : "BOSS DEFEATED!"}`, "#fde047");
      playTone(523, 0.28, "triangle", 0.12, 1046);
      updateHUD();
      if (boss.isFinal) {
        completeLevel();
      }
    }
  }

  function update(dt) {
    time += dt;
    if (chameleon.pulse > 0) chameleon.pulse = Math.max(0, chameleon.pulse - dt * 3);

    // Fireflies always drift for living jungle feel
    for (const f of fireflies) {
      f.x -= f.speed * dt * 0.45;
      f.y += Math.sin(time * 1.4 + f.phase) * 10 * dt;
      if (f.x < -10) f.x = W + 10;
    }

    if (mode !== "playing") return;

    levelElapsed += dt;

    // Horizontal movement (Arrow keys / WASD)
    let dx = 0;
    if (keys["ArrowLeft"] || keys["a"] || keys["A"]) dx -= 1;
    if (keys["ArrowRight"] || keys["d"] || keys["D"]) dx += 1;

    // Power-up timers
    if (chameleon.speedBoost > 0) chameleon.speedBoost = Math.max(0, chameleon.speedBoost - dt);
    if (chameleon.shield > 0) chameleon.shield = Math.max(0, chameleon.shield - dt);

    const activeAccel = chameleon.speedBoost > 0 ? chameleon.accel * 1.45 : chameleon.accel;
    const activeMaxSpeed = chameleon.speedBoost > 0 ? chameleon.maxSpeed * 1.5 : chameleon.maxSpeed;

    if (dx !== 0) {
      chameleon.vx += dx * activeAccel * dt;
    } else {
      const damp = Math.pow(chameleon.friction, dt * 60);
      chameleon.vx *= damp;
    }
    chameleon.vx = Math.max(-activeMaxSpeed, Math.min(activeMaxSpeed, chameleon.vx));

    // Jump with Space / ArrowUp / W
    if (chameleon.onGround && (keys[" "] || keys["ArrowUp"] || keys["w"] || keys["W"])) {
      chameleon.vy = JUMP_FORCE;
      chameleon.onGround = false;
      playTone(360, 0.12, "sine", 0.06, 620);
    }

    // Gravity
    const prevBottom = chameleon.y + 40;
    chameleon.vy += GRAVITY * dt;
    chameleon.x += chameleon.vx * dt;
    chameleon.y += chameleon.vy * dt;

    // Screen horizontal limits
    const minX = 72;
    const maxX = W - 88;
    if (chameleon.x < minX) { chameleon.x = minX; chameleon.vx = 0; }
    if (chameleon.x > maxX) { chameleon.x = maxX; chameleon.vx = 0; }
    if (chameleon.y < 64) { chameleon.y = 64; chameleon.vy = 0; }

    // Ground & platform collisions
    chameleon.onGround = false;
    const playerLeft = chameleon.x - 30;
    const playerRight = chameleon.x + 30;
    const playerBottom = chameleon.y + 40;

    const course = getCourse(levelIndex);
    if (course) {
      // Animate moving platforms
      for (const p of course.platforms) {
        const oldX = p.x;
        if (p.moveX) {
          p.x = p.baseX + Math.sin(time * p.speed + p.phase) * p.moveX;
        }
        if (p.moveY) {
          p.y = p.baseY + Math.sin(time * p.speed + p.phase) * p.moveY;
        }
        p.dx = p.x - oldX;
      }

      // Animate moving obstacles & traps
      for (const o of course.obstacles) {
        if (o.moveX) {
          o.x = o.baseX + Math.sin(time * o.speed + o.phase) * o.moveX;
        }
        if (o.moveY) {
          o.y = o.baseY + Math.sin(time * o.speed + o.phase) * o.moveY;
        }
      }
    }

    if (course && chameleon.vy >= 0) {
      for (const p of course.platforms) {
        if (
          playerRight > p.x &&
          playerLeft < p.x + p.w &&
          prevBottom <= p.y + 12 &&
          playerBottom >= p.y
        ) {
          chameleon.y = p.y - 40;
          chameleon.vy = 0;
          chameleon.x += p.dx || 0;
          chameleon.onGround = true;
          break;
        }
      }
    }

    if (chameleon.y + 40 >= GROUND_Y) {
      chameleon.y = GROUND_Y - 40;
      chameleon.vy = 0;
      chameleon.onGround = true;
    }

    // Invulnerability timer
    if (chameleon.invuln > 0) chameleon.invuln = Math.max(0, chameleon.invuln - dt);

    // Obstacle collision detection (blocked when shield active)
    if (course && chameleon.invuln <= 0 && chameleon.shield <= 0) {
      const pTop = chameleon.y - 24;
      const pBot = chameleon.y + 38;
      for (const o of course.obstacles) {
        if (
          playerRight > o.x &&
          playerLeft < o.x + o.w &&
          pBot > o.y &&
          pTop < o.y + o.h
        ) {
          lives--;
          combo = 1;
          chameleon.invuln = 1.25;
          chameleon.vy = -340;
          addParticles(chameleon.x, chameleon.y + 10, "#fca5a5", 16);
          addPopup(chameleon.x, chameleon.y - 36, "OUCH!", "#f87171");
          playTone(180, 0.22, "sawtooth", 0.09, 95);
          updateHUD();
          if (lives <= 0) {
            gameOver();
            return;
          }
          break;
        }
      }
    }

    // Collectible coins & gems
    if (course) {
      for (let i = collectibles.length - 1; i >= 0; i--) {
        const item = collectibles[i];
        const bobY = item.y + Math.sin(time * 4 + item.phase) * 5;
        const dist = Math.hypot(chameleon.x - item.x, chameleon.y - bobY);
        if (dist < 42) {
          score += item.value;
          if (item.type === "speed") {
            chameleon.speedBoost = 6;
            addParticles(item.x, bobY, "#fde047", 18);
            addPopup(item.x, bobY - 18, "SPEED BOOST!", "#fde047");
            playTone(540, 0.16, "triangle", 0.09, 1040);
          } else if (item.type === "shield") {
            chameleon.shield = 6;
            addParticles(item.x, bobY, "#38bdf8", 18);
            addPopup(item.x, bobY - 18, "SHIELD ON!", "#38bdf8");
            playTone(420, 0.2, "sine", 0.09, 860);
          } else if (item.type === "secret") {
            addParticles(item.x, bobY, "#e879f9", 26);
            addPopup(item.x, bobY - 20, `SECRET! +${item.value}`, "#f0abfc");
            playTone(659, 0.2, "triangle", 0.11, 1318);
          } else {
            const isGem = item.type === "gem";
            addParticles(item.x, bobY, isGem ? "#6ee7b7" : "#fde047", isGem ? 16 : 10);
            addPopup(
              item.x,
              bobY - 16,
              isGem ? `+${item.value} GEM!` : `+${item.value}`,
              isGem ? "#34d399" : "#facc15"
            );
            playTone(isGem ? 740 : 620, 0.12, "sine", 0.08, isGem ? 1120 : 880);
          }
          collectibles.splice(i, 1);
          updateHUD();
        }
      }
    }

    // Patrolling enemies — reduce 1 life when hit
    if (course) {
      for (const e of enemies) {
        e.x += e.vx * dt;
        if (e.x <= e.minX) {
          e.x = e.minX;
          e.vx = Math.abs(e.vx);
        } else if (e.x >= e.maxX) {
          e.x = e.maxX;
          e.vx = -Math.abs(e.vx);
        }

        const dist = Math.hypot(chameleon.x - e.x, chameleon.y + 8 - e.y);
        if (chameleon.invuln <= 0 && chameleon.shield <= 0 && dist < e.r + 24) {
          lives--;
          combo = 1;
          chameleon.invuln = 1.4;
          chameleon.vy = -340;
          addParticles(chameleon.x, chameleon.y, "#f87171", 18);
          addPopup(chameleon.x, chameleon.y - 36, "-1 LIFE", "#f87171");
          playTone(150, 0.24, "sawtooth", 0.1, 80);
          updateHUD();
          if (lives <= 0) {
            gameOver("You ran out of health! Jump over enemies to survive.");
            return;
          }
          break;
        }
      }
    }

    // Level 2 Mini-Boss update (patrol, dash charge, projectile attack)
    if (boss && boss.alive) {
      if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - dt);

      boss.attackTimer -= dt;
      if (boss.attackTimer <= 0) {
        boss.attackTimer = 2.4;
        // Alternate between dash charge and spore projectile
        if (Math.random() < 0.5) {
          boss.dashTimer = 0.7;
          boss.vx = boss.x > chameleon.x ? -290 : 290;
          addPopup(boss.x, boss.y - 46, "CHARGE!", "#f97316");
        } else {
          const dir = chameleon.x < boss.x ? -1 : 1;
          bossProjectiles.push({
            x: boss.x + dir * 32,
            y: boss.y - 4,
            vx: dir * 240,
            r: 10
          });
          playTone(260, 0.12, "sawtooth", 0.07, 160);
        }
      }

      if (boss.dashTimer > 0) {
        boss.dashTimer -= dt;
        if (boss.dashTimer <= 0) {
          boss.vx = boss.vx >= 0 ? 115 : -115;
        }
      }

      boss.x += boss.vx * dt;
      if (boss.x < 120) { boss.x = 120; boss.vx = Math.abs(boss.vx); }
      if (boss.x > W - 120) { boss.x = W - 120; boss.vx = -Math.abs(boss.vx); }

      // Player vs Boss collision (stomp from above damages boss!)
      const bDist = Math.hypot(chameleon.x - boss.x, chameleon.y + 8 - boss.y);
      if (bDist < boss.r + 28) {
        if (chameleon.vy > 0 && chameleon.y < boss.y - 16) {
          chameleon.vy = -460;
          damageBoss(1);
        } else if (chameleon.invuln <= 0 && chameleon.shield <= 0) {
          lives--;
          combo = 1;
          chameleon.invuln = 1.4;
          chameleon.vy = -340;
          addParticles(chameleon.x, chameleon.y, "#f87171", 18);
          addPopup(chameleon.x, chameleon.y - 36, "-1 LIFE", "#f87171");
          playTone(150, 0.24, "sawtooth", 0.1, 80);
          updateHUD();
          if (lives <= 0) {
            gameOver("The Misty Guardian defeated you!");
            return;
          }
        }
      }
    }

    // Boss projectiles
    for (let i = bossProjectiles.length - 1; i >= 0; i--) {
      const pr = bossProjectiles[i];
      pr.x += pr.vx * dt;
      if (pr.x < -30 || pr.x > W + 30) {
        bossProjectiles.splice(i, 1);
        continue;
      }
      if (Math.hypot(chameleon.x - pr.x, chameleon.y - pr.y) < pr.r + 24) {
        bossProjectiles.splice(i, 1);
        if (chameleon.invuln <= 0 && chameleon.shield <= 0) {
          lives--;
          combo = 1;
          chameleon.invuln = 1.4;
          addPopup(chameleon.x, chameleon.y - 36, "-1 LIFE", "#f87171");
          playTone(170, 0.2, "sawtooth", 0.08, 90);
          updateHUD();
          if (lives <= 0) {
            gameOver("Hit by the Misty Guardian's attack!");
            return;
          }
        }
      }
    }

    // Finish Point collision — show Level Completed!
    if (course) {
      const fDist = Math.hypot(chameleon.x - course.finish.x, chameleon.y - course.finish.y);
      if (fDist < course.finish.r + 28) {
        addParticles(course.finish.x, course.finish.y, "#fde047", 28);
        playTone(587, 0.16, "triangle", 0.1, 880);
        completeLevel();
        return;
      }
    }

    // Spawn bugs
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnBug();
      spawnTimer = LEVELS[levelIndex].spawnInterval * (0.78 + Math.random() * 0.45);
    }

    // Update bugs
    for (let i = bugs.length - 1; i >= 0; i--) {
      const b = bugs[i];
      if (!b.caught) {
        b.x += b.vx * dt;
        b.y = b.baseY + Math.sin(time * b.freq + b.flapPhase) * b.amp;
        b.flapPhase += dt * 16;
      }
      if (b.x < -60 || b.x > W + 60) {
        bugs.splice(i, 1);
      }
    }

    // Update tongue
    if (tongue.active) {
      const speed = 7.2;
      if (tongue.phase === "out") {
        if (tongue.targetBug && !bugs.includes(tongue.targetBug)) {
          tongue.targetBug = null;
        }
        if (tongue.targetBug) {
          tongue.tx = tongue.targetBug.x;
          tongue.ty = tongue.targetBug.y;
        }
        tongue.progress += dt * speed;
        if (tongue.progress >= 1) {
          tongue.progress = 1;
          tongue.phase = "in";
          if (tongue.targetBug) {
            tongue.targetBug.caught = true;
          }
        }
      } else {
        tongue.progress -= dt * speed * 1.15;
        if (tongue.targetBug) {
          const m = getMouthPos();
          tongue.targetBug.x = m.x + (tongue.tx - m.x) * Math.max(0, tongue.progress);
          tongue.targetBug.y = m.y + (tongue.ty - m.y) * Math.max(0, tongue.progress);
        }
        if (tongue.progress <= 0) {
          tongue.active = false;
          if (tongue.hitBoss) {
            damageBoss(1);
            tongue.hitBoss = false;
          } else if (tongue.targetBug) {
            handleBugHit(tongue.targetBug);
            tongue.targetBug = null;
          }
        }
      }
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 42 * dt;
      pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }
  }

  function drawJungleBackground() {
    const lvl = LEVELS[levelIndex];

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, lvl.skyTop);
    sky.addColorStop(0.55, lvl.skyMid);
    sky.addColorStop(1, lvl.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Sunbeams / moonlight rays
    if (lvl.sunrays) {
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const rx = 140 + i * 210 + Math.sin(time * 0.35 + i) * 18;
        const grad = ctx.createLinearGradient(rx, 0, rx + 90, H);
        grad.addColorStop(0, "rgba(254, 240, 138, 0.14)");
        grad.addColorStop(1, "rgba(254, 240, 138, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx + 95, 0);
        ctx.lineTo(rx + 230, H);
        ctx.lineTo(rx + 85, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Optional distant waterfall (Levels 2 & 3)
    if (lvl.waterfall) {
      ctx.save();
      const wfGrad = ctx.createLinearGradient(620, 120, 620, 480);
      wfGrad.addColorStop(0, "rgba(186, 230, 253, 0.36)");
      wfGrad.addColorStop(1, "rgba(56, 189, 248, 0.12)");
      ctx.fillStyle = wfGrad;
      ctx.fillRect(640, 160, 72, 340);
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      for (let i = 0; i < 6; i++) {
        const sy = 160 + ((time * 95 + i * 58) % 320);
        ctx.fillRect(648 + (i % 3) * 18, sy, 8, 28);
      }
      ctx.restore();
    }

    // Far canopy hills
    ctx.fillStyle = lvl.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 320);
    for (let x = 0; x <= W; x += 60) {
      ctx.lineTo(x, 305 + Math.sin(x * 0.011 + 1.2) * 32);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Mid jungle silhouettes & trunks
    ctx.fillStyle = lvl.hillMid;
    const trunks = [75, 290, 520, 790, 910];
    for (const tx of trunks) {
      ctx.fillRect(tx, 90, 34, H - 90);
    }
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 415);
    for (let x = 0; x <= W; x += 50) {
      ctx.lineTo(x, 405 + Math.sin(x * 0.016 + 0.4) * 26);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Mist layer
    const mist = ctx.createLinearGradient(0, 290, 0, H);
    mist.addColorStop(0, "rgba(255,255,255,0)");
    mist.addColorStop(1, lvl.mist);
    ctx.fillStyle = mist;
    ctx.fillRect(0, 290, W, H - 290);

    // Hanging swaying vines
    ctx.strokeStyle = lvl.num === 3 ? "#134e4a" : "#15803d";
    ctx.lineWidth = 4;
    const vineXs = [130, 360, 580, 845];
    vineXs.forEach((vx, idx) => {
      const sway = Math.sin(time * 0.9 + idx * 1.3) * 14;
      const len = 135 + (idx % 2) * 75;
      ctx.beginPath();
      ctx.moveTo(vx, 0);
      ctx.quadraticCurveTo(vx + sway * 0.6, len * 0.5, vx + sway, len);
      ctx.stroke();

      // Small leaves on vine
      ctx.fillStyle = lvl.moss;
      ctx.beginPath();
      ctx.ellipse(vx + sway, len, 10, 5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Fireflies / glowing pollen
    for (const f of fireflies) {
      const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * 3 + f.phase));
      ctx.fillStyle = lvl.num === 3
        ? `rgba(167, 243, 208, ${alpha})`
        : `rgba(254, 240, 138, ${alpha * 0.85})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lush foreground mossy branch where chameleon sits
    const brGrad = ctx.createLinearGradient(0, 420, 0, 495);
    brGrad.addColorStop(0, lvl.branchTop);
    brGrad.addColorStop(1, lvl.branchBot);
    ctx.fillStyle = brGrad;
    ctx.beginPath();
    ctx.moveTo(-10, 448);
    ctx.quadraticCurveTo(210, 422, 430, 466);
    ctx.lineTo(430, 510);
    ctx.quadraticCurveTo(210, 462, -10, 494);
    ctx.closePath();
    ctx.fill();

    // Winding colorful jungle tube across the scene
    drawWindingTube();

    // Ground floor, platforms, obstacles, collectibles, enemies & finish
    const course = getCourse(levelIndex);
    if (course) {
      drawCourse(course);
    }

    // Moss highlight on branch
    ctx.fillStyle = lvl.moss;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(150, 441, 105, 8, -0.04, 0, Math.PI * 2);
    ctx.ellipse(295, 452, 60, 6, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Corner tropical leaf framing
    drawCornerLeaf(20, 18, 0.35, 1.0, "#166534");
    drawCornerLeaf(W - 25, 22, 2.75, 1.05, "#14532d");
  }

  function drawCourse(course) {
    // Ground floor strip
    ctx.fillStyle = levelIndex === 2 ? "#1e1b4b" : levelIndex === 1 ? "#0b3b3c" : "#1e3a29";
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = levelIndex === 2 ? "#a855f7" : levelIndex === 1 ? "#2dd4bf" : "#4ade80";
    ctx.fillRect(0, GROUND_Y, W, 6);

    // Platforms
    for (const p of course.platforms) {
      ctx.fillStyle = levelIndex === 2 ? "#312e81" : levelIndex === 1 ? "#334155" : "#5c3a21";
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, 8);
      ctx.fill();
      ctx.fillStyle = levelIndex === 2 ? "#34d399" : levelIndex === 1 ? "#2dd4bf" : "#4ade80";
      ctx.beginPath();
      ctx.roundRect(p.x + 2, p.y, p.w - 4, 6, 4);
      ctx.fill();
    }

    // Spiky jungle rock obstacles
    for (const o of course.obstacles) {
      ctx.save();
      ctx.fillStyle = "#475569";
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(o.x, o.y + o.h);
      ctx.lineTo(o.x + o.w * 0.25, o.y + 6);
      ctx.lineTo(o.x + o.w * 0.5, o.y);
      ctx.lineTo(o.x + o.w * 0.78, o.y + 8);
      ctx.lineTo(o.x + o.w, o.y + o.h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Coins & collectible gems
    for (const item of collectibles) {
      const bobY = item.y + Math.sin(time * 4 + item.phase) * 5;
      ctx.save();
      ctx.translate(item.x, bobY);
      if (item.type === "coin") {
        ctx.fillStyle = "rgba(250, 204, 21, 0.28)";
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#facc15";
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fef9c3";
        ctx.beginPath();
        ctx.arc(-3, -3, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.type === "speed") {
        ctx.fillStyle = "rgba(250, 204, 21, 0.35)";
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#facc15";
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(3, -14);
        ctx.lineTo(-8, 2);
        ctx.lineTo(0, 2);
        ctx.lineTo(-3, 14);
        ctx.lineTo(8, -2);
        ctx.lineTo(0, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.type === "shield") {
        ctx.fillStyle = "rgba(56, 189, 248, 0.32)";
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0ea5e9";
        ctx.strokeStyle = "#bae6fd";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(11, -7);
        ctx.lineTo(9, 6);
        ctx.lineTo(0, 14);
        ctx.lineTo(-9, 6);
        ctx.lineTo(-11, -7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.type === "secret") {
        ctx.fillStyle = "rgba(232, 121, 249, 0.38)";
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fde047";
        ctx.strokeStyle = "#f0abfc";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const outerA = (i * 2 * Math.PI) / 5 - Math.PI / 2;
          const innerA = outerA + Math.PI / 5;
          ctx.lineTo(Math.cos(outerA) * 14, Math.sin(outerA) * 14);
          ctx.lineTo(Math.cos(innerA) * 6, Math.sin(innerA) * 6);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(52, 211, 153, 0.3)";
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#10b981";
        ctx.strokeStyle = "#a7f3d0";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(11, 0);
        ctx.lineTo(0, 13);
        ctx.lineTo(-11, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Patrolling enemy beetles
    for (const e of enemies) {
      const step = Math.sin(time * 12) * 3;
      ctx.save();
      ctx.translate(e.x, e.y);

      // Glow aura
      ctx.fillStyle = "rgba(239, 68, 68, 0.25)";
      ctx.beginPath();
      ctx.arc(0, 0, e.r + 8, 0, Math.PI * 2);
      ctx.fill();

      // Legs
      ctx.strokeStyle = "#1e1b4b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-12, 10); ctx.lineTo(-16, 20 + step);
      ctx.moveTo(0, 12); ctx.lineTo(0, 21 - step);
      ctx.moveTo(12, 10); ctx.lineTo(16, 20 + step);
      ctx.stroke();

      // Dark spiky shell body
      ctx.fillStyle = "#7f1d1d";
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, e.r, Math.PI, 0);
      ctx.lineTo(e.r, 10);
      ctx.lineTo(-e.r, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing angry eyes facing movement direction
      const dir = e.vx >= 0 ? 1 : -1;
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(dir * 7, -2, 3.5, 0, Math.PI * 2);
      ctx.arc(dir * 13, -1, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // Finish Point (glowing golden portal)
    const fin = course.finish;
    const pulse = 1 + Math.sin(time * 4.5) * 0.1;
    ctx.save();
    ctx.translate(fin.x, fin.y);
    ctx.scale(pulse, pulse);

    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, fin.r + 18);
    glow.addColorStop(0, "rgba(250, 204, 21, 0.8)");
    glow.addColorStop(1, "rgba(250, 204, 21, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, fin.r + 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 4;
    ctx.fillStyle = "rgba(22, 163, 74, 0.72)";
    ctx.beginPath();
    ctx.arc(0, 0, fin.r - 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fef9c3";
    ctx.font = "900 11px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("FINISH", 0, 4);
    ctx.restore();
  }

  function drawWindingTube() {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Outer tube shadow/border
    ctx.beginPath();
    ctx.moveTo(40, 520);
    ctx.bezierCurveTo(240, 520, 260, 220, 480, 260);
    ctx.bezierCurveTo(680, 295, 700, 120, 920, 140);
    ctx.strokeStyle = "rgba(5, 46, 22, 0.72)";
    ctx.lineWidth = 42;
    ctx.stroke();

    // Colorful main tube body
    const tubeGrad = ctx.createLinearGradient(40, 520, 920, 140);
    tubeGrad.addColorStop(0, "#16a34a");
    tubeGrad.addColorStop(0.35, "#facc15");
    tubeGrad.addColorStop(0.7, "#38bdf8");
    tubeGrad.addColorStop(1, "#a78bfa");
    ctx.strokeStyle = tubeGrad;
    ctx.lineWidth = 32;
    ctx.stroke();

    // Glossy inner highlight stripe
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.restore();
  }

  function drawCornerLeaf(x, y, angle, scale, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + Math.sin(time * 0.7) * 0.03);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(85, -38, 165, 12);
    ctx.quadraticCurveTo(85, 52, 0, 0);
    ctx.fill();
    ctx.strokeStyle = "rgba(134, 239, 172, 0.3)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(75, 2, 148, 10);
    ctx.stroke();
    ctx.restore();
  }

  function drawChameleon() {
    const c = COLORS[colorIndex];
    const x = chameleon.x;
    const y = chameleon.y;
    const bounce = Math.sin(time * 3.2) * 3;
    const scale = 1 + chameleon.pulse * 0.08;

    ctx.save();
    if (chameleon.invuln > 0 && Math.floor(chameleon.invuln * 14) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }
    ctx.translate(x, y + bounce);
    ctx.scale(scale, scale);

    // Subtle color glow aura
    const aura = ctx.createRadialGradient(0, -10, 10, 0, -10, 92);
    aura.addColorStop(0, chameleon.speedBoost > 0 ? "rgba(250, 204, 21, 0.72)" : c.glow);
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -10, 92, 0, Math.PI * 2);
    ctx.fill();

    // Temporary shield bubble
    if (chameleon.shield > 0) {
      ctx.save();
      ctx.strokeStyle = "#38bdf8";
      ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(6, -6, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Curled tail
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-42, 6);
    ctx.bezierCurveTo(-96, 10, -102, -38, -72, -44);
    ctx.bezierCurveTo(-50, -48, -46, -22, -62, -18);
    ctx.stroke();

    // Legs gripping branch
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-18, 22);
    ctx.lineTo(-22, 42);
    ctx.moveTo(22, 18);
    ctx.lineTo(28, 38);
    ctx.stroke();

    // Body
    ctx.fillStyle = c.main;
    ctx.beginPath();
    ctx.ellipse(-2, 0, 48, 30, -0.06, 0, Math.PI * 2);
    ctx.fill();

    // Dorsal crest stripes
    ctx.fillStyle = c.light;
    for (let i = -32; i <= 18; i += 14) {
      ctx.beginPath();
      ctx.ellipse(i, -20 + Math.abs(i) * 0.08, 6, 10, -0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Belly highlight
    ctx.fillStyle = c.light;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.ellipse(0, 14, 34, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Head
    ctx.fillStyle = c.main;
    ctx.beginPath();
    ctx.moveTo(28, -28);
    ctx.quadraticCurveTo(64, -36, 70, -8);
    ctx.quadraticCurveTo(62, 16, 28, 10);
    ctx.closePath();
    ctx.fill();

    // Helmet crest
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.moveTo(22, -26);
    ctx.lineTo(42, -46);
    ctx.lineTo(54, -22);
    ctx.closePath();
    ctx.fill();

    // Big rotating chameleon eye tracking cursor
    const eyeX = 48;
    const eyeY = -16;
    const ang = Math.atan2(mouse.y - (y + eyeY), mouse.x - (x + eyeX));
    ctx.fillStyle = c.light;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(eyeX + Math.cos(ang) * 3.5, eyeY + Math.sin(ang) * 3.5, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawTongue() {
    if (!tongue.active) return;
    const m = getMouthPos();
    const ex = m.x + (tongue.tx - m.x) * tongue.progress;
    const ey = m.y + (tongue.ty - m.y) * tongue.progress;

    ctx.save();
    ctx.strokeStyle = "#f472b6";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(m.x, m.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.fillStyle = "#ec4899";
    ctx.beginPath();
    ctx.arc(ex, ey, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBugs() {
    for (const b of bugs) {
      const c = COLORS[b.colorIdx];
      const wing = Math.sin(b.flapPhase) * 9;

      ctx.save();
      ctx.translate(b.x, b.y);

      // Glow ring
      ctx.fillStyle = c.glow;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius + 7, 0, Math.PI * 2);
      ctx.fill();

      // Wings
      ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
      ctx.beginPath();
      ctx.ellipse(-6, -12 + wing * 0.35, 13, 8, -0.5, 0, Math.PI * 2);
      ctx.ellipse(6, -12 - wing * 0.35, 13, 8, 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Body
      ctx.fillStyle = c.main;
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius - 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cute eyes
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(-5, -2, 2.5, 0, Math.PI * 2);
      ctx.arc(5, -2, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function drawParticlesAndPopups() {
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = "center";
    ctx.font = "900 18px 'Segoe UI', system-ui, sans-serif";
    for (const pop of popups) {
      ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
      ctx.strokeStyle = "rgba(0,0,0,0.65)";
      ctx.lineWidth = 4;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawBossAndProjectiles() {
    // Projectiles
    for (const pr of bossProjectiles) {
      ctx.save();
      ctx.fillStyle = "rgba(249, 115, 22, 0.35)";
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r + 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f97316";
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (!boss || !boss.alive) return;

    // Mini-boss body (Misty Guardian giant beetle)
    ctx.save();
    ctx.translate(boss.x, boss.y);

    ctx.fillStyle = boss.hitFlash > 0 ? "#fef08a" : "#581c87";
    ctx.strokeStyle = "#e879f9";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, boss.r, Math.PI, 0);
    ctx.lineTo(boss.r, 18);
    ctx.lineTo(-boss.r, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing eyes
    const dir = boss.vx >= 0 ? 1 : -1;
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(dir * 12, -6, 6, 0, Math.PI * 2);
    ctx.arc(dir * 23, -4, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Boss Health Bar at top center
    const barW = 280;
    const barH = 16;
    const barX = (W - barW) / 2;
    const barY = 26;
    const ratio = boss.hp / boss.maxHp;

    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    ctx.strokeStyle = "rgba(232, 121, 249, 0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = ratio > 0.4 ? "#a855f7" : "#ef4444";
    ctx.beginPath();
    ctx.roundRect(barX + 2, barY + 2, Math.max(0, (barW - 4) * ratio), barH - 4, 6);
    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.font = "900 12px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${boss.name || "BOSS"}  ${boss.hp}/${boss.maxHp}`, W / 2, barY - 7);
    ctx.restore();
  }

  function draw() {
    drawJungleBackground();
    drawBossAndProjectiles();
    drawTongue();
    drawBugs();
    drawChameleon();
    drawParticlesAndPopups();
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // Event listeners
  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H
    };
  }

  canvas.addEventListener("mousemove", (e) => {
    mouse = getCanvasPos(e);
  });

  canvas.addEventListener("pointerdown", (e) => {
    const pos = getCanvasPos(e);
    mouse = pos;
    shootTongue(pos.x, pos.y);
  });

  window.addEventListener("keydown", (e) => {
    keys[e.key] = true;
    if ([" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
    }
    if (e.key === "1") setActiveColor(0);
    else if (e.key === "2") setActiveColor(1);
    else if (e.key === "3") setActiveColor(2);
    else if (e.key === "4") setActiveColor(3);
    else if (e.key === "p" || e.key === "P" || e.key === "Escape") togglePause();
  });

  window.addEventListener("keyup", (e) => {
    keys[e.key] = false;
  });

  colorButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setActiveColor(Number(btn.dataset.color));
    });
  });

  startBtn.addEventListener("click", () => startLevelFromMenu(0));
  levelSelectBtn.addEventListener("click", () => {
    hideOverlays();
    levelSelectOverlay.classList.add("active");
    playTone(420, 0.08, "triangle", 0.05);
  });
  instructionsBtn.addEventListener("click", () => {
    hideOverlays();
    instructionsOverlay.classList.add("active");
    playTone(420, 0.08, "triangle", 0.05);
  });
  instructionsBackBtn.addEventListener("click", showMenu);
  levelSelectBackBtn.addEventListener("click", showMenu);
  instructionsPlayBtn.addEventListener("click", () => startLevelFromMenu(0));
  levelCards.forEach((card) => {
    card.addEventListener("click", () => {
      const idx = Number(card.dataset.level);
      playTone(520 + idx * 80, 0.1, "triangle", 0.07);
      startLevelFromMenu(idx);
    });
  });
  nextLevelBtn.addEventListener("click", () => startLevel(levelIndex + 1));
  restartBtn.addEventListener("click", startNewGame);

  pauseBtn.addEventListener("click", togglePause);
  resumeBtn.addEventListener("click", togglePause);
  pauseRestartBtn.addEventListener("click", () => {
    pauseBtn.textContent = "⏸";
    startLevelFromMenu(levelIndex);
  });
  pauseMenuBtn.addEventListener("click", () => {
    pauseBtn.textContent = "⏸";
    stopMusic();
    showMenu();
  });

  muteBtn.addEventListener("click", () => {
    muted = !muted;
    muteBtn.textContent = muted ? "🔇" : "🔊";
    muteBtn.title = muted ? "Sound OFF (click to turn ON)" : "Sound ON (click to turn OFF)";
    if (muted) stopMusic();
    else if (mode === "playing") startMusic();
  });

  updateHUD();
  requestAnimationFrame(loop);
})();
