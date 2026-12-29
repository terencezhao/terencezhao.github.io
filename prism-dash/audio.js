/* ==========================================================================
   PRISM DASH — Procedural Web Audio Engine
   Zero external files. Crisp geometric synth & harmonic feedback.
   ========================================================================== */

(function () {
  const PENTATONIC = [
    261.63, // C4
    293.66, // D4
    329.63, // E4
    392.00, // G4
    440.00, // A4
    523.25, // C5
    587.33, // D5
    659.25, // E5
    783.99, // G5
    880.00, // A5
    1046.50, // C6
    1174.66, // D6
    1318.51 // E6
  ];

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.noiseBuffer = null;
      this.muted = this._loadMute();
    }

    _loadMute() {
      try {
        return localStorage.getItem("prism_dash_muted") === "1";
      } catch {
        return false;
      }
    }

    _ensure() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.28;
        this.master.connect(this.ctx.destination);
        this._buildNoiseBuffer();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    _buildNoiseBuffer() {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 0.4);
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    unlock() {
      this._ensure();
    }

    setMuted(val) {
      this.muted = !!val;
      try {
        localStorage.setItem("prism_dash_muted", this.muted ? "1" : "0");
      } catch {
        // ignore storage errors in restricted iframes
      }
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.28, this.ctx.currentTime, 0.02);
      }
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    playStart() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [329.63, 440, 523.25, 659.25];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.045);
        gain.gain.setValueAtTime(0.0001, now + i * 0.045);
        gain.gain.linearRampToValueAtTime(0.18, now + i * 0.045 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 0.24);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 0.26);
      });
    }

    playDash() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Crisp pitch-drop sine whoosh
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.12);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.14);

      // Filtered air transient
      if (this.noiseBuffer) {
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(2200, now);
        filter.frequency.exponentialRampToValueAtTime(600, now + 0.11);
        filter.Q.value = 1.6;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.14, now);
        nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.master);
        noise.start(now);
        noise.stop(now + 0.12);
      }
    }

    playShatter(chainCount = 1, multi = 1) {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const idx = Math.min(PENTATONIC.length - 1, Math.max(0, chainCount - 1));
      const root = PENTATONIC[idx];

      // Harmonic crystal bell
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(root, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.3);

      // Overtone shimmer on multi-shatter
      if (multi > 1) {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(root * 1.5, now + 0.02);
        gain2.gain.setValueAtTime(0.001, now + 0.02);
        gain2.gain.linearRampToValueAtTime(0.22, now + 0.035);
        gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
        osc2.connect(gain2);
        gain2.connect(this.master);
        osc2.start(now + 0.02);
        osc2.stop(now + 0.34);
      }

      // Punchy sub thump
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(140, now);
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.09);
      subGain.gain.setValueAtTime(0.34, now);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
      sub.connect(subGain);
      subGain.connect(this.master);
      sub.start(now);
      sub.stop(now + 0.11);

      // Crisp glass-like snap
      if (this.noiseBuffer) {
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = 2800;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.16, now);
        nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        noise.connect(hp);
        hp.connect(nGain);
        nGain.connect(this.master);
        noise.start(now);
        noise.stop(now + 0.07);
      }
    }

    playGraze() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(1760, now + 0.055);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    playPhase() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(659.25, now);
      osc.frequency.exponentialRampToValueAtTime(1318.5, now + 0.14);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.2);
    }

    playPickup() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1174.66, now + 0.035);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.15);
    }

    playEmp() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.025);
        gain.gain.setValueAtTime(0.18, now + i * 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now + i * 0.025);
        osc.stop(now + 0.38);
      });
    }

    playLaserFire() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.22);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 900;
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.25);
    }

    playBolt() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.085);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.1);
    }

    playShieldHit() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.22);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 720;
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.26);

      if (this.noiseBuffer) {
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 1800;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.2, now);
        nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        noise.connect(bp);
        bp.connect(nGain);
        nGain.connect(this.master);
        noise.start(now);
        noise.stop(now + 0.18);
      }
    }

    playStageClear() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now + i * 0.055);
        gain.gain.setValueAtTime(0.001, now + i * 0.055);
        gain.gain.linearRampToValueAtTime(0.2, now + i * 0.055 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.36);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.38);
      });
    }

    playUpgradePick() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 1046.5];
      notes.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + i * 0.04);
        gain.gain.setValueAtTime(0.001, now + i * 0.04);
        gain.gain.linearRampToValueAtTime(0.22, now + i * 0.04 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.04 + 0.28);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.3);
      });
    }

    playBossSpawn() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [110, 164.81, 220].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f * 0.85, now + i * 0.07);
        osc.frequency.linearRampToValueAtTime(f, now + 0.45 + i * 0.07);
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 540;
        gain.gain.setValueAtTime(0.001, now + i * 0.07);
        gain.gain.linearRampToValueAtTime(0.16, now + 0.16 + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72 + i * 0.07);
        osc.connect(lp);
        lp.connect(gain);
        gain.connect(this.master);
        osc.start(now + i * 0.07);
        osc.stop(now + 0.75 + i * 0.07);
      });
    }

    playBossHit() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(88, now + 0.11);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.13);
    }

    playArmorCrack() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(740, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.08);
      const hp = ctx.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.value = 1400;
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      osc.connect(hp);
      hp.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.1);
    }

    playBossDefeat() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now + i * 0.045);
        gain.gain.setValueAtTime(0.001, now + i * 0.045);
        gain.gain.linearRampToValueAtTime(0.22, now + i * 0.045 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 0.55);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 0.58);
      });
    }

    playGameOver() {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Low impact
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = "sawtooth";
      sub.frequency.setValueAtTime(160, now);
      sub.frequency.exponentialRampToValueAtTime(38, now + 0.38);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 420;
      subGain.gain.setValueAtTime(0.32, now);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      sub.connect(lp);
      lp.connect(subGain);
      subGain.connect(this.master);
      sub.start(now);
      sub.stop(now + 0.44);

      // Descending reflective triad
      const notes = [440, 329.63, 261.63];
      notes.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now + 0.08 + i * 0.09);
        gain.gain.setValueAtTime(0.001, now + 0.08 + i * 0.09);
        gain.gain.linearRampToValueAtTime(0.16, now + 0.1 + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55 + i * 0.09);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now + 0.08 + i * 0.09);
        osc.stop(now + 0.58 + i * 0.09);
      });
    }
  }

  window.PrismAudio = new SoundEngine();
})();
