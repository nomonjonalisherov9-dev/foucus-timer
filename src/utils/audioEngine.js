class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.muted = false;
    this.channels = {};
    this.tickTimer = null;
    this.tickVolume = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 1;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.05);
    }
  }

  createNoiseBuffer(type) {
    const ctx = this.ensureContext();
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    if (type === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.2;
      }
    } else {
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  startRain(volume) {
    const ctx = this.ensureContext();
    const source = ctx.createBufferSource();
    source.buffer = this.createNoiseBuffer('pink');
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 950;
    filter.Q.value = 0.65;

    const highShelf = ctx.createBiquadFilter();
    highShelf.type = 'lowpass';
    highShelf.frequency.value = 2600;

    const gain = ctx.createGain();
    gain.gain.value = volume * 0.85;

    source.connect(filter);
    filter.connect(highShelf);
    highShelf.connect(gain);
    gain.connect(this.masterGain);
    source.start();

    this.channels.rain = {
      gain,
      stop: () => {
        try {
          source.stop();
          source.disconnect();
        } catch {}
      },
    };
  }

  startBrown(volume) {
    const ctx = this.ensureContext();
    const source = ctx.createBufferSource();
    source.buffer = this.createNoiseBuffer('brown');
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 380;

    const gain = ctx.createGain();
    gain.gain.value = volume * 0.7;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start();

    this.channels.brown = {
      gain,
      stop: () => {
        try {
          source.stop();
          source.disconnect();
        } catch {}
      },
    };
  }

  startAlpha(volume) {
    const ctx = this.ensureContext();
    const gain = ctx.createGain();
    gain.gain.value = volume * 0.22;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 720;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 0.06;

    const freqs = [174.61, 220, 261.63, 329.63];
    const oscs = freqs.map((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      const oscGain = ctx.createGain();
      oscGain.gain.value = idx === 0 ? 0.35 : 0.2;
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
      return osc;
    });

    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();

    filter.connect(gain);
    gain.connect(this.masterGain);

    this.channels.alpha = {
      gain,
      stop: () => {
        oscs.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {}
        });
        try {
          lfo.stop();
          lfo.disconnect();
        } catch {}
      },
    };
  }

  triggerTick() {
    if (!this.ctx || this.muted || this.tickVolume <= 0) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1150, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.025);

    gain.gain.setValueAtTime(this.tickVolume * 0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  startTick(volume) {
    this.ensureContext();
    this.tickVolume = volume;
    if (this.tickTimer) clearInterval(this.tickTimer);
    this.triggerTick();
    this.tickTimer = setInterval(() => this.triggerTick(), 1000);
    this.channels.tick = {
      stop: () => {
        if (this.tickTimer) {
          clearInterval(this.tickTimer);
          this.tickTimer = null;
        }
        this.tickVolume = 0;
      },
    };
  }

  setChannelVolume(channel, volume) {
    const v = Math.max(0, Math.min(1, Number(volume) || 0));
    if (v <= 0.001) {
      if (this.channels[channel]) {
        this.channels[channel].stop();
        delete this.channels[channel];
      }
      return;
    }

    if (channel === 'tick') {
      if (!this.channels.tick) {
        this.startTick(v);
      } else {
        this.tickVolume = v;
      }
      return;
    }

    if (!this.channels[channel]) {
      if (channel === 'rain') this.startRain(v);
      if (channel === 'brown') this.startBrown(v);
      if (channel === 'alpha') this.startAlpha(v);
    } else if (this.ctx) {
      const scale = channel === 'alpha' ? 0.22 : channel === 'brown' ? 0.7 : 0.85;
      this.channels[channel].gain.gain.setTargetAtTime(v * scale, this.ctx.currentTime, 0.06);
    }
  }

  playBell() {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.0001, now + i * 0.14);
      gain.gain.linearRampToValueAtTime(0.22, now + i * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 1.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 1.4);
    });
  }

  playTaskDone() {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.0001, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.14, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.38);
    });
  }
}

export const audioEngine = new AmbientAudioEngine();
