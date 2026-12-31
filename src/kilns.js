// Phases 7, 8, 10: Kiln Zones, Temperature System, and Conveyor Belts

export const FILAMENT_COLORS = [
  { id: 'crimson', label: 'Crimson', hex: '#ff5e3a' },
  { id: 'cyan', label: 'Cyan', hex: '#2ef2d0' },
  { id: 'gold', label: 'Gold', hex: '#ffd24a' },
  { id: 'violet', label: 'Violet', hex: '#c06bff' }
];

export function getColorHex(id) {
  return FILAMENT_COLORS.find((c) => c.id === id)?.hex || '#ffd24a';
}

export class KilnSystem {
  constructor(width, floorY) {
    this.width = width;
    this.floorY = floorY;

    // Phase 7 & 8: Multiple kiln zones with required filament color pairs & temperature indicators
    this.zones = [
      {
        id: 'hearth',
        name: 'Solar Hearth',
        x: 175,
        y: floorY - 6,
        required: ['crimson', 'gold'],
        temp: 320,
        maxSafeTemp: 850,
        activated: false,
        glowTimer: 0
      },
      {
        id: 'forge',
        name: 'Aether Forge',
        x: 480,
        y: floorY - 6,
        required: ['cyan', 'violet'],
        temp: 280,
        maxSafeTemp: 850,
        activated: false,
        glowTimer: 0
      },
      {
        id: 'crucible',
        name: 'Prism Crucible',
        x: 785,
        y: floorY - 6,
        required: ['crimson', 'cyan'],
        temp: 300,
        maxSafeTemp: 850,
        activated: false,
        glowTimer: 0
      }
    ];

    this.selectedZoneIndex = 0;

    // Phase 10: Moving conveyor belts around the kiln zones
    this.belts = [
      { x: 60, y: floorY + 34, w: 360, dir: 1, speed: 46 },
      { x: 540, y: floorY + 34, w: 360, dir: -1, speed: 46 }
    ];

    this.amberItems = [
      { beltIndex: 0, offset: 40, type: 'raw' },
      { beltIndex: 0, offset: 180, type: 'core' },
      { beltIndex: 0, offset: 300, type: 'refined' },
      { beltIndex: 1, offset: 60, type: 'raw' },
      { beltIndex: 1, offset: 210, type: 'core' }
    ];
  }

  get activeZone() {
    return this.zones[this.selectedZoneIndex];
  }

  selectZone(index) {
    if (index >= 0 && index < this.zones.length) {
      this.selectedZoneIndex = index;
    }
  }

  coolZone(zoneId) {
    const z = this.zones.find((item) => item.id === zoneId) || this.activeZone;
    z.temp = Math.max(220, z.temp - 180);
    return `${z.name} vented! Temp cooled to ${Math.round(z.temp)}°C.`;
  }

  activateZone(zone) {
    zone.activated = true;
    zone.glowTimer = 2.4;
    zone.temp = Math.min(zone.maxSafeTemp - 60, zone.temp + 140);
  }

  update(dt) {
    // Update kiln temperatures & prevent fragile core melt
    for (let i = 0; i < this.zones.length; i++) {
      const z = this.zones[i];
      if (z.glowTimer > 0) z.glowTimer = Math.max(0, z.glowTimer - dt);

      const isSelected = i === this.selectedZoneIndex;
      if (isSelected || z.activated) {
        z.temp += (z.activated ? 26 : 16) * dt;
      } else {
        z.temp = Math.max(240, z.temp - 18 * dt);
      }

      // Safety cap to prevent melting fragile cores
      if (z.temp >= z.maxSafeTemp) {
        z.temp = z.maxSafeTemp - 90;
      }
    }

    // Move amber materials along conveyor belts
    for (const item of this.amberItems) {
      const belt = this.belts[item.beltIndex];
      item.offset += belt.dir * belt.speed * dt;
      if (item.offset > belt.w - 16) item.offset = 16;
      if (item.offset < 16) item.offset = belt.w - 16;
    }
  }

  draw(ctx, time) {
    for (let i = 0; i < this.zones.length; i++) {
      this._drawKilnZone(ctx, this.zones[i], i === this.selectedZoneIndex, time);
    }

    for (let i = 0; i < this.belts.length; i++) {
      this._drawBelt(ctx, this.belts[i], time);
    }
    for (const item of this.amberItems) {
      this._drawAmberItem(ctx, item);
    }
  }

  _drawKilnZone(ctx, zone, isSelected, time) {
    ctx.save();
    ctx.translate(zone.x, zone.y);

    if (zone.activated || zone.glowTimer > 0) {
      const pulse = 0.75 + 0.25 * Math.sin(time * 5);
      const glow = ctx.createRadialGradient(0, -34, 6, 0, -34, 68 * pulse);
      glow.addColorStop(0, 'rgba(255, 200, 75, 0.55)');
      glow.addColorStop(1, 'rgba(255, 130, 20, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -34, 68 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#2d1507';
    ctx.strokeStyle = isSelected ? '#ffe082' : zone.activated ? '#ffae38' : '#7a4419';
    ctx.lineWidth = isSelected ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(-48, -68, 96, 68, [28, 28, 4, 4]);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 2; i++) {
      const cx = i === 0 ? -16 : 16;
      const colorHex = getColorHex(zone.required[i]);
      ctx.fillStyle = colorHex;
      ctx.beginPath();
      ctx.arc(cx, -44, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1b0c04';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    const ratio = Math.min(1, zone.temp / zone.maxSafeTemp);
    const barW = 72;
    ctx.fillStyle = '#160a03';
    ctx.fillRect(-barW / 2, -24, barW, 8);
    ctx.fillStyle = ratio > 0.8 ? '#ff4d36' : ratio > 0.55 ? '#ffaa33' : '#4de0b8';
    ctx.fillRect(-barW / 2, -24, barW * ratio, 8);

    ctx.fillStyle = '#f5d28c';
    ctx.font = '11px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${zone.name} (${Math.round(zone.temp)}°C)`, 0, -76);

    ctx.restore();
  }

  _drawBelt(ctx, belt, time) {
    ctx.save();
    ctx.fillStyle = '#241207';
    ctx.strokeStyle = '#7d491d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(belt.x, belt.y, belt.w, 16, 8);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 195, 95, 0.35)';
    ctx.lineWidth = 2;
    const step = 28;
    const shift = ((time * belt.speed * belt.dir) % step + step) % step;
    for (let x = belt.x + 14 + shift; x < belt.x + belt.w - 10; x += step) {
      ctx.beginPath();
      ctx.moveTo(x - 4 * belt.dir, belt.y + 4);
      ctx.lineTo(x + 3 * belt.dir, belt.y + 8);
      ctx.lineTo(x - 4 * belt.dir, belt.y + 12);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawAmberItem(ctx, item) {
    const belt = this.belts[item.beltIndex];
    const x = belt.x + item.offset;
    const y = belt.y - 4;

    ctx.save();
    ctx.translate(x, y);
    if (item.type === 'core') {
      ctx.fillStyle = '#62f2ff';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.type === 'refined') {
      ctx.fillStyle = '#ffd24a';
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(6, 0);
      ctx.lineTo(0, 6);
      ctx.lineTo(-6, 0);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#c96b1e';
      ctx.beginPath();
      ctx.roundRect(-6, -5, 12, 10, 3);
      ctx.fill();
    }
    ctx.restore();
  }
}
