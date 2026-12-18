"use client";

class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getContext(): AudioContext | null {
    if (typeof window === "undefined" || !this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "sine",
    volume = 0.08,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.playTone(680, 0.045, "triangle", 0.045, 0, 420);
  }

  softPop() {
    this.playTone(520, 0.06, "sine", 0.05, 0, 760);
  }

  success() {
    this.playTone(523.25, 0.11, "sine", 0.07, 0);
    this.playTone(659.25, 0.12, "sine", 0.07, 0.07);
    this.playTone(783.99, 0.18, "sine", 0.08, 0.14);
  }

  water() {
    this.playTone(400, 0.09, "sine", 0.06, 0, 780);
    this.playTone(620, 0.1, "sine", 0.05, 0.06, 980);
  }

  setComplete() {
    this.playTone(220, 0.09, "triangle", 0.08, 0, 330);
    this.playTone(440, 0.14, "sine", 0.08, 0.06, 660);
  }

  personalRecord() {
    this.playTone(523.25, 0.12, "triangle", 0.09, 0);
    this.playTone(659.25, 0.12, "triangle", 0.09, 0.09);
    this.playTone(783.99, 0.14, "triangle", 0.09, 0.18);
    this.playTone(1046.5, 0.32, "sine", 0.1, 0.27);
  }

  timerTick() {
    this.playTone(880, 0.04, "sine", 0.035, 0);
  }

  timerDone() {
    this.playTone(880, 0.14, "sine", 0.09, 0);
    this.playTone(880, 0.14, "sine", 0.09, 0.18);
    this.playTone(1174.66, 0.25, "sine", 0.1, 0.36);
  }

  levelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, "triangle", 0.08, idx * 0.08);
    });
  }

  error() {
    this.playTone(240, 0.14, "sawtooth", 0.05, 0, 160);
  }
}

export const soundFX = new SoundEngine();
