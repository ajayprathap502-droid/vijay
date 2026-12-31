// Phase 24: Procedural Web Audio API Sound Effects

class SoundEngine {
  constructor() {
    this.ctx = null;
  }

  _ensureCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(freq, duration, type = 'sine', gainVal = 0.12, endFreq = null) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playActivate() {
    this._tone(330, 0.18, 'triangle', 0.14, 660);
    setTimeout(() => this._tone(523, 0.22, 'sine', 0.12, 880), 80);
  }

  playMismatch() {
    this._tone(210, 0.22, 'sawtooth', 0.09, 130);
  }

  playConveyor() {
    this._tone(160, 0.12, 'square', 0.06, 220);
  }

  playVent() {
    this._tone(480, 0.2, 'sine', 0.08, 180);
  }

  playHit() {
    this._tone(140, 0.25, 'sawtooth', 0.12, 70);
  }

  playVictory() {
    this._tone(440, 0.16, 'triangle', 0.12);
    setTimeout(() => this._tone(554, 0.16, 'triangle', 0.12), 110);
    setTimeout(() => this._tone(659, 0.28, 'triangle', 0.14), 220);
  }
}

export const sfx = new SoundEngine();
