import { bgm, BgmTrack } from "./bgm";

export type PraiseType = "COOL" | "GREAT" | "PERFECT" | "LEGENDARY" | "COMBO";

export type ExplosionSoundPreset =
  | "block_blast"
  | "marimba"
  | "bubble_pop"
  | "crystal"
  | "bamboo"
  | "water_drop"
  | "arcade_8bit"
  | "sci_fi"
  | "switch_key"
  | "glockenspiel";

export interface ExplosionSoundInfo {
  id: ExplosionSoundPreset;
  name: string;
  desc: string;
  icon: string;
}

export const EXPLOSION_SOUND_PRESETS: ExplosionSoundInfo[] = [
  { id: "block_blast", name: "Orijinal Block Blast (Videodaki Ses)", desc: "Videodaki gerçek Block Blast ahşap balon patlatması ve neşeli kombo tınısı", icon: "💥" },
  { id: "marimba", name: "Doğal Ahşap Marimba", desc: "Sıcak ahşap tokmak ve perküsyon vuruşu", icon: "🪵" },
  { id: "bubble_pop", name: "Balonlu Ambalaj", desc: "Çıtır pıt pıt plastik hava balonu patlatması", icon: "🫧" },
  { id: "crystal", name: "Kristal Kar Tınısı", desc: "Berrak, parıltılı şeffaf cam çanı tınısı", icon: "💎" },
  { id: "bamboo", name: "Islak Bambu", desc: "İçi boş rezonanslı organik bambu vuruşu", icon: "🎋" },
  { id: "water_drop", name: "Berrak Su Damlası", desc: "Ferahlatıcı doğal su damlası 'bloop' sesi", icon: "💧" },
  { id: "arcade_8bit", name: "Retro Piksel Arcade", desc: "Nostaljik 8-bit tatlı oyun salonu patlaması", icon: "👾" },
  { id: "sci_fi", name: "Neon Kozmik Synth", desc: "Fütüristik yumuşak neon synth lazer darbesi", icon: "🚀" },
  { id: "switch_key", name: "Mekanik Tuş Sesi", desc: "Ultra tatmin edici tok klavye switch vuruşu", icon: "⌨️" },
  { id: "glockenspiel", name: "Işıltılı Çan & Zil", desc: "Neşeli, parlak melodik metalik çan", icon: "🔔" },
];

