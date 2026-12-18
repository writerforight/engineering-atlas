/**
 * Original desert tune generated live with WebAudio (D hijaz scale over a
 * filtered drone and a darbuka-like pattern). Nothing is downloaded.
 */
const SCALE = [0, 1, 4, 5, 7, 8, 10]; // D Eb F# G A Bb C
const ROOT = 146.83; // D3
const RHYTHM = ['D', '', 'T', '', 'D', 'T', '', 'T'];

function hz(i: number): number {
  const o = Math.floor(i / 7);
  const k = ((i % 7) + 7) % 7;
  return ROOT * Math.pow(2, o + SCALE[k]! / 12);
}

export class DesertMusic {
  private ac: AudioContext | null = null;
  private master!: GainNode;
  private rev!: ConvolverNode;
  private timer: number | null = null;
  private nextT = 0;
  private step = 0;
  private noteIdx = 7;
  private phraseLeft = 0;
  /** Night plays slower and softer. */
  night = false;

  get playing(): boolean {
    return this.ac?.state === 'running';
  }

  async toggle(): Promise<boolean> {
    if (!this.ac) {
      this.start();
      return true;
    }
    if (this.ac.state === 'running') {
      await this.ac.suspend();
      return false;
    }
    await this.ac.resume();
    return true;
  }

  stop(): void {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    void this.ac?.close();
    this.ac = null;
  }

  private start(): void {
    const ac = new AudioContext();
    this.ac = ac;
    this.master = ac.createGain();
    this.master.gain.value = 0;
    this.master.connect(ac.destination);
    this.master.gain.linearRampToValueAtTime(0.9, ac.currentTime + 2.5);

    const len = ac.sampleRate * 3;
    const buf = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    this.rev = ac.createConvolver();
    this.rev.buffer = buf;
    const rg = ac.createGain();
    rg.gain.value = 0.45;
    this.rev.connect(rg);
    rg.connect(this.master);

    // drone D + A through a slowly breathing low-pass
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    lp.Q.value = 4;
    const lfo = ac.createOscillator();
    const lg = ac.createGain();
    lfo.frequency.value = 0.07;
    lg.gain.value = 220;
    lfo.connect(lg);
    lg.connect(lp.frequency);
    lfo.start();
    const dg = ac.createGain();
    dg.gain.value = 0.05;
    lp.connect(dg);
    dg.connect(this.master);
    dg.connect(this.rev);
    for (const [f, det] of [
      [73.42, 0],
      [73.42, 6],
      [110, -4],
    ] as const) {
      const o = ac.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.detune.value = det;
      o.connect(lp);
      o.start();
    }
    this.nextT = ac.currentTime + 0.2;
    this.timer = window.setInterval(() => this.schedule(), 40);
  }

  private pluck(t: number, f: number, vel: number): void {
    const ac = this.ac!;
    const o = ac.createOscillator();
    const o2 = ac.createOscillator();
    const f1 = ac.createBiquadFilter();
    const g = ac.createGain();
    o.type = 'sawtooth';
    o2.type = 'triangle';
    o.frequency.setValueAtTime(f * 0.985, t);
    o.frequency.linearRampToValueAtTime(f, t + 0.04);
    o2.frequency.value = f * 2;
    f1.type = 'lowpass';
    f1.Q.value = 6;
    f1.frequency.setValueAtTime(f * 7, t);
    f1.frequency.exponentialRampToValueAtTime(f * 1.3, t + 0.5);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16 * vel, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 1.1);
    const g2 = ac.createGain();
    g2.gain.value = 0.25;
    o2.connect(g2);
    g2.connect(f1);
    o.connect(f1);
    f1.connect(g);
    g.connect(this.master);
    g.connect(this.rev);
    o.start(t);
    o2.start(t);
    o.stop(t + 1.2);
    o2.stop(t + 1.2);
  }

  private drum(t: number, low: boolean, vel: number): void {
    const ac = this.ac!;
    if (low) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.frequency.setValueAtTime(110, t);
      o.frequency.exponentialRampToValueAtTime(48, t + 0.18);
      g.gain.setValueAtTime(0.5 * vel, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + 0.4);
      return;
    }
    const n = ac.createBufferSource();
    const b = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.08), ac.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    n.buffer = b;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3200;
    bp.Q.value = 1.2;
    const g = ac.createGain();
    g.gain.value = 0.22 * vel;
    n.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    g.connect(this.rev);
    n.start(t);
  }

  private schedule(): void {
    const ac = this.ac;
    if (!ac) return;
    const night = this.night;
    const eighth = (night ? 60 / 62 : 60 / 88) / 2;
    while (this.nextT < ac.currentTime + 0.15) {
      const s = this.step % 8;
      const r = RHYTHM[s];
      if (r) this.drum(this.nextT, r === 'D', night ? 0.35 : 0.8);
      if (this.phraseLeft <= 0 && s === 0 && Math.random() < 0.5) this.phraseLeft = 6 + Math.floor(Math.random() * 8);
      if (this.phraseLeft > 0 && Math.random() < (night ? 0.45 : 0.65)) {
        const mv = [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)]!;
        this.noteIdx = Math.max(4, Math.min(14, this.noteIdx + mv));
        if (this.phraseLeft === 1) this.noteIdx = 7; // back to the root
        this.pluck(this.nextT, hz(this.noteIdx), night ? 0.6 : 1);
        if (Math.random() < 0.18) this.pluck(this.nextT + eighth / 2, hz(this.noteIdx + 1), 0.6);
        this.phraseLeft--;
      }
      this.nextT += eighth;
      this.step++;
    }
  }
}
