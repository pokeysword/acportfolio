/* =====================================================
   Skiddo Runner · minijuego estilo T-Rex de Google
   Skiddo corre, salta Sudowoodo y se mete en su Pokéball
   para esquivar a los Fletchling que vuelan a la altura
   de la cabeza.
   ===================================================== */

(() => {
  "use strict";

  const modal = document.getElementById("game-modal");
  const openBtn = document.getElementById("game-open");
  const canvas = document.getElementById("game-canvas");

  if (!modal || !openBtn || !canvas) return;

  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const GROUND = 196;

  const INK = "#2a2438";
  const PAPER = "#f6efdc";
  const RED = "#cf3f56";

  const GRAVITY = 0.6;
  const JUMP_V = -11.5;

  const closeBtn = modal.querySelector(".modal-close");
  const jumpBtn = modal.querySelector("[data-game-jump]");
  const duckBtn = modal.querySelector("[data-game-duck]");
  const shinyStar = modal.querySelector(".modal-shiny");

  /* ---------- Textos del juego (ES / EN) ---------- */
  const TEXTS = {
    start: { es: "Pulsa ESPACIO o toca para empezar", en: "Press SPACE or tap to start" },
    retry: { es: "Pulsa ESPACIO o toca para reintentar", en: "Press SPACE or tap to retry" }
  };

  function t(key) {
    const lang = document.documentElement.lang === "en" ? "en" : "es";
    return TEXTS[key][lang];
  }

  /* ---------- Sprites ---------- */
  const skiddoImg = new Image();
  skiddoImg.src = "assets/skiddo.png";

  const skiddoShinyImg = new Image();
  skiddoShinyImg.src = "assets/skiddo-shiny.png";

  const fletchImg = new Image();
  fletchImg.src = "assets/evolution-1-fletchling.png";

  const sudoImg = new Image();
  sudoImg.src = "assets/sudowoodo.png";

  const ballImg = new Image();
  ballImg.src = "assets/pokeball.png";

  const masterImg = new Image();
  masterImg.src = "assets/masterball.png";

  /* ---------- Estado ---------- */
  let state = "idle"; // idle | run | over
  let distance = 0;
  let speed = 6;
  let score = 0;
  let spawnAt = 320;
  let obstacles = [];
  let skiddo = { y: 0, vy: 0, onGround: true };
  let duckHeld = false;
  let duckT = 0;
  let spawnCount = 0;
  let shiny = false;
  let groundOffset = 0;
  let lastTime = 0;
  let rafId = 0;
  let lastFocused = null;

  let highScore = 0;
  let highScoreShiny = false;
  try {
    const saved = localStorage.getItem("anxo-skiddo-highscore");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        highScore = Number(parsed.score) || 0;
        highScoreShiny = Boolean(parsed.shiny);
      } catch (e) {
        highScore = Number(saved) || 0; // formato antiguo: solo número
      }
    }
  } catch (e) { /* sin almacenamiento */ }

  /* ---------- Lógica ---------- */
  function resetRun() {
    distance = 0;
    speed = 6;
    score = 0;
    spawnAt = 320;
    obstacles = [];
    skiddo = { y: 0, vy: 0, onGround: true };
    duckHeld = false;
    duckT = 0;
    spawnCount = 0;
    shiny = false;
    if (shinyStar) shinyStar.classList.remove("is-on");
    groundOffset = 0;
    state = "idle";
  }

  function jump() {
    if (skiddo.onGround) {
      skiddo.vy = JUMP_V;
      skiddo.onGround = false;
    }
  }

  function startRun() {
    state = "run";
    // 1 de cada 100 partidas: Skiddo shiny
    shiny = Math.random() < 0.01;
    if (shinyStar) shinyStar.classList.toggle("is-on", shiny);
    jump();
  }

  function pressJump() {
    if (modal.hidden) return;
    if (state === "idle") {
      startRun();
    } else if (state === "run") {
      jump();
    } else if (state === "over") {
      resetRun();
      startRun();
    }
  }

  function gameOver() {
    state = "over";
    if (score > highScore) {
      highScore = score;
      highScoreShiny = shiny;
      try {
        localStorage.setItem("anxo-skiddo-highscore", JSON.stringify({ score: highScore, shiny: highScoreShiny }));
      } catch (e) { /* sin almacenamiento */ }
    }
  }

  function spawnObstacle() {
    spawnCount += 1;
    const birdReady = score > 80;
    // Uno de cada tres obstáculos es un pájaro (además de los aleatorios)
    const isBird = birdReady && (spawnCount % 3 === 0 || Math.random() < 0.35);
    if (isBird) {
      obstacles.push({ type: "bird", x: W + 40, w: 40, h: 24, t: 0 });
    } else {
      obstacles.push({ type: "tree", x: W + 20, w: 41, h: 48, t: 0 });
    }
  }

  function skiddoBox() {
    const ducking = duckHeld && skiddo.onGround;
    if (ducking) return { x: 70, y: GROUND - 32, w: 30, h: 30 };
    const top = GROUND - 56 - skiddo.y;
    return { x: 71, y: top + 5, w: 30, h: 48 };
  }

  function obstacleBox(o) {
    if (o.type === "tree") {
      return { x: o.x + 10, y: GROUND - 44, w: 20, h: 40 };
    }
    return { x: o.x + 8, y: GROUND - 66, w: 26, h: 24 };
  }

  function hits(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function update(dt) {
    if (duckHeld && skiddo.onGround) duckT += dt;
    else duckT = 0;

    if (state !== "run") return;

    speed = Math.min(13, speed + 0.0016 * dt);
    distance += speed * dt;
    // Con Skiddo shiny los puntos valen doble
    score = Math.floor(distance / 10) * (shiny ? 2 : 1);
    groundOffset += speed * dt;

    // Física del salto
    if (!skiddo.onGround) {
      skiddo.vy += GRAVITY * dt;
      if (duckHeld) skiddo.vy += 0.9 * dt; // caída rápida al agacharse en el aire
      skiddo.y -= skiddo.vy * dt;
      if (skiddo.y <= 0) {
        skiddo.y = 0;
        skiddo.vy = 0;
        skiddo.onGround = true;
      }
    }

    // Obstáculos
    if (distance > spawnAt) {
      spawnObstacle();
      spawnAt = distance + 320 + Math.random() * 260;
    }

    obstacles.forEach((o) => {
      o.x -= speed * dt;
      o.t += dt;
    });
    obstacles = obstacles.filter((o) => o.x > -90);

    // Colisiones
    const box = skiddoBox();
    if (obstacles.some((o) => hits(box, obstacleBox(o)))) gameOver();
  }

  /* ---------- Dibujo ---------- */
  function drawFlipped(img, x, y, w, h) {
    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(img, -(x + w), y, w, h);
    ctx.restore();
  }

  function drawGround() {
    ctx.fillStyle = INK;
    ctx.fillRect(0, GROUND, W, 3);

    ctx.fillStyle = "rgba(42, 36, 56, .32)";
    const offset = groundOffset % 48;
    for (let x = -offset; x < W; x += 48) {
      ctx.fillRect(Math.floor(x), GROUND + 10, 14, 2);
      ctx.fillRect(Math.floor(x) + 22, GROUND + 16, 8, 2);
      ctx.fillRect(Math.floor(x) + 34, GROUND + 8, 6, 2);
    }
  }

  function drawTree(o) {
    if (!sudoImg.complete || !sudoImg.naturalWidth) return;
    const h = 48;
    const w = h * (sudoImg.naturalWidth / sudoImg.naturalHeight);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sudoImg, o.x, GROUND - h, w, h);
  }

  function drawBird(o) {
    if (!fletchImg.complete || !fletchImg.naturalWidth) return;
    // Fletchling volando: aleteo suave por escala (anclado abajo) + balanceo
    const flap = 1 + Math.sin(o.t / 6) * 0.06;
    const h = 50 * flap;
    const w = h * (fletchImg.naturalWidth / fletchImg.naturalHeight);
    const bob = Math.sin(o.t / 9) * 2;
    const y = GROUND - 38 - h + bob;

    // Líneas de movimiento detrás (vuela hacia la izquierda)
    const drift = (Math.sin(o.t / 3) + 1) * 2;
    const tail = o.x + w - 2;
    ctx.fillStyle = "rgba(42, 36, 56, .3)";
    ctx.fillRect(tail + 6 + drift, y + h * 0.3, 12, 2);
    ctx.fillRect(tail + 12 - drift, y + h * 0.55, 9, 2);
    ctx.fillRect(tail + 4 + drift, y + h * 0.8, 7, 2);

    // Es un dibujo de alta resolución: se reduce con suavizado para que no salga ruidoso
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(fletchImg, o.x, y, w, h);
    ctx.imageSmoothingEnabled = false;
  }

  function drawSkiddo() {
    const ducking = duckHeld && skiddo.onGround;

    // Agachado = dentro de la Pokéball (Masterball si es shiny)
    const ball = shiny && masterImg.complete && masterImg.naturalWidth ? masterImg : ballImg;
    if (ducking && ball.complete && ball.naturalWidth) {
      const pop = Math.min(1, 0.55 + duckT * 0.1);
      const size = 36 * pop;
      const cx = 85;
      ctx.save();
      ctx.translate(cx, GROUND);
      ctx.rotate(Math.sin(duckT / 4) * 0.06);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(ball, -size / 2, -size, size, size);
      ctx.restore();
      return;
    }

    if (!skiddoImg.complete || !skiddoImg.naturalWidth) return;
    const img = shiny && skiddoShinyImg.complete && skiddoShinyImg.naturalWidth ? skiddoShinyImg : skiddoImg;
    const bob = state === "run" && skiddo.onGround ? Math.sin(distance / 24) * 1.5 : 0;
    const h = 56;
    const w = h * (img.naturalWidth / img.naturalHeight);
    const y = GROUND - h - skiddo.y + bob;
    ctx.imageSmoothingEnabled = false;
    drawFlipped(img, 64, y, w, h);

    // Destellos si es shiny
    if (shiny) {
      const st = performance.now() / 220;
      ctx.fillStyle = "rgba(242, 177, 52, .9)";
      [[-4, -52], [38, -34], [30, -58]].forEach(([sx, sy], i) => {
        const s = 2 + Math.round((Math.sin(st + i * 2.1) + 1) * 1.5);
        ctx.fillRect(64 + sx, y + sy, s, s);
      });
    }
  }

  // Estrella de 5 puntas en pixel art (9x9)
  const STAR_ROWS = [
    [[4, 1]],
    [[4, 1]],
    [[3, 3]],
    [[3, 3]],
    [[0, 9]],
    [[1, 7]],
    [[2, 5]],
    [[2, 2], [5, 2]],
    [[1, 2], [6, 2]]
  ];

  function drawPixelStar(x, y, color) {
    ctx.fillStyle = color;
    STAR_ROWS.forEach((spans, sy) => {
      spans.forEach(([sx, sw]) => ctx.fillRect(x + sx, y + sy, sw, 1));
    });
  }

  function drawHud() {
    ctx.fillStyle = INK;
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.font = '700 22px "Pixelify Sans", monospace';
    if (highScore > 0) {
      const hiText = "HI " + String(highScore).padStart(5, "0");
      ctx.globalAlpha = 0.4;
      ctx.fillText(hiText, W - 152, 18);
      ctx.globalAlpha = 1;
      // Si el récord se logró en shiny, lleva su estrellita
      if (highScoreShiny) drawPixelStar(W - 144, 23, "#f2b134");
    }
    ctx.fillText(String(score).padStart(5, "0"), W - 18, 18);

    if (shiny) {
      ctx.textAlign = "left";
      ctx.fillStyle = "#f2b134";
      ctx.fillRect(16, 14, 96, 26);
      ctx.fillStyle = INK;
      ctx.font = '700 16px "Pixelify Sans", monospace';
      ctx.fillText("★ SHINY", 24, 19);
    }
  }

  function drawOverlay(title, hint, titleColor) {
    ctx.fillStyle = "rgba(246, 239, 220, .78)";
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = titleColor;
    ctx.font = '700 42px "Pixelify Sans", monospace';
    ctx.fillText(title, W / 2, 86);
    ctx.fillStyle = "rgba(42, 36, 56, .62)";
    ctx.font = '600 18px "Pixelify Sans", monospace';
    ctx.fillText(hint, W / 2, 132);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);

    drawGround();
    obstacles.forEach((o) => (o.type === "tree" ? drawTree(o) : drawBird(o)));
    drawSkiddo();
    drawHud();

    if (state === "idle") {
      drawOverlay("SKIDDO RUNNER", t("start"), INK);
    } else if (state === "over") {
      drawOverlay("GAME OVER", t("retry"), RED);
    }
  }

  /* ---------- Bucle ---------- */
  function frame(now) {
    const dt = Math.min(3, (now - lastTime) / 16.667) || 1;
    lastTime = now;
    update(dt);
    draw();
    rafId = window.requestAnimationFrame(frame);
  }

  function startLoop() {
    window.cancelAnimationFrame(rafId);
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(frame);
  }

  /* ---------- Modal ---------- */
  function openModal() {
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    resetRun();
    closeBtn.focus();
    startLoop();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    window.cancelAnimationFrame(rafId);
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  openBtn.addEventListener("click", openModal);
  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("pointerdown", (e) => {
    if (e.target === modal) closeModal();
  });

  /* ---------- Controles ---------- */
  window.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.code === "Escape") {
      closeModal();
      return;
    }
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "ArrowDown") e.preventDefault();
    if (e.code === "Space" || e.code === "ArrowUp") pressJump();
    if (e.code === "ArrowDown") duckHeld = true;
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowDown") duckHeld = false;
  });

  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    pressJump();
  });

  jumpBtn.addEventListener("click", pressJump);

  duckBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    duckHeld = true;
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((evt) => {
    duckBtn.addEventListener(evt, () => { duckHeld = false; });
  });
  window.addEventListener("pointerup", () => { duckHeld = false; });
})();
