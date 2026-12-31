import { AmberCavern } from './cavern.js';
import { Explorer } from './player.js';
import { AmberPyrometer } from './pyrometer.js';
import { KilnSystem } from './kilns.js';
import { ResinDripSystem } from './hazards.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const victoryOverlay = document.getElementById('victoryOverlay');
const victoryTitle = document.getElementById('victoryTitle');
const victoryStats = document.getElementById('victoryStats');
const nextLevelBtn = document.getElementById('nextLevelBtn');

const cavern = new AmberCavern(canvas.width, canvas.height);
let currentLevel = 1;
let kilns = new KilnSystem(canvas.width, cavern.floorY, currentLevel);
const pyrometer = new AmberPyrometer(canvas.width * 0.56, cavern.floorY + 12, currentLevel);
const hazards = new ResinDripSystem(canvas.width, cavern.floorY);
const explorer = new Explorer(240, cavern.floorY + 28, {
  minX: 46,
  maxX: canvas.width - 46,
  minY: cavern.floorY - 6,
  maxY: canvas.height - 18
});

const keys = new Set();
let hoveredId = null;
let levelComplete = false;
let statusMessage = 'Level 1: Match node colors to each Kiln Zone, then Activate Pyrometer!';
let statusTimer = 5.0;

nextLevelBtn.addEventListener('click', () => {
  currentLevel += 1;
  kilns = new KilnSystem(canvas.width, cavern.floorY, currentLevel);
  pyrometer.setLevel(currentLevel);
  levelComplete = false;
  victoryOverlay.classList.add('hidden');
  setStatus(`Level ${currentLevel}: 3-Node Pyrometer & Falling Resin Drips!`, 4.5);
});

function setStatus(msg, duration = 2.8) {
  statusMessage = msg;
  statusTimer = duration;
}

function getCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height
  };
}

function findNearestTarget(x, y, maxDist = 72) {
  let best = null;
  let bestDist = maxDist;
  for (const t of pyrometer.getInteractiveTargets()) {
    const d = Math.hypot(x - t.x, y - t.y);
    if (d <= Math.max(t.radius, maxDist) && d < bestDist) {
      bestDist = d;
      best = t;
    }
  }
  return best;
}

function findClickedKiln(x, y) {
  for (let i = 0; i < kilns.zones.length; i++) {
    const z = kilns.zones[i];
    if (Math.abs(x - z.x) < 50 && y >= z.y - 75 && y <= z.y + 10) {
      return i;
    }
  }
  return -1;
}

function findClickedBelt(x, y) {
  for (const b of kilns.belts) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y - 10 && y <= b.y + 24) {
      return b.id;
    }
  }
  return null;
}

function handleInteract(target) {
  if (!target) return;
  explorer.triggerInteract();
  const msg = pyrometer.interact(target.id, kilns);
  if (msg) setStatus(msg);
}

window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', ' '].includes(e.key)) {
    e.preventDefault();
  }
  if (e.code === 'Space' && !e.repeat) {
    const nearest = findNearestTarget(explorer.x, explorer.y - 24, 95);
    if (nearest) {
      handleInteract(nearest);
    } else {
      explorer.triggerInteract();
      setStatus('Move closer to the Pyrometer or a Node to interact.', 1.8);
    }
    return;
  }
  if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
    const idx = Number(e.code.replace('Digit', '')) - 1;
    if (idx < kilns.zones.length) {
      kilns.selectZone(idx);
      setStatus(`Selected ${kilns.activeZone.name} (Needs: ${kilns.activeZone.required.join(' + ')})`);
    }
    return;
  }
  if (e.code === 'KeyC' && !e.repeat) {
    setStatus(kilns.coolZone(kilns.activeZone.id));
    return;
  }
  keys.add(e.code);
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

canvas.addEventListener('mousemove', (e) => {
  const pos = getCanvasCoords(e);
  const target = findNearestTarget(pos.x, pos.y, 44);
  const kilnIdx = findClickedKiln(pos.x, pos.y);
  hoveredId = target ? target.id : null;
  canvas.style.cursor = hoveredId || kilnIdx !== -1 ? 'pointer' : 'crosshair';
});

canvas.addEventListener('mousedown', (e) => {
  const pos = getCanvasCoords(e);
  const target = findNearestTarget(pos.x, pos.y, 44);
  if (target) {
    handleInteract(target);
    return;
  }
  const kilnIdx = findClickedKiln(pos.x, pos.y);
  if (kilnIdx !== -1) {
    kilns.selectZone(kilnIdx);
    setStatus(`Selected ${kilns.activeZone.name} (Needs: ${kilns.activeZone.required.join(' + ')})`);
    return;
  }
  const beltId = findClickedBelt(pos.x, pos.y);
  if (beltId) {
    setStatus(kilns.interactBelt(beltId));
    return;
  }
  explorer.setMoveTarget(pos.x, pos.y);
});

function getMovementInput() {
  let x = 0;
  let y = 0;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) x -= 1;
  if (keys.has('ArrowRight') || keys.has('KeyD')) x += 1;
  if (keys.has('ArrowUp') || keys.has('KeyW')) y -= 1;
  if (keys.has('ArrowDown') || keys.has('KeyS')) y += 1;
  return { x, y };
}

function drawHUD() {
  const nearest = findNearestTarget(explorer.x, explorer.y - 24, 95);
  if (nearest) {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 10, 4, 0.85)';
    ctx.strokeStyle = 'rgba(255, 200, 90, 0.65)';
    ctx.lineWidth = 1;
    const label = `[Space] ${nearest.label}`;
    ctx.font = '13px "Segoe UI", sans-serif';
    const w = ctx.measureText(label).width + 20;
    const px = explorer.x - w / 2;
    const py = explorer.y - 82;
    ctx.beginPath();
    ctx.roundRect(px, py, w, 24, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe39e';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, explorer.x, py + 12);
    ctx.restore();
  }

  if (statusTimer > 0 && statusMessage) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, statusTimer);
    ctx.fillStyle = 'rgba(26, 13, 5, 0.84)';
    ctx.strokeStyle = 'rgba(255, 190, 75, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(18, 16, 480, 30, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd98a';
    ctx.font = '13px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(statusMessage, 30, 31);
    ctx.restore();
  }
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const time = now / 1000;

  if (statusTimer > 0) statusTimer = Math.max(0, statusTimer - dt);

  cavern.update(dt);
  kilns.update(dt);
  explorer.update(dt, getMovementInput());
  pyrometer.update(dt, time);

  if (hazards.update(dt, currentLevel >= 2 && !levelComplete, explorer)) {
    explorer.x = 120;
    setStatus('Ouch! Hit by falling amber-resin drip!', 2.2);
  }

  if (!levelComplete && kilns.isAllRegulated()) {
    levelComplete = true;
    victoryTitle.textContent = `Level ${currentLevel} Complete!`;
    victoryStats.textContent = `All kiln zones regulated! Score: ${Math.round(kilns.score)}`;
    victoryOverlay.classList.remove('hidden');
  }

  cavern.draw(ctx, time);
  kilns.draw(ctx, time);
  pyrometer.draw(ctx, time, hoveredId, kilns.activeZone.required);
  explorer.draw(ctx, time);
  hazards.draw(ctx);
  drawHUD();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
