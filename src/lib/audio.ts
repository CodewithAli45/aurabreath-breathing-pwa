import { AmbientSoundType } from '@/types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private ambientGain: GainNode | null = null;
  private ambientNodes: (AudioNode | OscillatorNode | AudioBufferSourceNode)[] = [];
  private currentAmbient: AmbientSoundType = 'none';

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Play Zen Singing Bowl Chime for Phase Transitions
  public playChime(volume: number = 0.5) {
    try {
      this.initCtx();
      if (!this.ctx || volume <= 0) return;

      const now = this.ctx.currentTime;
      
      // Fundamental + Harmonics for realistic Tibetan Singing Bowl Tone
      const freqs = [432, 864, 1296]; 
      const decays = [3.5, 2.0, 1.2];
      const gains = [0.6, 0.25, 0.1];

      freqs.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(gains[idx] * volume, now + 0.04);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + decays[idx]);

        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + decays[idx]);
      });
    } catch {
      // Audio fallback silent fail
    }
  }

  // Trigger Subtle Haptic Vibration
  public triggerHaptics(enabled: boolean) {
    if (enabled && typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(35);
      } catch {
        // ignore if not supported
      }
    }
  }

  // Stop ambient background sound
  public stopAmbient() {
    this.ambientNodes.forEach(node => {
      try {
        if ('stop' in node && typeof node.stop === 'function') {
          node.stop();
        }
        node.disconnect();
      } catch {
        // ignore
      }
    });
    this.ambientNodes = [];
    this.currentAmbient = 'none';
  }

  // Start procedural ambient soundscape
  public playAmbient(type: AmbientSoundType, volume: number = 0.4) {
    this.initCtx();
    if (!this.ctx) return;

    if (this.currentAmbient === type && this.ambientGain) {
      this.setAmbientVolume(volume);
      return;
    }

    this.stopAmbient();
    if (type === 'none' || volume <= 0) return;

    this.currentAmbient = type;
    const now = this.ctx.currentTime;

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.setValueAtTime(volume, now);
    this.ambientGain.connect(this.ctx.destination);

    if (type === 'binaural') {
      // 432Hz Calm Alpha Binaural Beat (432Hz left, 442Hz right for 10Hz Alpha State)
      const oscL = this.ctx.createOscillator();
      const oscR = this.ctx.createOscillator();
      const merger = this.ctx.createChannelMerger(2);

      oscL.type = 'sine';
      oscL.frequency.setValueAtTime(432, now);
      oscR.type = 'sine';
      oscR.frequency.setValueAtTime(442, now);

      oscL.connect(merger, 0, 0);
      oscR.connect(merger, 0, 1);
      merger.connect(this.ambientGain);

      oscL.start();
      oscR.start();
      this.ambientNodes.push(oscL, oscR, merger);

    } else if (type === 'waves' || type === 'rain') {
      // Synthesize pink/white noise buffer for water wave modulation
      const bufferSize = this.ctx.sampleRate * 4;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        data[i] *= 0.11; // scale down
        b6 = white * 0.115926;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      // Filter for deep ocean resonance or soft rain
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(type === 'waves' ? 400 : 1200, now);

      // LFO for wave swelling effect
      if (type === 'waves') {
        const lfo = this.ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(0.12, now); // ~8s wave cycle

        const lfoGain = this.ctx.createGain();
        lfoGain.gain.setValueAtTime(300, now);

        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
        this.ambientNodes.push(lfo, lfoGain);
      }

      noise.connect(filter);
      filter.connect(this.ambientGain);
      noise.start();
      this.ambientNodes.push(noise, filter);

    } else if (type === 'cosmic') {
      // Soft ambient synth pad (warm 5th interval chords)
      const freqs = [108, 162, 216, 324];
      freqs.forEach(f => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(350, now);

        osc.connect(filter);
        if (this.ambientGain) filter.connect(this.ambientGain);
        osc.start();
        this.ambientNodes.push(osc, filter);
      });
    }
  }

  public setAmbientVolume(volume: number) {
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.linearRampToValueAtTime(Math.max(0, volume), this.ctx.currentTime + 0.1);
    }
  }
}

export const soundEngine = new SoundEngine();
