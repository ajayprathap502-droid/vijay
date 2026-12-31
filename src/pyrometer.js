// Phases 5, 6, 9: Amber-Resin Pyrometer with Color Matching & Activation System
import { FILAMENT_COLORS } from './kilns.js';

export class AmberPyrometer {
  constructor(x, y, level = 1) {
    this.x = x;
    this.y = y;
    this.level = level;
    this.activationCount = 0;

    this.nodes = this._createNodes(level);

    this.heatLevel = 1.0;
    this.dialAngle = 0;
    this.activationBurst = 0;
    this.matchFeedback = null; // { ok: boolean, timer: number }
  }

  _createNodes(level) {
    const base = [
      {
        id: 'solaris',
        label: 'Solaris Node',
        x: this.x - 118,
        y: this.y + 18,
        active: true,
        colorIndex: 0,
        pulsePhase: 0
      },
      {
        id: 'aether',
        label: 'Aether Node',
        x: this.x + 118,
        y: this.y + 18,
        active: true,
        colorIndex: 1,
        pulsePhase: Math.PI
      }
    ];
    if (level >= 2) {
      base.push({
        id: 'prism',
        label: 'Prism Node',
        x: this.x,
        y: this.y + 42,
        active: true,
        colorIndex: 2,
        pulsePhase: Math.PI * 0.5
      });
    }
    return base;
  }

  setLevel(level) {
    this.level = level;
    this.activationCount = 0;
    this.nodes = this._createNodes(level);
  }

  getNodeColor(node) {
    return FILAMENT_COLORS[node.colorIndex];
  }

  isColorMatch(requiredPair) {
    const selected = this.nodes.map((n) => this.getNodeColor(n).id).sort();
    const required = [...requiredPair].sort();
    if (selected.length !== required.length) return false;
    return selected.every((val, idx) => val === required[idx]);
  }

  getInteractiveTargets() {
    return [
      { id: 'pyrometer', label: 'Activate Pyrometer', x: this.x, y: this.y - 36, radius: 52 },
      ...this.nodes.map((n) => ({ id: n.id, label: `Cycle ${n.label}`, x: n.x, y: n.y - 18, radius: 34 }))
    ];
  }

  interact(targetId, kilnSystem) {
    if (targetId === 'pyrometer') {
      const zone = kilnSystem.activeZone;
      const matched = this.isColorMatch(zone.required);
      this.matchFeedback = { ok: matched, timer: 1.4 };

      if (matched) {
        this.activationBurst = 1.6;
        this.activationCount += 1;
        kilnSystem.activateZone(zone);
        if (this.activationCount % 3 === 0) {
          kilnSystem.reverseAllBelts();
          return `Activated ${zone.name}! WARNING: Conveyor directions reversed!`;
        }
        return `Activated ${zone.name}! Colors matched.`;
      }
      return `Mismatch for ${zone.name}! Match ${zone.required.join(' + ')}.`;
    }

    const node = this.nodes.find((n) => n.id === targetId);
    if (node) {
      node.colorIndex = (node.colorIndex + 1) % FILAMENT_COLORS.length;
      const c = this.getNodeColor(node);
      return `${node.label} filament set to ${c.label}.`;
    }
    return null;
  }

  update(dt, time) {
    const activeCount = this.nodes.filter((n) => n.active).length;
    const targetHeat = activeCount / this.nodes.length;
    this.heatLevel += (targetHeat - this.heatLevel) * Math.min(1, dt * 5);
    this.dialAngle = -0.85 + this.heatLevel * 1.7 + Math.sin(time * 4) * 0.03 * this.heatLevel;

    if (this.activationBurst > 0) {
      this.activationBurst = Math.max(0, this.activationBurst - dt);
    }
    if (this.matchFeedback) {
      this.matchFeedback.timer -= dt;
      if (this.matchFeedback.timer <= 0) this.matchFeedback = null;
    }
  }

  draw(ctx, time, hoveredId = null, requiredPair = null) {
    for (const node of this.nodes) {
      this._drawConduit(ctx, node, time);
    }

    this._drawChassis(ctx, time, hoveredId === 'pyrometer', requiredPair);

    for (const node of this.nodes) {
      this._drawNode(ctx, node, time, hoveredId === node.id);
    }
  }

