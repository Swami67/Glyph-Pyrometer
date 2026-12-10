/**
 * Procedural Web Audio synthesizer for G1266: Glyph Pyrometer.
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  playTone(freq, duration, type = 'triangle', volume = 0.12, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playJump() {
    this.playTone(230, 0.13, 'triangle', 0.1, 410);
  }

  playEtch(index = 0) {
    const freqs = [440, 554.37, 659.25];
    this.playTone(freqs[index % freqs.length], 0.14, 'sine', 0.12, freqs[index % freqs.length] * 1.12);
  }

  playSlide() {
    this.playTone(320, 0.1, 'square', 0.06, 220);
  }

  playRegulate() {
    this.playTone(523.25, 0.18, 'sine', 0.11);
    setTimeout(() => this.playTone(783.99, 0.24, 'sine', 0.1), 90);
  }

  playWindWarn() {
    this.playTone(190, 0.28, 'sawtooth', 0.05, 290);
  }

  playWindGust() {
    this.playTone(135, 0.45, 'sawtooth', 0.07, 92);
  }

  playOverload() {
    this.playTone(180, 0.35, 'sawtooth', 0.16, 65);
    setTimeout(() => this.playTone(120, 0.3, 'square', 0.14, 55), 80);
  }

  playMeltdown() {
    this.playTone(260, 0.45, 'sawtooth', 0.15, 70);
  }

  playVictory() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.25, 'triangle', 0.11), idx * 95);
    });
  }
}

export const audio = new SoundEngine();
