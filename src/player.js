// Phase 3: Explorer character with smooth movement and procedural animations

export class Explorer {
  constructor(x, y, bounds) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.speed = 235;
    this.accel = 14;
    this.facing = 1; // 1 = right, -1 = left
    this.bounds = bounds;
    this.walkCycle = 0;
    this.interactTimer = 0;
    this.targetX = null;
    this.targetY = null;
  }

  setMoveTarget(x, y) {
    this.targetX = x;
    this.targetY = y;
  }

  triggerInteract() {
    this.interactTimer = 0.35;
  }

  update(dt, input) {
    let moveX = input.x;
    let moveY = input.y;

    // Cancel click-to-move if keyboard directional input is pressed
    if (moveX !== 0 || moveY !== 0) {
      this.targetX = null;
      this.targetY = null;
    } else if (this.targetX !== null && this.targetY !== null) {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 8) {
        moveX = dx / dist;
        moveY = dy / dist;
      } else {
        this.targetX = null;
        this.targetY = null;
      }
    }

    // Normalize diagonal keyboard movement
    const mag = Math.hypot(moveX, moveY);
    if (mag > 1) {
      moveX /= mag;
      moveY /= mag;
    }

    const targetVx = moveX * this.speed;
    const targetVy = moveY * (this.speed * 0.65);

    const blend = 1 - Math.exp(-this.accel * dt);
    this.vx += (targetVx - this.vx) * blend;
    this.vy += (targetVy - this.vy) * blend;

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Keep explorer within cavern walkable bounds
    this.x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, this.x));
    this.y = Math.max(this.bounds.minY, Math.min(this.bounds.maxY, this.y));

    if (Math.abs(this.vx) > 8) {
      this.facing = this.vx > 0 ? 1 : -1;
    }

    const speedNow = Math.hypot(this.vx, this.vy);
    if (speedNow > 12) {
      this.walkCycle += dt * (speedNow * 0.055);
    } else {
      this.walkCycle = 0;
    }

    if (this.interactTimer > 0) {
      this.interactTimer = Math.max(0, this.interactTimer - dt);
    }
  }

  draw(ctx, time) {
    const speedNow = Math.hypot(this.vx, this.vy);
    const isMoving = speedNow > 12;
    const bob = isMoving ? Math.abs(Math.sin(this.walkCycle)) * 3.5 : Math.sin(time * 2.5) * 1.4;
    const legSwing = isMoving ? Math.sin(this.walkCycle) * 7 : 0;
    const armSwing = isMoving ? -Math.sin(this.walkCycle) * 6 : 0;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(this.facing, 1);
    ctx.translate(0, -bob);

    // Backpack
    ctx.fillStyle = '#6f4219';
    ctx.strokeStyle = '#3b1e08';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-14, -36, 9, 18, 3);
    ctx.fill();
    ctx.stroke();

    // Legs
    ctx.strokeStyle = '#2d1c10';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.lineTo(-4 + legSwing, -1);
    ctx.moveTo(4, -14);
    ctx.lineTo(4 - legSwing, -1);
    ctx.stroke();

    // Coat / Torso
    ctx.fillStyle = '#c47b35';
    ctx.strokeStyle = '#4a260a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-9, -38, 18, 25, 5);
    ctx.fill();
    ctx.stroke();

    // Scarf
    ctx.fillStyle = '#e05a36';
    ctx.beginPath();
    ctx.roundRect(-8, -40, 16, 5, 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#f2c99d';
    ctx.beginPath();
    ctx.arc(0, -48, 9, 0, Math.PI * 2);
    ctx.fill();

    // Explorer Hat / Helmet
    ctx.fillStyle = '#8b511e';
    ctx.beginPath();
    ctx.ellipse(0, -54, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -55, 8, Math.PI, 0);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#1d1007';
    ctx.beginPath();
    ctx.arc(4, -48, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Arm + Lantern
    const reach = this.interactTimer > 0 ? 7 : 0;
    ctx.strokeStyle = '#b86c28';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(2, -33);
    ctx.lineTo(10 + reach, -22 + armSwing * 0.5);
    ctx.stroke();

    // Handheld amber lantern
    const lx = 12 + reach;
    const ly = -20 + armSwing * 0.5;
    const lanternGlow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 22);
    lanternGlow.addColorStop(0, 'rgba(255, 215, 95, 0.75)');
    lanternGlow.addColorStop(1, 'rgba(255, 160, 30, 0)');
    ctx.fillStyle = lanternGlow;
    ctx.beginPath();
    ctx.arc(lx, ly, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffe28a';
    ctx.beginPath();
    ctx.arc(lx, ly, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
