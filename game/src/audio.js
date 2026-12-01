// Bloomhaven — all sound is synthesised live with the Web Audio API.
// No audio files, no network: every blip, splash and chime is drawn from
// oscillators and filtered noise, composed here in code.
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
    this.birdTimer = 0;
  }

  /** Create the audio context on the first real user gesture. Safe to call anytime. */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);
    } catch (e) {
      this.ctx = null;
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  /** A short tone: frequency slides from f0 to f1 over `dur` seconds. */
  tone(f0, f1, dur, type, vol, when = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(Math.max(20, f0), t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    gain.gain.setValueAtTime(vol || 0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  /** A burst of filtered noise, for splashes, rustles and pops. */
  noise(dur, vol, freq, when = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq || 1200;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t);
  }

  till() { this.noise(0.16, 0.25, 500); this.tone(140, 70, 0.12, 'triangle', 0.15); }
  plant() { this.tone(520, 760, 0.12, 'sine', 0.22); this.noise(0.08, 0.12, 1800, 0.02); }
  water() { this.noise(0.35, 0.18, 2400); this.tone(900, 500, 0.3, 'sine', 0.05); }
  harvest() { this.tone(660, 990, 0.12, 'sine', 0.22); this.tone(990, 1320, 0.14, 'sine', 0.18, 0.09); }
  coin() { this.tone(1180, 1180, 0.07, 'square', 0.08); this.tone(1560, 1560, 0.12, 'square', 0.08, 0.07); }
  weed() { this.noise(0.12, 0.2, 900); this.tone(300, 180, 0.1, 'triangle', 0.12); }
  pest() { this.tone(220, 90, 0.15, 'sawtooth', 0.1); }
  error() { this.tone(180, 120, 0.15, 'square', 0.08); }
  levelUp() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, f, 0.16, 'sine', 0.2, i * 0.09)); }
  dayEnd() { this.tone(392, 392, 0.25, 'sine', 0.16); this.tone(523, 523, 0.3, 'sine', 0.16, 0.18); }
  click() { this.tone(700, 900, 0.05, 'sine', 0.12); }
  buy() { this.coin(); this.tone(880, 1100, 0.1, 'sine', 0.14, 0.05); }
  season() { [392, 523, 659, 784].forEach((f, i) => this.tone(f, f, 0.22, 'triangle', 0.16, i * 0.12)); }

  /** Occasional birdsong while the garden is sunny. Call once a frame with dt. */
  ambient(dt, weather, timeOfDay) {
    if (!this.ctx || this.muted) return;
    this.birdTimer -= dt;
    if (this.birdTimer > 0) return;
    this.birdTimer = 4 + Math.random() * 7;
    if (weather !== 'rain' && timeOfDay > 0.05 && timeOfDay < 0.8 && Math.random() < 0.7) {
      const base = 2200 + Math.random() * 900;
      this.tone(base, base * 1.3, 0.09, 'sine', 0.04);
      this.tone(base * 1.15, base * 0.9, 0.08, 'sine', 0.035, 0.12);
    }
  }
}