class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGainNode: GainNode | null = null;
  private compressorNode: DynamicsCompressorNode | null = null;
  private volume: number = 0.8;
  private isMuted: boolean = false;
  private isVoiceEnabled: boolean = true;
  private isVibrationEnabled: boolean = true;
  private speechVoices: SpeechSynthesisVoice[] = [];
  private selectedVoice: SpeechSynthesisVoice | null = null;
  private explosionSoundPreset: ExplosionSoundPreset = "block_blast";
  private activeFlightGains: GainNode[] = [];
  private activeFlightSources: (AudioBufferSourceNode | OscillatorNode)[] = [];
  private v2BlastBuffers: Record<string, AudioBuffer | null> = { a: null, b: null, c: null, d: null, e: null, f: null, g: null, h: null };
  private v2AudioElements: Record<string, HTMLAudioElement | null> = { a: null, b: null, c: null, d: null, e: null, f: null, g: null, h: null };
  private v2ComboBuffers: Record<number, AudioBuffer | null> = {};
  private v2ComboAudioElements: Record<number, HTMLAudioElement | null> = {};
  private patternBuffers: Record<number, AudioBuffer | null> = { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null };
  private patternAudioElements: Record<number, HTMLAudioElement | null> = { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null };
  private patternNames: Record<number, string> = {
    1: "pattern_1",
    2: "pattern_2",
    3: "pattern_3",
    4: "pattern_4_vid1",
    // KULLANICI KURALI: 5. patlamada great desin, 6'da yok, 7'de var, 8'de yok
    5: "pattern_5_vid2",     // Great! seslendirmesi VAR
    6: "pattern_6_novoice",  // Great! seslendirmesi YOK (aynı güçte patlama darbesi)
    7: "pattern_7_vid2",     // Great! seslendirmesi VAR
    8: "pattern_8_vid2",     // Great! seslendirmesi YOK (aynı güçte patlama darbesi)
  };
  private v2PatternIndex: number = 0;
  private videoBlastBuffers: (AudioBuffer | null)[] = new Array(11).fill(null);
  private preloadedAudioElements: (HTMLAudioElement | null)[] = new Array(11).fill(null);
  private hasPreloadedVideoSounds: boolean = false;
  private boardSweepBuffer: AudioBuffer | null = null;
  private boardSweepAudioEl: HTMLAudioElement | null = null;
  private activeBoardSweepSource: AudioBufferSourceNode | null = null;
  private activeBoardSweepElement: HTMLAudioElement | null = null;
  private vid3SweepBuffer: AudioBuffer | null = null;
  private vid3SweepAudioEl: HTMLAudioElement | null = null;
  private activeVid3SweepSource: AudioBufferSourceNode | null = null;
  private activeVid3SweepElement: HTMLAudioElement | null = null;
  private activeVid3SweepExtras: { stop: (when?: number) => void; disconnect: () => void }[] = [];
  private activeVid3SweepExtraGains: GainNode[] = [];
  private hasPreloadedVid3Sweep: boolean = false;
  private hasPreloadedBoardSweep: boolean = false;

  public preloadVideo3SweepSound() {
    if (typeof window === "undefined") return;
    if (this.hasPreloadedVid3Sweep || this.vid3SweepBuffer) return;
    this.hasPreloadedVid3Sweep = true;
    if (!this.ctx) this.initContext();
    if (this.ctx) {
      fetch("/sounds/vid3_sweep_audio.mp3?v=2")
        .then((resp) => (resp.ok ? resp.arrayBuffer() : null))
        .then((ab) => (ab && this.ctx ? this.ctx.decodeAudioData(ab) : null))
        .then((buf) => {
          if (buf) this.vid3SweepBuffer = buf;
          else this.hasPreloadedVid3Sweep = false;
        })
        .catch(() => {
          this.hasPreloadedVid3Sweep = false;
        });
    } else {
      this.hasPreloadedVid3Sweep = false;
    }
  }

  public preloadBoardSweepSound() {
    if (typeof window === "undefined") return;
    this.preloadVideo3SweepSound();
    if (this.hasPreloadedBoardSweep || this.boardSweepBuffer) return;
    this.hasPreloadedBoardSweep = true;
    if (!this.ctx) this.initContext();
    if (this.ctx) {
      fetch("/sounds/vid1_sweep_audio.wav?v=40")
        .then((resp) => (resp.ok ? resp.arrayBuffer() : null))
        .then((ab) => (ab && this.ctx ? this.ctx.decodeAudioData(ab) : null))
        .then((buf) => {
          if (buf) this.boardSweepBuffer = buf;
          else this.hasPreloadedBoardSweep = false;
        })
        .catch(() => {
          this.hasPreloadedBoardSweep = false;
        });
    } else {
      this.hasPreloadedBoardSweep = false;
    }
  }

  private getPatternVersion(pIdx: number): string {
    return pIdx === 6 || pIdx === 8 ? "v=41" : "v=39";
  }

  public async preloadVideoBlastSounds() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      this.initContext();
    }
    if (this.hasPreloadedVideoSounds) return;
    this.hasPreloadedVideoSounds = true;

    this.preloadBoardSweepSound();

    const v2Keys = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
    const comboIndices = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const patternIndices = [1, 2, 3, 4, 5, 6, 7, 8];

    const fetchBuf = async (wavUrl: string, mp3Url: string): Promise<AudioBuffer | null> => {
      try {
        let resp = await fetch(wavUrl);
        if (resp.status === 404) {
          resp = await fetch(mp3Url);
        }
        if (!resp.ok) return null;
        const ab = await resp.arrayBuffer();
        if (!this.ctx) this.initContext();
        if (!this.ctx) return null;
        return await this.ctx.decodeAudioData(ab);
      } catch {
        return null;
      }
    };

    const tasks: (() => Promise<void>)[] = [];

    for (const pIdx of patternIndices) {
      const name = this.patternNames[pIdx];
      const ver = this.getPatternVersion(pIdx);
      tasks.push(async () => {
        const buf = await fetchBuf(
          `/sounds/video2_blasts/${name}.wav?${ver}`,
          `/sounds/video2_blasts/${name}.mp3?${ver}`
        );
        if (buf) this.patternBuffers[pIdx] = buf;
      });
    }

    for (const k of v2Keys) {
      tasks.push(async () => {
        const buf = await fetchBuf(
          `/sounds/video2_blasts/v2_blast_${k}.wav?v=39`,
          `/sounds/video2_blasts/v2_blast_${k}.mp3?v=39`
        );
        if (buf) this.v2BlastBuffers[k] = buf;
      });
    }

    for (const idx of comboIndices) {
      tasks.push(async () => {
        const buf = await fetchBuf(
          `/sounds/video2_blasts/v2_combo_${idx}.wav?v=39`,
          `/sounds/video2_blasts/v2_combo_${idx}.mp3?v=39`
        );
        if (buf) this.v2ComboBuffers[idx] = buf;
      });
    }

    try {
      for (let i = 0; i < tasks.length; i += 2) {
        await Promise.all(tasks.slice(i, i + 2).map((fn) => fn()));
        if (i + 2 < tasks.length) {
          await new Promise((r) => setTimeout(r, 80));
        }
      }
    } catch {
      // ignore
    }
  }

  /**
   * Aktif roket/meteor uçuş seslerini anında ve pürüzsüzce sonlandırır.
   * Roket ve meteor ekranı terk ettiğinde veya overlay unmount olduğunda sesin arkadan devam etmesini kesinlikle önler.
   */
  public stopFlightSound() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      // Tüm aktif gain'leri anında sustur
      this.activeFlightGains.forEach((g) => {
        try {
          g.gain.cancelScheduledValues(now);
          g.gain.setValueAtTime(0, now);
          g.disconnect();
        } catch {
          // ignore
        }
      });
      this.activeFlightGains = [];

      // Tüm ses kaynaklarını anında durdur ve bağlantısını kopar
      this.activeFlightSources.forEach((s) => {
        try {
          s.stop(0);
          s.disconnect();
        } catch {
          // ignore
        }
      });
      this.activeFlightSources = [];
    } catch {
      // ignore
    }
  }

  /**
   * Görev tamamlandığında veya oyun bittiğinde oyundaki tüm arka plan ve devam eden sesleri anında keser:
   * Uçuş sesleri, arkaplan müziği, spiker seslendirmesi tamamen susturulur.
   */
  public silenceAllGameSounds() {
    this.stopFlightSound();
    this.stopBoardSweepSound();
    this.stopVideo3SweepSound();
    this.stopBgm();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  constructor() {
    // Clear any stale robotic voice locks and load saved volume/mute preferences
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("cube_puzzle_speaker_voice_locked");
        const savedVol = localStorage.getItem("cube_puzzle_sfx_volume");
        if (savedVol !== null) {
          const parsed = parseFloat(savedVol);
          if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) {
            this.volume = parsed;
          }
        }
        const savedMute = localStorage.getItem("cube_puzzle_muted");
        if (savedMute !== null) {
          this.isMuted = savedMute === "true";
        }
        const savedPreset = localStorage.getItem("cube_puzzle_explosion_sound_preset") as ExplosionSoundPreset | null;
        if (savedPreset && savedPreset !== "marimba" && EXPLOSION_SOUND_PRESETS.some((p) => p.id === savedPreset)) {
          this.explosionSoundPreset = savedPreset;
        } else {
          this.explosionSoundPreset = "block_blast";
        }
      } catch {
        // ignore
      }

      // Load audio buffers only after first user interaction to avoid initial request bursts
      window.addEventListener("pointerdown", () => this.preloadVideoBlastSounds(), { once: true });
      window.addEventListener("touchstart", () => this.preloadVideoBlastSounds(), { once: true });

      if ("speechSynthesis" in window) {
        const loadVoices = () => {
          this.speechVoices = window.speechSynthesis.getVoices();
          this.selectedVoice = this.pickBestVoice(this.speechVoices);
        };

        loadVoices();
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
          window.speechSynthesis.onvoiceschanged = loadVoices;
        }
      }
    }
  }

  /**
   * Spiker Ses Seçimi:
   * Kullanıcının beğendiği Erkek İngiliz (British Male / en-GB) spiker sesini kesin olarak seçer:
   * Chrome "Google UK English Male", Apple "Daniel" / "Oliver" / "George", Edge "Ryan (Natural) en-GB" vb.
   */
  private pickBestVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
    if (!voices || voices.length === 0) return null;

    const femaleKeywords = [
      "female", "woman", "girl", "zira", "susan", "hazel", "victoria", 
      "libby", "sonia", "mia", "stephanie", "catherine", "serena", 
      "alice", "fiona", "karen", "samantha"
    ];

    const isFemale = (v: SpeechSynthesisVoice) => {
      const n = (v.name || "").toLowerCase();
      return femaleKeywords.some(kw => n.includes(kw));
    };

    const isBritish = (v: SpeechSynthesisVoice) => {
      const l = (v.lang || "").toLowerCase();
      const n = (v.name || "").toLowerCase();
      return (
        l.includes("en-gb") || 
        l.includes("en_gb") || 
        n.includes("uk english") || 
        n.includes("united kingdom") || 
        n.includes("great britain") ||
        n.includes("british")
      );
    };

    const britishVoices = voices.filter(isBritish);

    // 1. Chrome: "Google UK English Male" (Doğrudan berrak İngiliz erkek spiker)
    const googleUkMale = britishVoices.find(v => {
      const n = v.name.toLowerCase();
      return n.includes("google") && n.includes("male");
    });
    if (googleUkMale) return googleUkMale;

    // 2. Apple / Safari / macOS / iOS ikonik İngiliz erkek spikeri: Daniel
    const danielVoice = britishVoices.find(v => v.name.toLowerCase().includes("daniel"));
    if (danielVoice) return danielVoice;

    // 3. Diğer popüler İngiliz erkek isimleri (Oliver, George, Ryan, Arthur, Malcolm, Jamie, Alfie)
    const maleNames = ["oliver", "george", "ryan", "arthur", "malcolm", "jamie", "alfie", "guy"];
    for (const name of maleNames) {
      const match = britishVoices.find(v => v.name.toLowerCase().includes(name));
      if (match) return match;
    }

    // 4. İsmi içinde açıkça "male" geçen herhangi bir İngiliz (en-GB) ses
    const anyBritishMale = britishVoices.find(v => {
      const n = v.name.toLowerCase();
      return n.includes("male") && !isFemale(v);
    });
    if (anyBritishMale) return anyBritishMale;

    // 5. Kadın olmayan (female filtrelenmiş) herhangi bir İngiliz (en-GB) ses
    const nonFemaleBritish = britishVoices.find(v => !isFemale(v));
    if (nonFemaleBritish) return nonFemaleBritish;

    // 6. Eğer cihazda en-GB ses yoksa, diğer İngilizce erkek sesleri (Daniel, Guy, David, Ryan, George, Oliver)
    const anyEnglishVoices = voices.filter(v => (v.lang || "").toLowerCase().startsWith("en"));
    for (const name of ["daniel", "guy", "david", "ryan", "george", "oliver", "male"]) {
      const match = anyEnglishVoices.find(v => v.name.toLowerCase().includes(name) && !isFemale(v));
      if (match) return match;
    }

    // 7. Kadın olmayan herhangi bir İngilizce ses
    const nonFemaleEn = anyEnglishVoices.find(v => !isFemale(v));
    if (nonFemaleEn) return nonFemaleEn;

    // 8. Son çare olarak ilk İngiliz sesi veya ilk ses
    if (britishVoices.length > 0) return britishVoices[0];
    return anyEnglishVoices[0] || voices[0] || null;
  }

  private initContext() {
    if (!this.ctx) {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        this.ctx = new AudioContextClass();

        // Gentle Safety Limiter to prevent crackling while keeping explosions 100% dynamic and uninterrupted
        this.compressorNode = this.ctx.createDynamicsCompressor();
        this.compressorNode.threshold.setValueAtTime(-2, this.ctx.currentTime);
        this.compressorNode.knee.setValueAtTime(12, this.ctx.currentTime);
        this.compressorNode.ratio.setValueAtTime(3.5, this.ctx.currentTime);
        this.compressorNode.attack.setValueAtTime(0.005, this.ctx.currentTime);
        this.compressorNode.release.setValueAtTime(0.08, this.ctx.currentTime);
        this.compressorNode.connect(this.ctx.destination);

        this.masterGainNode = this.ctx.createGain();
        const targetVol = this.isMuted ? 0 : this.volume;
        this.masterGainNode.gain.setValueAtTime(targetVol, this.ctx.currentTime);
        this.masterGainNode.connect(this.compressorNode);
      } catch (e) {
        console.warn("Web Audio not supported", e);
        return;
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    this.preloadVideoBlastSounds();
    if (this.ctx && !this.masterGainNode) {
      this.masterGainNode = this.ctx.createGain();
      const targetVol = this.isMuted ? 0 : this.volume;
      this.masterGainNode.gain.setValueAtTime(targetVol, this.ctx.currentTime);
      if (this.compressorNode) {
        this.masterGainNode.connect(this.compressorNode);
      } else {
        this.masterGainNode.connect(this.ctx.destination);
      }
    }
  }

  private getMasterDestination(): AudioNode {
    this.initContext();
    if (this.masterGainNode) {
      return this.masterGainNode;
    }
    return this.ctx ? this.ctx.destination : (null as any);
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    bgm.setMute(muted);
    if (!muted) {
      this.initContext();
    } else {
      this.stopBoardSweepSound();
    }
    if (this.ctx && this.masterGainNode) {
      this.masterGainNode.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
    if (muted && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    try {
      localStorage.setItem("cube_puzzle_muted", muted ? "true" : "false");
    } catch {
      // ignore
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public toggleMute(): boolean {
    const nextMuted = !this.isMuted;
    this.setMute(nextMuted);
    return nextMuted;
  }

  public setVolume(vol: number): number {
    const clamped = Math.max(0, Math.min(1, Math.round(vol * 100) / 100));
    this.volume = clamped;
    bgm.setVolume(clamped * 0.45);
    if (clamped === 0) {
      this.isMuted = true;
    } else if (this.isMuted && clamped > 0) {
      this.isMuted = false;
    }
    if (!this.ctx) {
      this.initContext();
    }
    if (this.ctx && this.masterGainNode) {
      this.masterGainNode.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
    try {
      localStorage.setItem("cube_puzzle_sfx_volume", this.volume.toString());
      localStorage.setItem("cube_puzzle_muted", this.isMuted ? "true" : "false");
    } catch {
      // ignore
    }
    return this.volume;
  }

  public setBgmTrack(track: BgmTrack) {
    bgm.setTrack(track);
  }

  public pauseBgmForSfx(durationSec: number) {
    bgm.pauseForSfx(durationSec);
  }

  public startBgm() {
    bgm.start();
  }

  public stopBgm() {
    bgm.stop();
  }

  public setAdaptiveTempo(factor: number) {
    bgm.setAdaptiveTempo(factor);
  }

  public setIntensity(val: number) {
    bgm.setIntensity(val);
  }

  public getVolume(): number {
    return this.volume;
  }

  public changeVolume(delta: number): number {
    const current = this.isMuted ? 0 : this.volume;
    const next = Math.round((current + delta) * 10) / 10;
    return this.setVolume(next);
  }

  public setVoiceEnabled(enabled: boolean) {
    this.isVoiceEnabled = enabled;
    if (!enabled && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  public getVoiceEnabled(): boolean {
    return this.isVoiceEnabled;
  }

  public setVibrationEnabled(enabled: boolean) {
    this.isVibrationEnabled = enabled;
  }

  /**
   * Speak vocal praise dynamically with an energetic, clear arcade announcer voice!
   */
  public speakWord(text: string, pitch = 1.05, rate = 1.0) {
    if (this.isMuted || !this.isVoiceEnabled || this.volume === 0) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel(); // cancel previous speech to ensure crisp instant feedback without resetting idle audio pipeline
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = rate; // natural, punchy, energetic tempo
      utterance.pitch = pitch; // natural, clear arcade announcer pitch
      utterance.volume = this.isMuted ? 0 : Math.max(0, Math.min(1, this.volume));

      const latestVoices = window.speechSynthesis.getVoices();
      if (latestVoices && latestVoices.length > 0) {
        this.speechVoices = latestVoices;
        this.selectedVoice = this.pickBestVoice(latestVoices);
      }

      if (this.selectedVoice) {
        utterance.voice = this.selectedVoice;
        utterance.lang = this.selectedVoice.lang || "en-GB";
      } else {
        utterance.lang = "en-GB";
      }

      utterance.onerror = (e) => {
        console.warn("Speech synthesis notice:", e);
      };

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Speech synthesis error", e);
    }
  }

  /**
   * Spoken voice and multi-layer synthesizer for praise events:
   * Cool < Unbelievable (Great) < Perfect < Combo < Legendary
   * Delivered with an iconic, energetic British commentator delivery!
   */
  public playPraise(_type: PraiseType) {
    // Eski Legendary titreşim/bas sesi kaldırıldı.
  }

  private playCoolSound() {
    if (!this.ctx) return;
    try {
      const time = this.ctx.currentTime;

      // Uplifting 4-note major chord chime with warm sparkle
      const freqs = [392.00, 523.25, 659.25, 783.99]; // G4, C5, E5, G5
      freqs.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, time + idx * 0.04);
        
        gain.gain.setValueAtTime(0, time + idx * 0.04);
        gain.gain.linearRampToValueAtTime(0.22, time + idx * 0.04 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, time + idx * 0.04 + 0.40);

        osc.connect(gain);
        gain.connect(this.getMasterDestination());
        osc.start(time + idx * 0.04);
        osc.stop(time + idx * 0.04 + 0.45);
      });
    } catch (e) {
      console.warn("Audio failed", e);
    }
  }

  private playGreatSound() {
    if (!this.ctx) return;
    try {
      const time = this.ctx.currentTime;

      // Football stadium goal horn & sparkling pentatonic fanfare
      const freqs = [329.63, 440.00, 554.37, 659.25, 880.00]; // E4, A4, C#5, E5, A5
      freqs.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq * 0.95, time + idx * 0.035);
        osc.frequency.exponentialRampToValueAtTime(freq, time + idx * 0.035 + 0.02);

        gain.gain.setValueAtTime(0, time + idx * 0.035);
        gain.gain.linearRampToValueAtTime(0.25, time + idx * 0.035 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, time + idx * 0.035 + 0.50);

        osc.connect(gain);
        gain.connect(this.getMasterDestination());
        osc.start(time + idx * 0.035);
        osc.stop(time + idx * 0.035 + 0.55);
      });
    } catch (e) {
      console.warn("Audio failed", e);
    }
  }

  private playPerfectSound() {
    if (!this.ctx) return;
    try {
      const time = this.ctx.currentTime;

      // Triumphant orchestral major brass triad fanfare + sparkling chime
      const freqs = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C5, E5, G5, C6, E6
      freqs.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = "sine";
        osc2.type = "triangle";
        osc1.frequency.setValueAtTime(freq, time + idx * 0.03);
        osc2.frequency.setValueAtTime(freq * 1.004, time + idx * 0.03);

        gain.gain.setValueAtTime(0, time + idx * 0.03);
        gain.gain.linearRampToValueAtTime(0.24, time + idx * 0.03 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, time + idx * 0.03 + 0.60);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.getMasterDestination());

        osc1.start(time + idx * 0.03);
        osc2.start(time + idx * 0.03);
        osc1.stop(time + idx * 0.03 + 0.65);
        osc2.stop(time + idx * 0.03 + 0.65);
      });
    } catch (e) {
      console.warn("Audio failed", e);
    }
  }

  public playComboSound() {
    if (!this.ctx) return;
    try {
      const time = this.ctx.currentTime;

      // Pure crystal ascending chime fanfare (no harsh buzzing or sawtooth distortion)
      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C5, E5, G5, C6, E6
      notes.forEach((f, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const harm = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        harm.type = "triangle";
        osc.frequency.setValueAtTime(f, time + i * 0.04);
        harm.frequency.setValueAtTime(f * 2, time + i * 0.04);

        gain.gain.setValueAtTime(0, time + i * 0.04);
        gain.gain.linearRampToValueAtTime(0.20, time + i * 0.04 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, time + i * 0.04 + 0.45);

        osc.connect(gain);
        harm.connect(gain);
        gain.connect(this.getMasterDestination());

        osc.start(time + i * 0.04);
        harm.start(time + i * 0.04);
        osc.stop(time + i * 0.04 + 0.50);
        harm.stop(time + i * 0.04 + 0.50);
      });

      // Harmonized warm power chord shimmer
      [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
        if (!this.ctx) return;
        const cOsc = this.ctx.createOscillator();
        const cGain = this.ctx.createGain();
        cOsc.type = "sine";
        cOsc.frequency.setValueAtTime(f, time + 0.08 + i * 0.02);
        cGain.gain.setValueAtTime(0, time + 0.08 + i * 0.02);
        cGain.gain.linearRampToValueAtTime(0.14, time + 0.08 + i * 0.02 + 0.01);
        cGain.gain.exponentialRampToValueAtTime(0.001, time + 0.08 + i * 0.02 + 0.45);
        cOsc.connect(cGain);
        cGain.connect(this.getMasterDestination());
        cOsc.start(time + 0.08 + i * 0.02);
        cOsc.stop(time + 0.08 + i * 0.02 + 0.50);
      });
    } catch (e) {
      console.warn("Audio failed", e);
    }
  }

  // Eski Legendary titreşim/bas sesi (playLegendarySound) kullanıcı isteğiyle kaldırıldı.

  public playClick() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const time = this.ctx.currentTime;

      // Higher pitched (inceltilmiş), perfectly crisp, clean & punchy UI click sound
      // 1. High-frequency resonant click tone (980Hz -> 480Hz)
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(980, time);
      osc.frequency.exponentialRampToValueAtTime(480, time + 0.045);

      gain.gain.setValueAtTime(0.58, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

      osc.connect(gain);
      gain.connect(this.getMasterDestination());

      osc.start(time);
      osc.stop(time + 0.055);

      // 2. Crisp crystal click snap transient (2400Hz -> 1100Hz)
      const snapOsc = this.ctx.createOscillator();
      const snapGain = this.ctx.createGain();
      snapOsc.type = "triangle";
      snapOsc.frequency.setValueAtTime(2400, time);
      snapOsc.frequency.exponentialRampToValueAtTime(1100, time + 0.012);

      snapGain.gain.setValueAtTime(0.42, time);
      snapGain.gain.exponentialRampToValueAtTime(0.001, time + 0.016);

      snapOsc.connect(snapGain);
      snapGain.connect(this.getMasterDestination());

      snapOsc.start(time);
      snapOsc.stop(time + 0.018);
    } catch (e) {
      console.warn("Audio failed", e);
    }
  }

  public playCancel() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const time = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(280, time);
      osc.frequency.exponentialRampToValueAtTime(140, time + 0.09);

      gain.gain.setValueAtTime(0.22, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

      osc.connect(gain);
      gain.connect(this.getMasterDestination());

      osc.start(time);
      osc.stop(time + 0.1);
    } catch (e) {
      console.warn("Audio failed", e);
    }
  }

  public playGrab() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const time = this.ctx.currentTime;
      const duration = 0.13; // ~130ms deep aerodynamic whip swish

      // Aerodynamic whip swish through empty air - Thick & Deep with matching clear volume
      // 1. High-speed airy whip noise sweep with warm resonant bandpass
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
      }

      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = buffer;

      const whipFilter = this.ctx.createBiquadFilter();
      whipFilter.type = "bandpass";
      whipFilter.frequency.setValueAtTime(420, time);
      whipFilter.frequency.exponentialRampToValueAtTime(1850, time + duration * 0.42);
      whipFilter.frequency.exponentialRampToValueAtTime(480, time + duration);
      whipFilter.Q.setValueAtTime(2.6, time); // thick whipping resonance

      const whipGain = this.ctx.createGain();
      whipGain.gain.setValueAtTime(0.001, time);
      whipGain.gain.linearRampToValueAtTime(0.38, time + duration * 0.38);
      whipGain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      noiseSource.connect(whipFilter);
      whipFilter.connect(whipGain);
      whipGain.connect(this.getMasterDestination());

      noiseSource.start(time);
      noiseSource.stop(time + duration);

      // 2. Thick low-mid aerodynamic whistling body (deep cutting air displacement)
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(180, time);
      osc.frequency.exponentialRampToValueAtTime(620, time + duration * 0.35);
      osc.frequency.exponentialRampToValueAtTime(140, time + duration * 0.9);

      oscGain.gain.setValueAtTime(0.001, time);
      oscGain.gain.linearRampToValueAtTime(0.28, time + duration * 0.35);
      oscGain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      osc.connect(oscGain);
      oscGain.connect(this.getMasterDestination());

      osc.start(time);
      osc.stop(time + duration);

      // 3. Sub air-pocket weight (punchy air displacement thump)
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subOsc.type = "sine";
      subOsc.frequency.setValueAtTime(120, time);
      subOsc.frequency.exponentialRampToValueAtTime(50, time + duration * 0.7);

      subGain.gain.setValueAtTime(0.22, time);
      subGain.gain.exponentialRampToValueAtTime(0.001, time + duration * 0.7);

      subOsc.connect(subGain);
      subGain.connect(this.getMasterDestination());

      subOsc.start(time);
      subOsc.stop(time + duration * 0.75);
    } catch (e) {
      console.warn("Audio failed", e);
    }
  }

  /**
   * Block Blast Tarzı Manyetik Hücre Tık Sesi (Hover Snap)
   * Blok sürüklenirken geçerli bir hücre koordinatına oturduğunda ultra-hafif dokunsal tık üretir.
   */
  public playHoverSnap() {
    if (this.isMuted) return;
    try {
      if (this.isVibrationEnabled && typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(6);
      }
      this.initContext();
      if (!this.ctx) return;
      const time = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(2400, time);
      osc.frequency.exponentialRampToValueAtTime(1200, time + 0.007);
      gain.gain.setValueAtTime(0.06, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.008);
      osc.connect(gain);
      gain.connect(this.getMasterDestination());
      osc.start(time);
      osc.stop(time + 0.009);
    } catch {
      // ignore
    }
  }

  public playPlace() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      // Mobil cihazlar için Block Blast seviyesinde tokluk hissi (Haptic Feedback)
      if (this.isVibrationEnabled && typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(14);
      }

      const time = this.ctx.currentTime;

      // Ultra-Crisp High-Pitched Mechanical Keyboard Switch Click ("Çok İnce Klavye Tuşu Sesi")
      // 1. High-frequency tactile switch transient snap (3400Hz -> 1800Hz - pure clean sine, no white noise static)
      const snapOsc = this.ctx.createOscillator();
      const snapGain = this.ctx.createGain();
      snapOsc.type = "sine";
      snapOsc.frequency.setValueAtTime(3400, time);
      snapOsc.frequency.exponentialRampToValueAtTime(1800, time + 0.008);

      snapGain.gain.setValueAtTime(0.24, time);
      snapGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.009);

      snapOsc.connect(snapGain);
      snapGain.connect(this.getMasterDestination());

      snapOsc.start(time);
      snapOsc.stop(time + 0.012);

      // 2. High-pitched crisp keycap resonance tone (1600Hz -> 820Hz)
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(1600, time);
      osc.frequency.exponentialRampToValueAtTime(820, time + 0.035);

      oscGain.gain.setValueAtTime(0.42, time);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);

      osc.connect(oscGain);
      oscGain.connect(this.getMasterDestination());

      osc.start(time);
      osc.stop(time + 0.042);

      // 3. Secondary upper-harmonic click clack (2400Hz -> 1200Hz)
      const clackOsc = this.ctx.createOscillator();
      const clackGain = this.ctx.createGain();

      clackOsc.type = "sine";
      clackOsc.frequency.setValueAtTime(2400, time);
      clackOsc.frequency.exponentialRampToValueAtTime(1200, time + 0.02);

      clackGain.gain.setValueAtTime(0.22, time);
      clackGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.025);

      clackOsc.connect(clackGain);
      clackGain.connect(this.getMasterDestination());

      clackOsc.start(time);
      clackOsc.stop(time + 0.028);
    } catch (e) {
      console.warn("Audio failed", e);
    }
  }

  private lastFlightSoundTime: number = 0;

  public playRocketFlight() {
    // Kullanıcı kuralı: Blok patlama ve roket 'fiiuu' sesi tamamen kaldırıldı.
    this.stopFlightSound();
  }

  public playMeteorFlight() {
    this.stopFlightSound();
  }

  public getExplosionPreset(): ExplosionSoundPreset {
    return this.explosionSoundPreset;
  }

  public setExplosionPreset(preset: ExplosionSoundPreset) {
    this.explosionSoundPreset = preset;
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("cube_puzzle_explosion_sound_preset", preset);
      } catch {
        // ignore
      }
    }
  }

  public playExplosionPreview(_preset?: ExplosionSoundPreset) {
    this.initContext();
    this.playClear(1, 1);
  }

  /**
   * 10 Farklı Güzel Patlama Sesi Motoru:
   * 1. Marimba (Ahşap Tokmak)
   * 2. Balonlu Ambalaj (Bubble Pop)
   * 3. Kristal Kar Tınısı (Crystal Glass)
   * 4. Islak Bambu Vuruşu (Hollow Bamboo)
   * 5. Berrak Su Damlası (Water Drop)
   * 6. Retro 8-Bit Arcade (Chiptune)
   * 7. Akustik Piyano (Piano Staccato)
   * 8. Neon Kozmik Synth (Sci-Fi Laser)
   * 9. Mekanik Tuş Sesi (Switch Key)
   * 10. Işıltılı Çan & Zil (Glockenspiel)
   * Her biri kombo arttıkça ("sarı ışık" varken) melodik olarak incelir (pitch escalation).
   */
  /**
   * Saf ve Kristal Netliğinde Block Blast Patlama Sesi:
   * Video arkaplan müziği ve seslendirmelerden (Good/Perfect) tamamen arındırılmış,
   * yalnızca orijinal ahşap darbe (woody pop) ve kombo arttıkça yükselen melodik çan/ksilofon tınısı.
   * Kesintisiz polifonik oynatma ile birbirini kesmeden son saniyesine kadar çalar.
   */
  public playClear(
    comboCount: number = 1,
    linesCount: number = 1,
    _presetOverride?: ExplosionSoundPreset,
    is3x8OrMore: boolean = false
  ) {
    // Dokunsal Geri Bildirim (Haptic Feedback - sessiz modda da çalışır)
    if (this.isVibrationEnabled && typeof navigator !== "undefined" && navigator.vibrate) {
      try {
        if (is3x8OrMore) {
          navigator.vibrate([55, 30, 95, 35, 130]);
        } else if (linesCount <= 1 && comboCount <= 1) {
          navigator.vibrate(18);
        } else if (linesCount === 2 || comboCount < 4) {
          navigator.vibrate([16, 25, 20]);
        } else {
          navigator.vibrate([20, 28, 24, 38]);
        }
      } catch {}
    }
    if (this.isMuted) return;
    try {
      this.initContext();

      // KULLANICI KURALLARI:
      // 1. "bazen 1. ile 2. patlama sesi aynı oluyor olmasın":
      //    comboCount 1 iken daima 1. patlama sesi (pattern_1).
      //    comboCount 2 iken daima 2. patlama sesi (pattern_2 - 1. incelme).
      //    1. ve 2. patlama sesleri asla aynı olamaz!
      // 2. "3x8 ve üzeri patlama yapınca hangi ses sırasında ise o sesin yerine 6. patlama sesi gelecek , o sesin yerine":
      //    3 veya daha fazla satır/sütun temizlendiğinde (3x8 ve üzeri), o anki sıra yerine DOĞRUDAN 6. patlama sesi (pattern_6_vid2, "Great/Harika" sesi olan) çalar.
      // 3. Sıralı patlama akışı:
      //    1. patlama: pattern_1
      //    2. patlama: pattern_2 (1. incelme)
      //    3. patlama: pattern_3 (2. incelme)
      //    4. patlama: pattern_4_vid1 (Video 1 - 1.59s kesintisiz, erken kesilmez!)
      //    5. patlama: pattern_5_vid2 ("Great!" seslendirmesi var)
      //    6. patlama: pattern_6_novoice (Zengin patlama + çan tınısı, "Great!" seslendirmesi ve sonda "...at" KESİNLİKLE YOK)
      //    7. patlama: pattern_7_vid2 ("Great!" seslendirmesi var)
      //    8. patlama: pattern_8_vid2 (Zengin patlama + çan tınısı, "Great!" seslendirmesi ve sonda "...at" KESİNLİKLE YOK)
      //    8'den sonra 1. patlamadan devam eder.
      let bufferToPlay: AudioBuffer | null = null;
      let directAudioSrc: string;
      let playbackRate = 1.0;

      let patternStep = ((Math.max(1, comboCount) - 1) % 8) + 1;
      if (is3x8OrMore || linesCount >= 3) {
        // Kullanıcı Kuralı: 3x8 ve üzeri patlama yapınca o sesin yerine 6. patlama sesi gelecek
        patternStep = 6;
      }

      // Kullanıcı Kuralı: 5 ve 7. patlama dosyalarında "Great!" anonsu yer alır; 6 ve 8'de anons tamamen kesilir ama arka plandaki müzik durmaz.

      const patternName = this.patternNames[patternStep] || "pattern_1";
      bufferToPlay = this.patternBuffers[patternStep] || this.v2ComboBuffers[patternStep] || this.v2BlastBuffers["a"];
      directAudioSrc = `/sounds/video2_blasts/${patternName}`;

      // 1. Web Audio API Buffer ile seslerin kesintisiz, sonuna kadar çalan polifonik oynatımı
      if (this.ctx) {
        if (!bufferToPlay) {
          bufferToPlay = this.v2BlastBuffers["a"] || this.videoBlastBuffers[1];
        }

        if (bufferToPlay) {
          const source = this.ctx.createBufferSource();
          source.buffer = bufferToPlay;
          source.playbackRate.setValueAtTime(playbackRate, this.ctx.currentTime);

          const gainNode = this.ctx.createGain();
          // KULLANICI KURALI: 5, 6, 7, 8 patlamaların sesi ilk patlamanın sesi kadar güçlü olsun
          const isBoostedStep = patternStep >= 5 && patternStep <= 8;
          const stepGain = isBoostedStep ? 1.45 : 1.0;
          const volBoost = (linesCount > 1 ? 1.10 : 1.0) * stepGain;
          const now = this.ctx.currentTime;
          const totalDuration = bufferToPlay.duration / playbackRate;

          // Kullanıcı Kuralı: Ses asla yarıda kesilmez, baştan sona tüm akustik rezonansıyla eksiksiz çalar
          const targetVol = Math.max(0.01, Math.min(1.4, this.volume * volBoost));
          gainNode.gain.setValueAtTime(targetVol, now);

          // Ses dosyasının en son milisaniyelerinde (son 30ms) dijital çıtlamayı önleyen minik yumuşatma
          const fadeStart = Math.max(now, now + totalDuration - 0.035);
          gainNode.gain.setValueAtTime(targetVol, fadeStart);
          gainNode.gain.linearRampToValueAtTime(0.0, now + totalDuration);

          source.connect(gainNode);
          gainNode.connect(this.getMasterDestination());
          source.start(now);
          source.stop(now + totalDuration + 0.15);
          return;
        }

        // Buffer henüz decode edilmediyse doğrudan Audio nesnesiyle Video 2 sesini kesintisiz çal
        const patternVer = this.getPatternVersion(patternStep);
        try {
          const directAudio = new Audio(`${directAudioSrc}.wav?${patternVer}`);
          const targetDirectVol = Math.max(0.01, Math.min(1, this.volume * (patternStep >= 5 && patternStep <= 8 ? 1.35 : 1.0)));
          directAudio.volume = targetDirectVol;
          directAudio.playbackRate = playbackRate;
          directAudio.play().catch(() => {
            const fallbackMp3 = new Audio(`${directAudioSrc}.mp3?${patternVer}`);
            fallbackMp3.volume = targetDirectVol;
            fallbackMp3.play().catch(() => {});
          });
        } catch {
          this.synthesizePureBlast(comboCount, linesCount);
        }
        return;
      }

      // 2. Web Audio desteklenmiyorsa doğrudan Video 2 sesi
      const fallbackVer = this.getPatternVersion(patternStep);
      try {
        const fallbackAudio = new Audio(`${directAudioSrc}.wav?${fallbackVer}`);
        const targetFallbackVol = Math.max(0.01, Math.min(1, this.volume * (patternStep >= 5 && patternStep <= 8 ? 1.35 : 1.0)));
        fallbackAudio.volume = targetFallbackVol;
        fallbackAudio.playbackRate = playbackRate;
        fallbackAudio.play().catch(() => {
          const fallbackMp3 = new Audio(`${directAudioSrc}.mp3?${fallbackVer}`);
          fallbackMp3.volume = targetFallbackVol;
          fallbackMp3.play().catch(() => {});
        });
      } catch (e) {
        console.warn("Explosion audio playback error:", e);
      }
    } catch (e) {
      console.warn("Explosion audio playback error:", e);
    }
  }

  private synthesizePureBlast(comboCount: number, _linesCount: number) {
    if (!this.ctx) return;
    try {
      const time = this.ctx.currentTime;
      const basePitch = 160 + Math.min(240, comboCount * 28);

      // Kesinlikle piyano veya akor yok - Yalnızca doğal ahşap tok balon patlama darbesi (Woody Pop)
      const popOsc = this.ctx.createOscillator();
      const popGain = this.ctx.createGain();
      popOsc.type = "sine";
      popOsc.frequency.setValueAtTime(basePitch * 2.5, time);
      popOsc.frequency.exponentialRampToValueAtTime(basePitch * 0.6, time + 0.08);
      popGain.gain.setValueAtTime(0, time);
      popGain.gain.linearRampToValueAtTime(0.5, time + 0.003);
      // Aşınarak pürüzsüz yok olma (kesilmeden doğal sönümlenme)
      popGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.65);
      popOsc.connect(popGain);
      popGain.connect(this.getMasterDestination());
      popOsc.start(time);
      popOsc.stop(time + 0.70);

      // Ahşap çıtır klik vuruşu
      const clickOsc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      clickOsc.type = "triangle";
      clickOsc.frequency.setValueAtTime(1200, time);
      clickOsc.frequency.exponentialRampToValueAtTime(240, time + 0.025);
      clickGain.gain.setValueAtTime(0.22, time);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);
      clickOsc.connect(clickGain);
      clickGain.connect(this.getMasterDestination());
      clickOsc.start(time);
      clickOsc.stop(time + 0.05);
    } catch (e) {
      console.warn("Pure blast synth error", e);
    }
  }

  public playComboMusicalScale(_comboCount: number) {
    // playClear tek ve kesintisiz çalışması için çift tetikleme engellendi
  }

  public playCombo() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const time = this.ctx.currentTime;
      // Sweet melodic ascending crystal chime sweep (no harsh sawtooth buzz)
      const osc = this.ctx.createOscillator();
      const harm = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      harm.type = "triangle";
      osc.frequency.setValueAtTime(440, time);
      osc.frequency.exponentialRampToValueAtTime(880, time + 0.25);
      harm.frequency.setValueAtTime(880, time);
      harm.frequency.exponentialRampToValueAtTime(1760, time + 0.25);

      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.16, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.32);

      osc.connect(gain);
      harm.connect(gain);
      gain.connect(this.getMasterDestination());

      osc.start(time);
      harm.start(time);
      osc.stop(time + 0.35);
      harm.stop(time + 0.35);
    } catch (e) {
      console.warn("Audio failed", e);
    }
  }

  public stopBoardSweepSound() {
    if (this.activeBoardSweepSource) {
      try {
        this.activeBoardSweepSource.stop(0);
        this.activeBoardSweepSource.disconnect();
      } catch {
        // ignore
      }
      this.activeBoardSweepSource = null;
    }
    if (this.activeBoardSweepElement) {
      try {
        this.activeBoardSweepElement.pause();
        this.activeBoardSweepElement.currentTime = 0;
      } catch {
        // ignore
      }
      this.activeBoardSweepElement = null;
    }
  }

  public playBoardSweepSound() {
    if (this.isMuted || this.volume === 0) return;
    try {
      this.stopBoardSweepSound();
      this.initContext();
      this.preloadBoardSweepSound();

      if (this.ctx && this.boardSweepBuffer) {
        const now = this.ctx.currentTime;
        const source = this.ctx.createBufferSource();
        source.buffer = this.boardSweepBuffer;

        const gainNode = this.ctx.createGain();
        gainNode.gain.setValueAtTime(1.0, now);

        source.connect(gainNode);
        gainNode.connect(this.getMasterDestination());
        source.onended = () => {
          if (this.activeBoardSweepSource === source) {
            this.activeBoardSweepSource = null;
          }
        };
        this.activeBoardSweepSource = source;
        source.start(now);
        return;
      }

      const el = this.boardSweepAudioEl || new Audio("/sounds/vid1_sweep_audio.mp3?v=40");
      this.boardSweepAudioEl = el;
      el.currentTime = 0;
      el.volume = Math.max(0.01, Math.min(1, this.volume));
      this.activeBoardSweepElement = el;
      el.onended = () => {
        if (this.activeBoardSweepElement === el) {
          this.activeBoardSweepElement = null;
        }
      };
      el.play().catch(() => {
        // ignore playback errors
      });
    } catch {
      // ignore
    }
  }

  public stopVideo3SweepSound() {
    if (this.activeVid3SweepSource) {
      try {
        this.activeVid3SweepSource.stop(0);
        this.activeVid3SweepSource.disconnect();
      } catch {
        // ignore
      }
      this.activeVid3SweepSource = null;
    }
    for (const extra of this.activeVid3SweepExtras) {
      try {
        extra.stop(0);
        extra.disconnect();
      } catch {
        // ignore
      }
    }
    this.activeVid3SweepExtras = [];
    for (const g of this.activeVid3SweepExtraGains) {
      try {
        g.disconnect();
      } catch {
        // ignore
      }
    }
    this.activeVid3SweepExtraGains = [];
    if (this.activeVid3SweepElement) {
      try {
        this.activeVid3SweepElement.pause();
        this.activeVid3SweepElement.currentTime = 0;
      } catch {
        // ignore
      }
      this.activeVid3SweepElement = null;
    }
  }

  private playVideo3CelebrationLayer() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const dest = this.getMasterDestination();

    // 1. Tok ve güçlü alt bas vuruşu (deep chesty impact drop)
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(132, now);
    subOsc.frequency.exponentialRampToValueAtTime(44, now + 0.34);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.42, now + 0.016);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    subOsc.connect(subGain);
    subGain.connect(dest);
    subOsc.start(now);
    subOsc.stop(now + 0.46);
    this.activeVid3SweepExtras.push(subOsc);
    this.activeVid3SweepExtraGains.push(subGain);

    const punchOsc = this.ctx.createOscillator();
    const punchFilter = this.ctx.createBiquadFilter();
    const punchGain = this.ctx.createGain();
    punchOsc.type = "triangle";
    punchOsc.frequency.setValueAtTime(195, now);
    punchOsc.frequency.exponentialRampToValueAtTime(66, now + 0.24);
    punchFilter.type = "lowpass";
    punchFilter.frequency.setValueAtTime(560, now);
    punchGain.gain.setValueAtTime(0.001, now);
    punchGain.gain.linearRampToValueAtTime(0.24, now + 0.014);
    punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    punchOsc.connect(punchFilter);
    punchFilter.connect(punchGain);
    punchGain.connect(dest);
    punchOsc.start(now);
    punchOsc.stop(now + 0.3);
    this.activeVid3SweepExtras.push(punchOsc);
    this.activeVid3SweepExtraGains.push(punchGain);

    // 2. Coşkulu sıcak majör akor kabarması (C4 - E4 - G4 - C5)
    const padFilter = this.ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.setValueAtTime(1900, now);
    padFilter.connect(dest);
    this.activeVid3SweepExtraGains.push(padFilter as unknown as GainNode);

    const chordFreqs = [261.63, 329.63, 392.0, 523.25];
    chordFreqs.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0005, now + 0.02);
      g.gain.linearRampToValueAtTime(0.075, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
      osc.connect(g);
      g.connect(padFilter);
      osc.start(now + 0.02);
      osc.stop(now + 0.95);
      this.activeVid3SweepExtras.push(osc);
      this.activeVid3SweepExtraGains.push(g);
    });

    // 3. Yükselen parlak zil / ışıltı arpeji
    const sparkleFreqs = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98];
    sparkleFreqs.forEach((freq, idx) => {
      if (!this.ctx) return;
      const t = now + 0.04 + idx * 0.044;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0005, t);
      g.gain.linearRampToValueAtTime(0.095, t + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.34);
      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.36);
      this.activeVid3SweepExtras.push(osc);
      this.activeVid3SweepExtraGains.push(g);
    });
  }

  public playVideo3SweepSound() {
    if (this.isMuted || this.volume === 0) return;
    try {
      this.stopVideo3SweepSound();
      this.initContext();
      this.preloadVideo3SweepSound();

      if (this.ctx) {
        this.playVideo3CelebrationLayer();
      }

      if (this.ctx && this.vid3SweepBuffer) {
        const now = this.ctx.currentTime;
        const source = this.ctx.createBufferSource();
        source.buffer = this.vid3SweepBuffer;

        const gainNode = this.ctx.createGain();
        gainNode.gain.setValueAtTime(0.95, now);

        source.connect(gainNode);
        gainNode.connect(this.getMasterDestination());
        source.onended = () => {
          if (this.activeVid3SweepSource === source) {
            this.activeVid3SweepSource = null;
          }
        };
        this.activeVid3SweepSource = source;
        source.start(now);
        return;
      }

      const el = this.vid3SweepAudioEl || new Audio("/sounds/vid3_sweep_audio.mp3?v=2");
      this.vid3SweepAudioEl = el;
      el.currentTime = 0;
      el.volume = Math.max(0.01, Math.min(1, this.volume));
      this.activeVid3SweepElement = el;
      el.onended = () => {
        if (this.activeVid3SweepElement === el) {
          this.activeVid3SweepElement = null;
        }
      };
      el.play().catch(() => {
        // ignore playback errors
      });
    } catch {
      // ignore
    }
  }

  public playVictory() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const time = this.ctx.currentTime;
      // Beautiful major arpeggio
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];

      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, time + idx * 0.1);

        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.12, time + idx * 0.1 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, time + idx * 0.1 + 0.5);

        osc.connect(gain);
        gain.connect(this.getMasterDestination());

        osc.start(time + idx * 0.1);
        osc.stop(time + idx * 0.1 + 0.6);
      });
    } catch (e) {
      console.warn("Audio failed", e);
    }
  }

  /**
   * Triumphant Royal Record Fanfare for New High Scores!
   * Uplifting brass arpeggio, sparkling bell cascade & warm harmonic richness
   * Inspires joy, triumph and an immediate desire to play again!
   */
  public playNewRecordFanfare() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const time = this.ctx.currentTime;

      // 1. Triumphant Warm Brass/Harmonic Fanfare Chords (C Major -> F Major -> G Major -> High C Major)
      const chordEvents = [
        { timeOffset: 0.0, freqs: [261.63, 329.63, 392.00], duration: 0.18, vol: 0.15 }, // C4 Major
        { timeOffset: 0.18, freqs: [293.66, 369.99, 440.00], duration: 0.18, vol: 0.16 }, // D4/F#
        { timeOffset: 0.36, freqs: [329.63, 392.00, 493.88], duration: 0.20, vol: 0.18 }, // E4/G/B
        { timeOffset: 0.56, freqs: [392.00, 523.25, 659.25, 783.99], duration: 0.22, vol: 0.22 }, // G4/C5/E5/G5
        { timeOffset: 0.78, freqs: [523.25, 659.25, 783.99, 1046.50], duration: 0.85, vol: 0.26 }, // Grand Final C5-C6 Chord
      ];

      chordEvents.forEach(chord => {
        chord.freqs.forEach(freq => {
          if (!this.ctx) return;
          const noteStart = time + chord.timeOffset;
          
          // Primary rich horn/lead wave
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const filter = this.ctx.createBiquadFilter();

          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, noteStart);

          filter.type = "lowpass";
          filter.frequency.setValueAtTime(1800, noteStart);
          filter.frequency.exponentialRampToValueAtTime(3200, noteStart + chord.duration * 0.5);

          gain.gain.setValueAtTime(0.001, noteStart);
          gain.gain.linearRampToValueAtTime(chord.vol / chord.freqs.length, noteStart + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, noteStart + chord.duration);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.getMasterDestination());

          osc.start(noteStart);
          osc.stop(noteStart + chord.duration + 0.05);

          // Sub-harmonic warmth
          const sineOsc = this.ctx.createOscillator();
          const sineGain = this.ctx.createGain();
          sineOsc.type = "sine";
          sineOsc.frequency.setValueAtTime(freq, noteStart);

          sineGain.gain.setValueAtTime(0.001, noteStart);
          sineGain.gain.linearRampToValueAtTime(0.08 / chord.freqs.length, noteStart + 0.015);
          sineGain.gain.exponentialRampToValueAtTime(0.001, noteStart + chord.duration);

          sineOsc.connect(sineGain);
          sineGain.connect(this.getMasterDestination());

          sineOsc.start(noteStart);
          sineOsc.stop(noteStart + chord.duration + 0.05);
        });
      });

      // 2. Sparkling Golden Victory Bells Arpeggio
      const bellPitches = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98, 2093.00];
      bellPitches.forEach((pitch, i) => {
        if (!this.ctx) return;
        const bellStart = time + 0.8 + i * 0.07;
        const bellOsc = this.ctx.createOscillator();
        const bellGain = this.ctx.createGain();

        bellOsc.type = "sine";
        bellOsc.frequency.setValueAtTime(pitch, bellStart);

        bellGain.gain.setValueAtTime(0.001, bellStart);
        bellGain.gain.linearRampToValueAtTime(0.12 - i * 0.01, bellStart + 0.005);
        bellGain.gain.exponentialRampToValueAtTime(0.0005, bellStart + 0.55);

        bellOsc.connect(bellGain);
        bellGain.connect(this.getMasterDestination());

        bellOsc.start(bellStart);
        bellOsc.stop(bellStart + 0.6);
      });

    } catch (e) {
      console.warn("Audio failed", e);
    }
  }

  /**
   * Oyun bitti ekranı gelmeden önce alttan yukarıya doğru satırlar dolarken çalan kademeli melodi
   * step: 0 (en alt satır 7) ile 7 (en üst satır 0) arası kademeli yükselen ton
   */
  public playGameOverRowFill(step: number) {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const time = this.ctx.currentTime;
      // C4'ten C5'e kadar kademeli yükselen armonik skala
      const baseFreq = 261.63;
      const semitones = [0, 2, 4, 5, 7, 9, 11, 12];
      const semitone = semitones[Math.min(Math.max(step, 0), 7)];
      const freq = baseFreq * Math.pow(2, semitone / 12);

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, time);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.04, time + 0.08);

      gain.gain.setValueAtTime(0.18, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

      // İnce net tık efekti
      const click = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      click.type = "triangle";
      click.frequency.setValueAtTime(freq * 2.2, time);
      clickGain.gain.setValueAtTime(0.12, time);
      clickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);

      osc.connect(gain);
      gain.connect(this.getMasterDestination());
      click.connect(clickGain);
      clickGain.connect(this.getMasterDestination());

      osc.start(time);
      osc.stop(time + 0.1);
      click.start(time);
      click.stop(time + 0.04);
    } catch (e) {
      console.warn("Row fill audio failed", e);
    }
  }

  /**
   * Oyun başlarken doldurulan satırların tam tersi: yukarıdan aşağıya silinirken çalan yok olma / çözülme sesi
   * playGameOverRowFill'in tam tersi frekans dizilimi (C5'ten C4'e) ve pürüzsüz azalan çözülme tonu
   */
  public playStartRowClear(step: number) {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const time = this.ctx.currentTime;
      // Doldurmanın tam tersi: C5'ten C4'e azalan skala
      const baseFreq = 261.63;
      const semitones = [12, 11, 9, 7, 5, 4, 2, 0];
      const semitone = semitones[Math.min(Math.max(step, 0), 7)];
      const freq = baseFreq * Math.pow(2, semitone / 12);

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, time);
      // Doldurma yukarı meylederken (freq * 1.04), yok olma tersine aşağı meyleder (freq * 0.94)
      osc.frequency.exponentialRampToValueAtTime(freq * 0.94, time + 0.085);

      gain.gain.setValueAtTime(0.16, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.08);

      // İnce kristal erime/çözülme tınısı
      const sparkle = this.ctx.createOscillator();
      const sparkleGain = this.ctx.createGain();
      sparkle.type = "triangle";
      sparkle.frequency.setValueAtTime(freq * 1.8, time);
      sparkle.frequency.exponentialRampToValueAtTime(freq * 0.9, time + 0.05);

      sparkleGain.gain.setValueAtTime(0.09, time);
      sparkleGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

      osc.connect(gain);
      gain.connect(this.getMasterDestination());
      sparkle.connect(sparkleGain);
      sparkleGain.connect(this.getMasterDestination());

      osc.start(time);
      osc.stop(time + 0.085);
      sparkle.start(time);
      sparkle.stop(time + 0.05);
    } catch (e) {
      console.warn("Row clear audio failed", e);
    }
  }

  /**
   * Çaprazlama (sol üstten sağ alta 1..8..1) bloklar dolarken çalan ahşap marimba & bambu vuruş tınısı
   * step: 0'dan 14'e kadar 15 basamak
   */
  public playDiagonalFill(step: number, total: number = 15) {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const time = this.ctx.currentTime;
      const baseFreq = 261.63; // C4
      // 15 basamaklı marimba pentatonik gamı
      const pentatonic = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33];
      const semitone = pentatonic[Math.min(Math.max(step, 0), total - 1)];
      const freq = baseFreq * Math.pow(2, semitone / 12);

      // 1. Marimba Ahşap Tuş Temeli
      const marimbaOsc = this.ctx.createOscillator();
      const marimbaGain = this.ctx.createGain();
      marimbaOsc.type = "sine";
      marimbaOsc.frequency.setValueAtTime(freq, time);

      marimbaGain.gain.setValueAtTime(0, time);
      marimbaGain.gain.linearRampToValueAtTime(0.22, time + 0.004);
      marimbaGain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

      marimbaOsc.connect(marimbaGain);
      marimbaGain.connect(this.getMasterDestination());
      marimbaOsc.start(time);
      marimbaOsc.stop(time + 0.15);

      // 2. Ahşap Tok Vuruş "Tak" Dokusu (Wood clack)
      const woodOsc = this.ctx.createOscillator();
      const woodFilter = this.ctx.createBiquadFilter();
      const woodGain = this.ctx.createGain();

      woodOsc.type = "triangle";
      woodOsc.frequency.setValueAtTime(freq * 1.5, time);
      woodFilter.type = "bandpass";
      woodFilter.frequency.setValueAtTime(950, time);
      woodFilter.Q.setValueAtTime(3.5, time);

      woodGain.gain.setValueAtTime(0.12, time);
      woodGain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);

      woodOsc.connect(woodFilter);
      woodFilter.connect(woodGain);
      woodGain.connect(this.getMasterDestination());
      woodOsc.start(time);
      woodOsc.stop(time + 0.04);
    } catch (e) {
      console.warn("Diagonal fill audio failed", e);
    }
  }

  /**
   * Çaprazlama (sol üstten sağ alta 1..8..1) bloklar gelme sırasına göre yok olurken çalan
   * Balonlu Ambalaj Patlatması (Pıt Pıt Pop) + Islak Bambu + Ahşap Çözülme Sesi
   * step: 0'dan 14'e kadar
   */
  public playDiagonalClear(step: number, total: number = 15) {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const time = this.ctx.currentTime;
      const baseFreq = 261.63; // C4
      const pentatonic = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33];
      const semitone = pentatonic[Math.min(Math.max(step, 0), total - 1)];
      const freq = baseFreq * Math.pow(2, semitone / 12);

      // 1. Balonlu Ambalaj Plastik Baloncuk Patlaması (Pıt pop)
      const popOsc = this.ctx.createOscillator();
      const popGain = this.ctx.createGain();
      popOsc.type = "sine";
      popOsc.frequency.setValueAtTime(750 + (step * 25), time);
      popOsc.frequency.exponentialRampToValueAtTime(140, time + 0.02);

      popGain.gain.setValueAtTime(0.24, time);
      popGain.gain.exponentialRampToValueAtTime(0.001, time + 0.03);

      popOsc.connect(popGain);
      popGain.connect(this.getMasterDestination());
      popOsc.start(time);
      popOsc.stop(time + 0.035);

      // 2. Islak Bambu & Ahşap Gövde Tınısı (Hollow Bamboo)
      const bambooOsc = this.ctx.createOscillator();
      const bambooFilter = this.ctx.createBiquadFilter();
      const bambooGain = this.ctx.createGain();

      bambooOsc.type = "triangle";
      bambooOsc.frequency.setValueAtTime(freq, time);

      bambooFilter.type = "bandpass";
      bambooFilter.frequency.setValueAtTime(820, time);
      bambooFilter.Q.setValueAtTime(4.5, time);

      bambooGain.gain.setValueAtTime(0.18, time);
      bambooGain.gain.exponentialRampToValueAtTime(0.001, time + 0.07);

      bambooOsc.connect(bambooFilter);
      bambooFilter.connect(bambooGain);
      bambooGain.connect(this.getMasterDestination());
      bambooOsc.start(time);
      bambooOsc.stop(time + 0.075);

      // 3. Melodik Ksilofon Ahşap Tuş Çınlaması (Xylophone chime)
      const xyloOsc = this.ctx.createOscillator();
      const xyloGain = this.ctx.createGain();
      xyloOsc.type = "sine";
      xyloOsc.frequency.setValueAtTime(freq, time);

      xyloGain.gain.setValueAtTime(0.16, time);
      xyloGain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

      xyloOsc.connect(xyloGain);
      xyloGain.connect(this.getMasterDestination());
      xyloOsc.start(time);
      xyloOsc.stop(time + 0.13);
    } catch (e) {
      console.warn("Diagonal clear audio failed", e);
    }
  }

  public playGameOver() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const time = this.ctx.currentTime;
      const notes = [300, 240, 180, 120];

      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, time + idx * 0.15);

        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.15, time + idx * 0.15 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, time + idx * 0.15 + 0.4);

        osc.connect(gain);
        gain.connect(this.getMasterDestination());

        osc.start(time + idx * 0.15);
        osc.stop(time + idx * 0.15 + 0.45);
      });
    } catch (e) {
      console.warn("Audio failed", e);
    }
  }
}

export const audio = new SoundManager();
