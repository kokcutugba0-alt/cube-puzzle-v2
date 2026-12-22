/**
 * Adaptive Background Music Synthesizer (BGM Engine)
 * Web Audio API ile sıfır harici dosya bağımlılığıyla çalışan,
 * Boss, Zaman (Time Attack) ve Buz (Frozen) modlarına özel 3 farklı
 * şarkı barındıran dinamik müzik motoru.
 * (Klasik modda müzik çalmaz; Boss, Zaman ve Buz modlarına özel besteler mevcuttur).
 */

export type BgmTrack = "BOSS" | "TIME_ATTACK" | "FROZEN" | "NONE";

class BgmSynthesizer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private isPlaying: boolean = false;
  private isMuted: boolean = false;
  private volume: number = 0.52; // Boss ve Zaman modlarında daha yüksek ve belirgin ses

  // Aktif şarkı modu
  private currentTrack: BgmTrack = "NONE";

  // Tempo & Intensity
  private tempoMultiplier: number = 1.0;
  private intensity: number = 0.0; // 0.0 -> 1.0

  // Scheduler state
  private timerId: number | null = null;
  private resumeTimeoutId: number | null = null;
  private currentStep: number = 0;
  private nextNoteTime: number = 0;
  private lookaheadMs: number = 25;
  private scheduleAheadSec: number = 0.12;

  // 1. BOSS MODU: Tehditkar, Epik, Karanlık Synthwave (Dm -> Bb -> Gm -> A)
  private bossChords: number[][] = [
    [146.83, 174.61, 220.0, 293.66], // Dm (D3, F3, A3, D4)
    [116.54, 146.83, 174.61, 233.08], // Bb (Bb2, D3, F3, Bb3)
    [98.0, 146.83, 174.61, 196.0],   // Gm (G2, D3, F3, G3)
    [110.0, 138.59, 164.81, 220.0],  // A (A2, C#3, E3, A3)
  ];
  private bossArp: number[] = [
    587.33, 698.46, 880.0, 1046.5, // D5, F5, A5, C6
    466.16, 587.33, 698.46, 932.33, // Bb4, D5, F5, Bb5
    392.0, 466.16, 587.33, 783.99,  // G4, Bb4, D5, G5
    440.0, 554.37, 659.25, 880.0,   // A4, C#5, E5, A5
  ];

  // 2. ZAMAN MODU (Time Attack): Hızlı Nabız, Tik-Tak Gerilimi, Enerjik (Am -> F -> C -> G)
  private timeChords: number[][] = [
    [110.0, 164.81, 220.0, 261.63], // Am (A2, E3, A3, C4)
    [87.31, 130.81, 174.61, 220.0],  // F (F2, C3, F3, A3)
    [130.81, 164.81, 196.0, 261.63], // C (C3, E3, G3, C4)
    [98.0, 146.83, 196.0, 246.94],   // G (G2, D3, G3, B3)
  ];
  private timeArp: number[] = [
    659.25, 523.25, 440.0, 523.25,  // E5, C5, A4, C5
    698.46, 523.25, 440.0, 523.25,  // F5, C5, A4, C5
    783.99, 659.25, 523.25, 659.25,  // G5, E5, C5, E5
    783.99, 587.33, 493.88, 587.33,  // G5, D5, B4, D5
  ];

  // 3. BUZ MODU (Frozen): Kristal Çanlar, Donuk Kış Atmosferi, Büyüleyici (Bm -> Gmaj7 -> Em9 -> F#m7)
  private iceChords: number[][] = [
    [123.47, 185.0, 246.94, 293.66], // Bm (B2, F#3, B3, D4)
    [98.0, 146.83, 196.0, 246.94],   // G (G2, D3, G3, B3)
    [82.41, 164.81, 196.0, 293.66],  // Em9 (E2, E3, G3, D4)
    [92.5, 146.83, 185.0, 220.0],    // F#m (F#2, D3, F#3, A3)
  ];
  private iceArp: number[] = [
    987.77, 1174.66, 1479.98, 1975.53, // B5, D6, F#6, B6 (Kristal Buz Çanları)
    783.99, 987.77, 1174.66, 1567.98,  // G5, B5, D6, G6
    659.25, 880.0, 1174.66, 1318.51,   // E5, A5, D6, E6
    739.99, 880.0, 1108.73, 1479.98,   // F#5, A5, C#6, F#6
  ];

  constructor() {
    if (typeof window !== "undefined") {
      try {
        const savedMute = localStorage.getItem("cube_puzzle_bgm_muted");
        if (savedMute !== null) {
          this.isMuted = savedMute === "true";
        }
      } catch {}
    }
  }

  private initAudio() {
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtxClass();

      this.masterGain = this.ctx.createGain();
      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = "lowpass";
      this.filterNode.frequency.setValueAtTime(2600, this.ctx.currentTime);
      this.filterNode.Q.setValueAtTime(1.4, this.ctx.currentTime);

      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  /**
   * Mod değişimine göre şarkıyı başlatmaz; kullanıcı isteğiyle Zaman, Boss, Buz ve Klasik modlardaki
   * tüm arka plan şarkıları tamamen kaldırılmıştır.
   */
  public setTrack(_track: BgmTrack) {
    this.currentTrack = "NONE";
    this.stop();
  }

  public getTrack(): BgmTrack {
    return "NONE";
  }

  public start() {
    // Kullanıcı kuralı: Zaman, Boss ve Buz modundaki tüm arka plan şarkıları kaldırıldı.
    this.isPlaying = false;
    this.stop();
    return;
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.resumeTimeoutId !== null) {
      window.clearTimeout(this.resumeTimeoutId);
      this.resumeTimeoutId = null;
    }
    if (this.ctx && this.masterGain) {
      try {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(0, now);
      } catch {}
    }
  }

  /**
   * Patlama ve Spiker sesleri sırasında Boss ve Zaman şarkısını duraklatır,
   * ses bitince kaldığı adımdan (step) devam ettirir.
   */
  public pauseForSfx(durationSec: number) {
    // Sadece Boss ve Zaman modlarındaki şarkılar duraklasın
    if (this.currentTrack !== "BOSS" && this.currentTrack !== "TIME_ATTACK") return;
    if (!this.isPlaying || this.isMuted || !this.ctx || !this.masterGain) return;

    if (this.resumeTimeoutId !== null) {
      window.clearTimeout(this.resumeTimeoutId);
      this.resumeTimeoutId = null;
    }

    // Şarkı zamanlayıcısını durdur
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }

    // Sesi hemen kes
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.linearRampToValueAtTime(0, now + 0.02);

    // SFX veya spiker sesi bitince şarkı kaldığı adımdan devam etsin
    this.resumeTimeoutId = window.setTimeout(() => {
      this.resumeTimeoutId = null;
      if (!this.isPlaying || this.isMuted || !this.ctx || !this.masterGain) return;

      const resumeTime = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(resumeTime);
      this.masterGain.gain.linearRampToValueAtTime(this.volume, resumeTime + 0.08);
      this.nextNoteTime = resumeTime + 0.04;
      this.scheduleLoop();
    }, Math.max(200, Math.floor(durationSec * 1000)));
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    try {
      localStorage.setItem("cube_puzzle_bgm_muted", String(muted));
    } catch {}
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(muted ? 0 : this.volume, now + 0.08);
    }
    if (!muted && !this.isPlaying && this.currentTrack !== "NONE") {
      this.start();
    }
  }

  public toggleMute(): boolean {
    this.setMute(!this.isMuted);
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain && !this.isMuted) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.05);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public setAdaptiveTempo(factor: number) {
    this.tempoMultiplier = Math.max(0.9, Math.min(1.85, factor));
  }

  public setIntensity(val: number) {
    this.intensity = Math.max(0, Math.min(1, val));
    if (this.ctx && this.filterNode) {
      // Moduna göre filtre karakteristiği
      let baseFreq = 2200;
      if (this.currentTrack === "FROZEN") baseFreq = 3400; // Kristal parıltı
      if (this.currentTrack === "BOSS") baseFreq = 1800; // Ağır baslar
      const targetFreq = baseFreq + this.intensity * 2500;
      const now = this.ctx.currentTime;
      this.filterNode.frequency.cancelScheduledValues(now);
      this.filterNode.frequency.linearRampToValueAtTime(targetFreq, now + 0.2);
    }
  }

  // ==================== SYNTHESIZER VOICES ====================

  /**
   * Bas Sentezi
   */
  private playBass(time: number, freq: number, duration: number) {
    if (!this.ctx || !this.filterNode) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      if (this.currentTrack === "BOSS") {
        // Boss: Agresif testere dalgası ve derin bas
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq * 0.5, time);
      } else if (this.currentTrack === "TIME_ATTACK") {
        // Zaman: Enerjik kare/üçgen bas
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq * 0.5, time);
      } else {
        // Buz: Yumuşak sub-sine bas
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, time);
      }

      const baseGain = (this.currentTrack === "BOSS" ? 0.32 : this.currentTrack === "TIME_ATTACK" ? 0.28 : 0.20) * (1 + this.intensity * 0.3) * this.volume;
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(baseGain, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      osc.connect(gain);
      gain.connect(this.filterNode);

      osc.start(time);
      osc.stop(time + duration + 0.05);
    } catch {}
  }

  /**
   * Pad / Atmosfer Akoru
   */
  private playChord(time: number, chords: number[][], chordIdx: number, duration: number) {
    if (!this.ctx || !this.filterNode) return;
    const chord = chords[chordIdx % chords.length];

    chord.forEach((pitch, i) => {
      if (!this.ctx || !this.filterNode) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = this.currentTrack === "FROZEN" ? "sine" : "triangle";
        const detuneCents = (i % 2 === 0 ? 3 : -3);
        osc.frequency.setValueAtTime(pitch, time);
        osc.detune.setValueAtTime(detuneCents, time);

        const padVol = (this.currentTrack === "BOSS" ? 0.09 : this.currentTrack === "TIME_ATTACK" ? 0.08 : 0.06) * this.volume;
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(padVol, time + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.0005, time + duration);

        osc.connect(gain);
        gain.connect(this.filterNode);

        osc.start(time);
        osc.stop(time + duration + 0.05);
      } catch {}
    });
  }

  /**
   * Kristal Arpej / Çan / Lead Sentezi
   */
  private playArp(time: number, pitch: number, duration: number) {
    if (!this.ctx || !this.filterNode) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      if (this.currentTrack === "FROZEN") {
        // Buz: İnce cam/kristal tınısı (Sine + hızlı çan tınlaması)
        osc.type = "sine";
        const arpVol = 0.09 * (1 + this.intensity * 0.4) * this.volume;
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(arpVol, time + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0002, time + duration * 1.5);
      } else if (this.currentTrack === "BOSS") {
        // Boss: Keskin gerilimli belirgin synth lead
        osc.type = "sawtooth";
        const arpVol = 0.13 * (1 + this.intensity * 0.5) * this.volume;
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(arpVol, time + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0005, time + duration);
      } else {
        // Zaman: Tempolu belirgin arcade pluck
        osc.type = "triangle";
        const arpVol = 0.14 * (1 + this.intensity * 0.5) * this.volume;
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(arpVol, time + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0005, time + duration);
      }

      osc.frequency.setValueAtTime(pitch, time);
      osc.connect(gain);
      gain.connect(this.filterNode);

      osc.start(time);
      osc.stop(time + duration + 0.05);
    } catch {}
  }

  /**
   * Ritim / Vuruş
   */
  private playBeat(time: number, isAccent: boolean) {
    if (!this.ctx || !this.filterNode) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      if (this.currentTrack === "FROZEN") {
        // Buz modunda yumuşak su damlası / kar tıkırtısı
        osc.type = "sine";
        osc.frequency.setValueAtTime(280, time);
        osc.frequency.exponentialRampToValueAtTime(60, time + 0.04);
        const beatVol = (isAccent ? 0.08 : 0.04) * this.volume;
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(beatVol, time + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.0005, time + 0.05);
      } else if (this.currentTrack === "BOSS") {
        // Boss modunda ağır davul vuruşu
        osc.type = "sine";
        osc.frequency.setValueAtTime(isAccent ? 160 : 110, time);
        osc.frequency.exponentialRampToValueAtTime(36, time + 0.09);
        const beatVol = (isAccent ? 0.32 : 0.22) * (1 + this.intensity * 0.5) * this.volume;
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(beatVol, time + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
      } else {
        // Zaman modunda tik-tak nabız vuruşu
        osc.type = "sine";
        osc.frequency.setValueAtTime(isAccent ? 180 : 120, time);
        osc.frequency.exponentialRampToValueAtTime(45, time + 0.06);
        const beatVol = (isAccent ? 0.28 : 0.18) * (1 + this.intensity * 0.6) * this.volume;
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(beatVol, time + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
      }

      osc.connect(gain);
      gain.connect(this.filterNode);

      osc.start(time);
      osc.stop(time + 0.15);
    } catch {}
  }

  // ==================== LOOKAHEAD SCHEDULER ====================

  private scheduleLoop = () => {
    if (!this.isPlaying || !this.ctx || this.currentTrack === "NONE") return;

    // Her moda özel temel BPM
    let baseBpm = 104;
    if (this.currentTrack === "BOSS") baseBpm = 118;
    else if (this.currentTrack === "TIME_ATTACK") baseBpm = 124;
    else if (this.currentTrack === "FROZEN") baseBpm = 94;

    const effectiveBpm = baseBpm * this.tempoMultiplier;
    const secondsPer16th = (60.0 / effectiveBpm) / 4.0;

    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadSec) {
      this.scheduleStep(this.currentStep, this.nextNoteTime, secondsPer16th);
      this.nextNoteTime += secondsPer16th;
      this.currentStep = (this.currentStep + 1) % 64;
    }

    this.timerId = window.setTimeout(this.scheduleLoop, this.lookaheadMs);
  };

  private scheduleStep(step: number, time: number, stepDuration: number) {
    let chords = this.timeChords;
    let arps = this.timeArp;

    if (this.currentTrack === "BOSS") {
      chords = this.bossChords;
      arps = this.bossArp;
    } else if (this.currentTrack === "FROZEN") {
      chords = this.iceChords;
      arps = this.iceArp;
    }

    const chordIndex = Math.floor(step / 16);
    const barStep = step % 16;

    // 1. Akor Pad Katmanı
    if (barStep === 0) {
      this.playChord(time, chords, chordIndex, stepDuration * 15.5);
    }

    // 2. Bas Hattı
    if (this.currentTrack === "BOSS") {
      // Boss: Hızlı ve ritmik 8'lik baslar
      if (barStep % 2 === 0) {
        const chord = chords[chordIndex];
        const bassFreq = chord[0];
        this.playBass(time, bassFreq, stepDuration * 1.6);
      }
    } else if (this.currentTrack === "TIME_ATTACK") {
      // Zaman: Tik-tak senkoplu bas
      if (barStep === 0 || barStep === 4 || barStep === 8 || barStep === 12) {
        const chord = chords[chordIndex];
        this.playBass(time, chord[0], stepDuration * 3.2);
      }
    } else {
      // Buz: Sakin aralıklı bas
      if (barStep === 0 || barStep === 8) {
        const chord = chords[chordIndex];
        this.playBass(time, chord[0], stepDuration * 6.0);
      }
    }

    // 3. Ritim / Vuruş
    if (this.currentTrack === "BOSS") {
      if (barStep === 0 || barStep === 4 || barStep === 8 || barStep === 12) {
        this.playBeat(time, barStep === 0 || barStep === 8);
      }
    } else if (this.currentTrack === "TIME_ATTACK") {
      if (barStep % 4 === 0) {
        this.playBeat(time, barStep === 0);
      }
    } else {
      // Buz modunda sadece 4 barda bir hafif tıkırtı
      if (barStep === 0 || barStep === 8) {
        this.playBeat(time, barStep === 0);
      }
    }

    // 4. Arpej Melodisi
    if (this.currentTrack === "FROZEN") {
      // Buz modunda kristal çanlar
      if (step % 2 === 0) {
        const arpIdx = (step / 2) % arps.length;
        this.playArp(time, arps[arpIdx], stepDuration * 2.2);
      }
    } else {
      if (step % 2 === 0) {
        const arpIdx = (step / 2) % arps.length;
        this.playArp(time, arps[arpIdx], stepDuration * 1.8);
      }
    }
  }
}

export const bgm = new BgmSynthesizer();
export default bgm;
