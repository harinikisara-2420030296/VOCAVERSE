// Client-side Web Audio synthesizer & sound effects controller
// Produces gentle, zero-dependency original ambience & SFX after user interaction.

class VocaVerseAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private musicGain: GainNode | null = null;
  private isPlaying = false;
  private currentTrack = "country-ambience";
  private volume = 0.45;
  private sfxEnabled = true;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        this.volume * 0.14,
        this.ctx.currentTime,
        0.1
      );
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  private getTrackScale(track: string): number[] {
    switch (track) {
      case "christmas-wonderland":
        return [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      case "garden-paradise":
        return [392.0, 440.0, 493.88, 587.33, 659.25, 783.99];
      case "ocean-adventure":
        return [293.66, 349.23, 392.0, 440.0, 523.25, 587.33];
      case "space-explorer":
        return [261.63, 311.13, 392.0, 466.16, 523.25, 622.25];
      default:
        // Soft warm pentatonic study melody
        return [329.63, 392.0, 440.0, 493.88, 587.33, 659.25];
    }
  }

  public startMusic(track = "country-ambience") {
    if (this.isPlaying && this.currentTrack === track) return;
    this.stopMusic();

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.currentTrack = track;
    this.isPlaying = true;
    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = this.volume * 0.14;
    this.musicGain.connect(ctx.destination);

    const scale = this.getTrackScale(track);
    let step = 0;

    const playNote = () => {
      if (!this.ctx || !this.musicGain || !this.isPlaying) return;
      const now = this.ctx.currentTime;
      const freq = scale[(step * 2 + (step % 3)) % scale.length];
      step += 1;

      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();
      osc.type = track === "space-explorer" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now);

      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.55, now + 0.18);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);

      osc.connect(noteGain);
      noteGain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 1.5);
    };

    playNote();
    this.musicTimer = setInterval(playNote, 1300);
  }

  public stopMusic() {
    this.isPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.musicGain) {
      try {
        this.musicGain.disconnect();
      } catch {
        // ignore
      }
      this.musicGain = null;
    }
  }

  public playSfx(
    type: "correct" | "incorrect" | "click" | "celebrate" | "unlock"
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const playTone = (freq: number, start: number, duration: number, oscType: OscillatorType = "sine") => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = oscType;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.16, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    switch (type) {
      case "correct":
        playTone(523.25, now, 0.14);
        playTone(659.25, now + 0.09, 0.22);
        break;
      case "incorrect":
        playTone(280, now, 0.16, "triangle");
        playTone(220, now + 0.11, 0.22, "triangle");
        break;
      case "celebrate":
        playTone(523.25, now, 0.12);
        playTone(659.25, now + 0.1, 0.12);
        playTone(783.99, now + 0.2, 0.14);
        playTone(1046.5, now + 0.32, 0.35);
        break;
      case "unlock":
        playTone(440, now, 0.1);
        playTone(587.33, now + 0.08, 0.14);
        playTone(880, now + 0.18, 0.28);
        break;
      case "click":
      default:
        playTone(620, now, 0.06);
        break;
    }
  }
}

export const audioEngine = new VocaVerseAudioEngine();
