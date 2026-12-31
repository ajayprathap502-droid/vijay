// Phase 5: Amber-Resin Pyrometer Machine with two connected nodes and distinct colored filaments

export class AmberPyrometer {
  constructor(x, y) {
    this.x = x;
    this.y = y;

    // Two connected nodes with different colored filaments
    this.nodes = [
      {
        id: 'solaris',
        label: 'Solaris Node',
        x: x - 118,
        y: y + 18,
        active: true,
        color: '#ff5e3a',      // Crimson-orange filament
        glowColor: 'rgba(255, 94, 58, 0.55)',
        pulsePhase: 0
      },
      {
        id: 'aether',
        label: 'Aether Node',
        x: x + 118,
        y: y + 18,
        active: true,
        color: '#2ef2d0',      // Electric cyan-teal filament
        glowColor: 'rgba(46, 242, 208, 0.55)',
        pulsePhase: Math.PI
      }
    ];

    this.heatLevel = 1.0; // Derived from active nodes
    this.dialAngle = 0;
  }

  getInteractiveTargets() {
    return [
      { id: 'pyrometer', label: 'Amber Pyrometer', x: this.x, y: this.y - 36, radius: 52 },
      ...this.nodes.map((n) => ({ id: n.id, label: n.label, x: n.x, y: n.y - 18, radius: 34 }))
    ];
  }

  interact(targetId) {
    if (targetId === 'pyrometer') {
      // Toggle both nodes if both are off, otherwise cycle both
      const anyOn = this.nodes.some((n) => n.active);
      for (const n of this.nodes) {
        n.active = !anyOn;
      }
      return anyOn ? 'Pyrometer powered down.' : 'Pyrometer ignited!';
    }

    const node = this.nodes.find((n) => n.id === targetId);
    if (node) {
      node.active = !node.active;
      return `${node.label} ${node.active ? 'energized' : 'dimmed'}.`;
    }
    return null;
  }

  update(dt, time) {
    const activeCount = this.nodes.filter((n) => n.active).length;
    const targetHeat = activeCount / this.nodes.length;
    this.heatLevel += (targetHeat - this.heatLevel) * Math.min(1, dt * 5);
    this.dialAngle = -0.85 + this.heatLevel * 1.7 + Math.sin(time * 4) * 0.03 * this.heatLevel;
  }

  draw(ctx, time, hoveredId = null) {
    // Draw resin conduits connecting the central pyrometer to both nodes
    for (const node of this.nodes) {
      this._drawConduit(ctx, node, time);
    }

    // Draw central amber-resin pyrometer chassis
    this._drawChassis(ctx, time, hoveredId === 'pyrometer');

    // Draw each connected node with its colored filament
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

    // Outer amber-resin tube
    ctx.strokeStyle = 'rgba(195, 110, 28, 0.72)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(midX, midY, endX, endY);
    ctx.stroke();

    // Inner glowing filament stream when active
    if (node.active) {
      ctx.strokeStyle = node.color;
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

  _drawChassis(ctx, time, isHovered) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Base pedestal
    ctx.fillStyle = '#3b1e0a';
    ctx.strokeStyle = isHovered ? '#ffe08a' : '#9c5c22';
    ctx.lineWidth = isHovered ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(-36, -12, 72, 20, 5);
    ctx.fill();
    ctx.stroke();

    // Amber-resin core chamber
    const coreGlow = ctx.createRadialGradient(0, -44, 4, 0, -44, 56);
    coreGlow.addColorStop(0, `rgba(255, 185, 65, ${(0.25 + 0.45 * this.heatLevel).toFixed(2)})`);
    coreGlow.addColorStop(1, 'rgba(255, 140, 20, 0)');
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(0, -44, 56, 0, Math.PI * 2);
    ctx.fill();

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

    // Pyrometer gauge dial
    ctx.fillStyle = '#1e1007';
    ctx.strokeStyle = '#d99a42';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -46, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gauge needle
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

    // Top brass cap
    ctx.fillStyle = '#9c6324';
    ctx.beginPath();
    ctx.roundRect(-14, -86, 28, 10, 3);
    ctx.fill();

    ctx.restore();
  }

  _drawNode(ctx, node, time, isHovered) {
    const pulse = node.active ? 0.8 + 0.2 * Math.sin(time * 4 + node.pulsePhase) : 0.2;

    ctx.save();
    ctx.translate(node.x, node.y);

    // Node glow
    if (node.active) {
      const glow = ctx.createRadialGradient(0, -24, 3, 0, -24, 40 * pulse);
      glow.addColorStop(0, node.glowColor);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -24, 40 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Node pedestal
    ctx.fillStyle = '#3b1e0a';
    ctx.strokeStyle = isHovered ? '#ffe08a' : '#8a4f1b';
    ctx.lineWidth = isHovered ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(-16, -8, 32, 14, 4);
    ctx.fill();
    ctx.stroke();

    // Translucent amber bulb housing
    ctx.fillStyle = 'rgba(235, 145, 45, 0.32)';
    ctx.strokeStyle = isHovered ? '#ffe8a3' : 'rgba(255, 195, 95, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -24, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Colored filament coil inside the node
    ctx.strokeStyle = node.active ? node.color : '#4d3726';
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
