// Phase 2: Fossilized Amber Cavern background, glowing crystals, and golden walls

export class AmberCavern {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.floorY = height - 92;

    this.crystals = [
      { x: 110, y: 170, scale: 1.1, rot: -0.25, color: '#ffbe3b', phase: 0.2 },
      { x: 245, y: 115, scale: 0.85, rot: 0.15, color: '#ff9d2e', phase: 1.4 },
      { x: 470, y: 95, scale: 1.0, rot: -0.1, color: '#ffd966', phase: 2.6 },
      { x: 710, y: 120, scale: 0.9, rot: 0.22, color: '#ffae38', phase: 0.9 },
      { x: 845, y: 185, scale: 1.2, rot: 0.3, color: '#ff8f1f', phase: 3.1 },
      { x: 88, y: this.floorY - 12, scale: 0.95, rot: -0.15, color: '#ffc94d', phase: 1.9 },
      { x: 875, y: this.floorY - 10, scale: 1.05, rot: 0.18, color: '#ffaa2b', phase: 2.2 }
    ];

    this.motes = Array.from({ length: 36 }, (_, i) => ({
      x: (i * 97) % width,
      y: 60 + ((i * 53) % (this.floorY - 70)),
      r: 1.2 + (i % 3) * 0.7,
      speedY: 6 + (i % 4) * 3,
      drift: 0.4 + (i % 5) * 0.2,
      phase: i * 0.7
    }));
  }

  update(dt) {
    for (const m of this.motes) {
      m.y -= m.speedY * dt;
      m.x += Math.sin(m.phase + m.y * 0.02) * m.drift * 14 * dt;
      if (m.y < 30) {
        m.y = this.floorY - 10;
      }
    }
  }

  draw(ctx, time) {
    const { width, height, floorY } = this;

    // Deep amber cavern backdrop gradient
    const bgGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.42,
      40,
      width * 0.5,
      height * 0.5,
      width * 0.7
    );
    bgGrad.addColorStop(0, '#5a2d0c');
    bgGrad.addColorStop(0.55, '#331706');
    bgGrad.addColorStop(1, '#140803');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Distant golden-amber cavern arches
    ctx.fillStyle = 'rgba(130, 65, 16, 0.28)';
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.quadraticCurveTo(180, 120, 390, floorY);
    ctx.quadraticCurveTo(590, 90, 810, floorY);
    ctx.lineTo(width, floorY);
    ctx.closePath();
    ctx.fill();

    // Golden-amber cave ceiling & stalactites
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 150);
    wallGrad.addColorStop(0, '#2a1204');
    wallGrad.addColorStop(0.6, '#7a3b0e');
    wallGrad.addColorStop(1, '#b8621b');
    ctx.fillStyle = wallGrad;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, 95);
    const stalactites = [
      [880, 75], [820, 130], [740, 82], [650, 125], [560, 70],
      [480, 118], [390, 75], [300, 132], [210, 78], [120, 120], [45, 85]
    ];
    for (const [sx, sy] of stalactites) {
      ctx.lineTo(sx, sy);
    }
    ctx.lineTo(0, 110);
    ctx.closePath();
    ctx.fill();

    // Left and right golden-amber cavern walls
    const sideGradL = ctx.createLinearGradient(0, 0, 95, 0);
    sideGradL.addColorStop(0, '#3a1906');
    sideGradL.addColorStop(1, 'rgba(184, 98, 27, 0)');
    ctx.fillStyle = sideGradL;
    ctx.fillRect(0, 0, 95, floorY);

    const sideGradR = ctx.createLinearGradient(width - 95, 0, width, 0);
    sideGradR.addColorStop(0, 'rgba(184, 98, 27, 0)');
    sideGradR.addColorStop(1, '#3a1906');
    ctx.fillStyle = sideGradR;
    ctx.fillRect(width - 95, 0, 95, floorY);

    // Subtle fossilized inclusions in the amber walls
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 200, 100, 0.16)';
    ctx.lineWidth = 1.5;
    this._drawFossilFern(ctx, 64, 240, 0.9);
    this._drawFossilFern(ctx, width - 68, 270, -0.8);
    ctx.restore();

    // Glowing amber crystals
    for (const c of this.crystals) {
      this._drawCrystal(ctx, c, time);
    }

    // Cavern floor
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, height);
    floorGrad.addColorStop(0, '#8a4613');
    floorGrad.addColorStop(0.22, '#4c2308');
    floorGrad.addColorStop(1, '#1a0a03');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, width, height - floorY);

    // Floor highlight rim
    ctx.strokeStyle = 'rgba(255, 196, 86, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(width, floorY);
    ctx.stroke();

    // Floating resin dust motes
    for (const m of this.motes) {
      const alpha = 0.35 + 0.35 * Math.sin(time * 2 + m.phase);
      ctx.fillStyle = `rgba(255, 218, 120, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawCrystal(ctx, c, time) {
    const pulse = 0.75 + 0.25 * Math.sin(time * 2.4 + c.phase);
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.scale(c.scale, c.scale);

    // Outer glow halo
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 48 * pulse);
    glow.addColorStop(0, 'rgba(255, 195, 70, 0.45)');
    glow.addColorStop(1, 'rgba(255, 140, 20, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 48 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Crystal shard
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(12, -6);
    ctx.lineTo(8, 22);
    ctx.lineTo(-8, 22);
    ctx.lineTo(-12, -6);
    ctx.closePath();
    ctx.fill();

    // Inner facet highlight
    ctx.fillStyle = 'rgba(255, 250, 210, 0.48)';
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(5, -6);
    ctx.lineTo(0, 22);
    ctx.lineTo(-6, -4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  _drawFossilFern(ctx, x, y, dir) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.quadraticCurveTo(6, 0, 14, -24);
    for (let i = -16; i <= 16; i += 8) {
      ctx.moveTo(6, i);
      ctx.lineTo(16, i - 6);
      ctx.moveTo(6, i);
      ctx.lineTo(-3, i - 5);
    }
    ctx.stroke();
    ctx.restore();
  }
}
