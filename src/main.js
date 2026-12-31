import { AmberCavern } from './cavern.js';
import { Explorer } from './player.js';
import { AmberPyrometer } from './pyrometer.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const cavern = new AmberCavern(canvas.width, canvas.height);
const pyrometer = new AmberPyrometer(canvas.width * 0.56, cavern.floorY + 12);
const explorer = new Explorer(240, cavern.floorY + 28, {
  minX: 46,
  maxX: canvas.width - 46,
  minY: cavern.floorY - 6,
  maxY: canvas.height - 18
});

const keys = new Set();
let hoveredId = null;
let statusMessage = 'Explore the Amber Cavern. Press Space or Click a node to interact.';
let statusTimer = 4.5;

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

function handleInteract(target) {
  if (!target) return;
  explorer.triggerInteract();
  const msg = pyrometer.interact(target.id);
  if (msg) setStatus(msg);
}

// Keyboard controls (WASD / Arrow keys + Space)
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
  keys.add(e.code);
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

// Mouse controls (hover highlight, click-to-interact, click-to-move)
canvas.addEventListener('mousemove', (e) => {
  const pos = getCanvasCoords(e);
  const target = findNearestTarget(pos.x, pos.y, 44);
  hoveredId = target ? target.id : null;
  canvas.style.cursor = hoveredId ? 'pointer' : 'crosshair';
});

canvas.addEventListener('mousedown', (e) => {
  const pos = getCanvasCoords(e);
  const target = findNearestTarget(pos.x, pos.y, 44);
  if (target) {
    handleInteract(target);
  } else {
    explorer.setMoveTarget(pos.x, pos.y);
  }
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
    ctx.fillStyle = 'rgba(20, 10, 4, 0.8)';
    ctx.strokeStyle = 'rgba(255, 200, 90, 0.65)';
    ctx.lineWidth = 1;
    const label = `[Space] Toggle ${nearest.label}`;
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
    ctx.fillStyle = 'rgba(26, 13, 5, 0.82)';
    ctx.strokeStyle = 'rgba(255, 190, 75, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(18, 16, 430, 30, 6);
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
  explorer.update(dt, getMovementInput());
  pyrometer.update(dt, time);

  cavern.draw(ctx, time);
  pyrometer.draw(ctx, time, hoveredId);
  explorer.draw(ctx, time);
  drawHUD();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
