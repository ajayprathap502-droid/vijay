// Phase 18: Falling hardening amber-resin drips

export class ResinDripSystem {
  constructor(width, floorY) {
    this.width = width;
    this.floorY = floorY;
    this.drips = [];
    this.spawnTimer = 1.2;
  }

  update(dt, active, explorer) {
    if (!active) return false;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 0.85 + Math.random() * 0.9;
      this.drips.push({
        x: 75 + Math.random() * (this.width - 150),
        y: 85,
        vy: 155 + Math.random() * 75,
        r: 7
      });
    }

    let hitPlayer = false;
    for (let i = this.drips.length - 1; i >= 0; i--) {
      const d = this.drips[i];
      d.y += d.vy * dt;

      // Check collision with explorer
      if (Math.hypot(d.x - explorer.x, d.y - (explorer.y - 24)) < d.r + 14) {
        hitPlayer = true;
        this.drips.splice(i, 1);
        continue;
      }

      if (d.y >= this.floorY + 18) {
        this.drips.splice(i, 1);
      }
    }
    return hitPlayer;
  }

  draw(ctx) {
    for (const d of this.drips) {
      ctx.save();
      ctx.translate(d.x, d.y);

      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 14);
      glow.addColorStop(0, 'rgba(255, 130, 30, 0.7)');
      glow.addColorStop(1, 'rgba(255, 90, 10, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();

      // Teardrop resin drip
      ctx.fillStyle = '#ff9a2e';
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(8, 2, 0, 8);
      ctx.quadraticCurveTo(-8, 2, 0, -10);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }
}