  _drawConduit(ctx, node, time) {
    const startX = this.x + (node.x < this.x ? -24 : 24);
    const startY = this.y - 18;
    const endX = node.x;
    const endY = node.y - 12;
    const midX = (startX + endX) * 0.5;
    const midY = Math.max(startY, endY) + 18;
    const color = this.getNodeColor(node).hex;

    ctx.strokeStyle = 'rgba(195, 110, 28, 0.72)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(midX, midY, endX, endY);
    ctx.stroke();

    if (node.active) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 10]);
      ctx.lineDashOffset = -time * 42;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  _drawChassis(ctx, time, isHovered, requiredPair) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Phase 9: Glowing activation burst
    if (this.activationBurst > 0) {
      const r = 70 + (1.6 - this.activationBurst) * 45;
      const burst = ctx.createRadialGradient(0, -44, 6, 0, -44, r);
      burst.addColorStop(0, `rgba(255, 235, 130, ${(this.activationBurst * 0.55).toFixed(2)})`);
      burst.addColorStop(1, 'rgba(255, 160, 30, 0)');
      ctx.fillStyle = burst;
      ctx.beginPath();
      ctx.arc(0, -44, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Match/Mismatch feedback ring
    if (this.matchFeedback) {
      ctx.strokeStyle = this.matchFeedback.ok ? '#4dff9b' : '#ff4d4d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -44, 42, 0, Math.PI * 2);
      ctx.stroke();
    } else if (requiredPair && this.isColorMatch(requiredPair)) {
      ctx.strokeStyle = 'rgba(77, 255, 155, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -44, 40, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#3b1e0a';
    ctx.strokeStyle = isHovered ? '#ffe08a' : '#9c5c22';
    ctx.lineWidth = isHovered ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(-36, -12, 72, 20, 5);
    ctx.fill();
    ctx.stroke();

    const resinGrad = ctx.createLinearGradient(-22, -78, 22, -12);
    resinGrad.addColorStop(0, 'rgba(255, 205, 85, 0.9)');
    resinGrad.addColorStop(0.5, 'rgba(214, 114, 24, 0.88)');
    resinGrad.addColorStop(1, 'rgba(128, 56, 10, 0.95)');
    ctx.fillStyle = resinGrad;
    ctx.strokeStyle = isHovered ? '#ffe8a3' : '#d68932';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-24, -78, 48, 66, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e1007';
    ctx.strokeStyle = '#d99a42';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -46, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(0, -46);
    ctx.rotate(this.dialAngle);
    ctx.strokeStyle = '#ff6b42';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -11);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#9c6324';
    ctx.beginPath();
    ctx.roundRect(-14, -86, 28, 10, 3);
    ctx.fill();

    ctx.restore();
  }

  _drawNode(ctx, node, time, isHovered) {
    const color = this.getNodeColor(node).hex;
    const pulse = node.active ? 0.8 + 0.2 * Math.sin(time * 4 + node.pulsePhase) : 0.2;

    ctx.save();
    ctx.translate(node.x, node.y);

    if (node.active) {
      const glow = ctx.createRadialGradient(0, -24, 3, 0, -24, 38 * pulse);
      glow.addColorStop(0, `${color}88`);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -24, 38 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#3b1e0a';
    ctx.strokeStyle = isHovered ? '#ffe08a' : '#8a4f1b';
    ctx.lineWidth = isHovered ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(-16, -8, 32, 14, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(235, 145, 45, 0.32)';
    ctx.strokeStyle = isHovered ? '#ffe8a3' : 'rgba(255, 195, 95, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -24, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = node.active ? color : '#4d3726';
    ctx.lineWidth = node.active ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.moveTo(-6, -16);
    ctx.lineTo(-4, -27);
    ctx.lineTo(0, -21);
    ctx.lineTo(4, -27);
    ctx.lineTo(6, -16);
    ctx.stroke();

    ctx.restore();
  }
}
