// Phases 7, 8, 10, 11, 12, 13, 14: Kiln Zones, Fragile Cores, Temperature Control, and Interactive Conveyor Belts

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
  constructor(width, floorY, level = 1) {
    this.width = width;
    this.floorY = floorY;
    this.level = level;
    this.score = 0;

    // Phase 11, 12, 16: Level 1 (3 kilns, 2-color) vs Level 2 (4 kilns, 3-color)
    this.zones =
      level === 1
        ? [
            {
              id: 'hearth',
              name: 'Solar Hearth',
              x: 175,
              y: floorY - 6,
              required: ['crimson', 'gold'],
              temp: 340,
              safeMin: 300,
              safeMax: 650,
              maxSafeTemp: 850,
              coreIntegrity: 100,
              activated: false,
              glowTimer: 0
            },
            {
              id: 'forge',
              name: 'Aether Forge',
              x: 480,
              y: floorY - 6,
              required: ['cyan', 'violet'],
              temp: 320,
              safeMin: 300,
              safeMax: 650,
              maxSafeTemp: 850,
              coreIntegrity: 100,
              activated: false,
              glowTimer: 0
            },
            {
              id: 'crucible',
              name: 'Prism Crucible',
              x: 785,
              y: floorY - 6,
              required: ['crimson', 'cyan'],
              temp: 310,
              safeMin: 300,
              safeMax: 650,
              maxSafeTemp: 850,
              coreIntegrity: 100,
              activated: false,
              glowTimer: 0
            }
          ]
        : [
            {
              id: 'hearth',
              name: 'Solar Hearth',
              x: 135,
              y: floorY - 6,
              required: ['crimson', 'gold', 'cyan'],
              temp: 360,
              safeMin: 300,
              safeMax: 650,
              maxSafeTemp: 850,
              coreIntegrity: 100,
              activated: false,
              glowTimer: 0
            },
            {
              id: 'forge',
              name: 'Aether Forge',
              x: 365,
              y: floorY - 6,
              required: ['cyan', 'violet', 'gold'],
              temp: 350,
              safeMin: 300,
              safeMax: 650,
              maxSafeTemp: 850,
              coreIntegrity: 100,
              activated: false,
              glowTimer: 0
            },
            {
              id: 'crucible',
              name: 'Prism Crucible',
              x: 595,
              y: floorY - 6,
              required: ['crimson', 'violet', 'cyan'],
              temp: 340,
              safeMin: 300,
              safeMax: 650,
              maxSafeTemp: 850,
              coreIntegrity: 100,
              activated: false,
              glowTimer: 0
            },
            {
              id: 'vault',
              name: 'Obsidian Vault',
              x: 825,
              y: floorY - 6,
              required: ['gold', 'violet', 'crimson'],
              temp: 370,
              safeMin: 300,
              safeMax: 650,
              maxSafeTemp: 850,
              coreIntegrity: 100,
              activated: false,
              glowTimer: 0
            }
          ];

    this.selectedZoneIndex = 0;

    // Phase 10 & 14: Interactive conveyor belts transporting amber between kiln zones
    this.belts = [
      { id: 'belt-left', x: 60, y: floorY + 34, w: 360, dir: 1, speed: 48, boosted: false },
      { id: 'belt-right', x: 540, y: floorY + 34, w: 360, dir: -1, speed: 48, boosted: false }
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
    z.temp = Math.max(240, z.temp - 170);
    return `${z.name} vented! Temp: ${Math.round(z.temp)}°C.`;
  }

  activateZone(zone) {
    zone.activated = true;
    zone.glowTimer = 2.4;
    zone.temp = Math.min(zone.safeMax - 40, zone.temp + 110);
    this.score += 100;
  }

  interactBelt(beltId) {
    const belt = this.belts.find((b) => b.id === beltId);
    if (!belt) return null;
    belt.dir *= -1;
    belt.speed = belt.speed === 48 ? 82 : 48;
    return `Conveyor ${belt.dir > 0 ? '→' : '←'} (${belt.speed > 50 ? 'Fast' : 'Normal'})`;
  }

  reverseAllBelts() {
    for (const belt of this.belts) {
      belt.dir *= -1;
    }
  }

  isAllRegulated() {
    return this.zones.every(
      (z) => z.activated && z.temp >= z.safeMin && z.temp <= z.safeMax && z.coreIntegrity > 0
    );
  }

  update(dt) {
    for (let i = 0; i < this.zones.length; i++) {
      const z = this.zones[i];
      if (z.glowTimer > 0) z.glowTimer = Math.max(0, z.glowTimer - dt);

      const isSelected = i === this.selectedZoneIndex;
      const heatRate = this.level >= 2 ? 1.55 : 1.0;
      if (isSelected || z.activated) {
        z.temp += (z.activated ? 18 : 12) * heatRate * dt;
      } else {
        z.temp = Math.max(260, z.temp - 14 * dt);
      }

      // Phase 12 & 13: Fragile core protection & safe temperature rewards
      if (z.temp > z.safeMax) {
        z.coreIntegrity = Math.max(20, z.coreIntegrity - 12 * dt);
      } else if (z.activated && z.temp >= z.safeMin && z.temp <= z.safeMax) {
        this.score += 5 * dt;
      }

      if (z.temp >= z.maxSafeTemp) {
        z.temp = z.maxSafeTemp - 90;
      }
    }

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

    // Required filament colors
    const count = zone.required.length;
    for (let i = 0; i < count; i++) {
      const cx = count === 2 ? (i === 0 ? -16 : 16) : (i - 1) * 20;
      ctx.fillStyle = getColorHex(zone.required[i]);
      ctx.beginPath();
      ctx.arc(cx, -46, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1b0c04';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Fragile amber core inside kiln
    const coreColor = zone.temp > zone.safeMax ? '#ff4d4d' : '#62f2ff';
    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.arc(0, -46, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Temperature gauge with safe range marker
    const ratio = Math.min(1, zone.temp / zone.maxSafeTemp);
    const safeStart = zone.safeMin / zone.maxSafeTemp;
    const safeEnd = zone.safeMax / zone.maxSafeTemp;
    const barW = 72;

    ctx.fillStyle = '#160a03';
    ctx.fillRect(-barW / 2, -24, barW, 8);
    ctx.fillStyle = 'rgba(77, 224, 184, 0.25)';
    ctx.fillRect(-barW / 2 + barW * safeStart, -24, barW * (safeEnd - safeStart), 8);

    ctx.fillStyle = zone.temp > zone.safeMax ? '#ff4d36' : zone.temp >= zone.safeMin ? '#4de0b8' : '#ffaa33';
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
