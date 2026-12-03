class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('vocasprout_muted');
      this.muted = saved === 'true';
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(val: boolean): void {
    this.muted = val;
    if (typeof window !== 'undefined') {
      localStorage.setItem('vocasprout_muted', String(val));
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume: number = 0.08,
    delay: number = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public click(): void {
    this.playTone(540, 0.055, 'triangle', 0.06);
  }

  public pop(): void {
    this.playTone(680, 0.075, 'sine', 0.07);
    this.playTone(880, 0.06, 'sine', 0.05, 0.03);
  }

  public softTransition(): void {
    this.playTone(440, 0.09, 'sine', 0.05);
    this.playTone(554.37, 0.12, 'sine', 0.045, 0.05);
  }

  public correct(): void {
    this.playTone(523.25, 0.12, 'triangle', 0.085, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.09, 0.08);
    this.playTone(783.99, 0.22, 'triangle', 0.09, 0.16);
  }

  public incorrect(): void {
    this.playTone(240, 0.14, 'sawtooth', 0.055, 0);
    this.playTone(185, 0.22, 'sawtooth', 0.05, 0.1);
  }

  public levelUp(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.085, idx * 0.09);
    });
  }
}

export const sounds = new SoundEngine();
