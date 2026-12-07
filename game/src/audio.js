// Every sound in Saltmoss, made live with WebAudio oscillators and noise (no audio files): a soft
// sea wash under everything, footsteps, pickups, a gull's squawk, creaks, sizzles, the flame
// catching and a little tune for the ending. Silent until the first click (browser rule); M mutes.

export function createAudio() {
  let ctx = null;
  let master = null;
  let noiseBuffer = null;
  let muted = false;

  function ensure() {
    if (ctx) return true;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    ctx = new AudioCtor();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let seed = 12345;
    for (let i = 0; i < data.length; i += 1) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      data[i] = (seed / 0x7fffffff) * 2 - 1;
    }
    startSeaWash();
    return true;
  }

  function tone(freq, start, duration, { type = 'sine', gain = 0.2, slideTo = null } = {}) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(amp);
    amp.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  function noise(start, duration, { gain = 0.2, filter = 'lowpass', freq = 1200, sweepTo = null, q = 1 } = {}) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const biquad = ctx.createBiquadFilter();
    biquad.type = filter;
    biquad.frequency.setValueAtTime(freq, start);
    biquad.Q.value = q;
    if (sweepTo) biquad.frequency.exponentialRampToValueAtTime(sweepTo, start + duration);
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    src.connect(biquad);
    biquad.connect(amp);
    amp.connect(master);
    src.start(start, Math.random() * 1.5);
    src.stop(start + duration + 0.05);
  }

  /** The sea: looping filtered noise whose volume swells like waves on the quay. */
  function startSeaWash() {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 420;
    const swell = ctx.createGain();
    swell.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.13;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.035;
    lfo.connect(lfoDepth);
    lfoDepth.connect(swell.gain);
    src.connect(lowpass);
    lowpass.connect(swell);
    swell.connect(master);
    src.start();
    lfo.start();
  }

  const SOUNDS = {
    step: (t) => noise(t, 0.06, { gain: 0.05, filter: 'bandpass', freq: 700, q: 2 }),
    tick: (t) => tone(1400, t, 0.04, { type: 'square', gain: 0.04 }),
    ui: (t) => tone(880, t, 0.06, { gain: 0.06 }),
    pickup: (t) => {
      tone(660, t, 0.14, { type: 'triangle', gain: 0.16 });
      tone(990, t + 0.08, 0.22, { type: 'triangle', gain: 0.14 });
    },
    select: (t) => tone(520, t, 0.08, { type: 'triangle', gain: 0.1 }),
    gull: (t) => {
      tone(1500, t, 0.32, { type: 'sawtooth', gain: 0.07, slideTo: 700 });
      tone(1300, t + 0.36, 0.26, { type: 'sawtooth', gain: 0.06, slideTo: 640 });
      noise(t, 0.5, { gain: 0.05, filter: 'bandpass', freq: 2500, q: 3 });
    },
    peck: (t) => {
      tone(300, t, 0.05, { type: 'square', gain: 0.1 });
      tone(1200, t + 0.12, 0.2, { type: 'sawtooth', gain: 0.05, slideTo: 800 });
    },
    door: (t) => {
      tone(110, t, 0.6, { type: 'sawtooth', gain: 0.06, slideTo: 160 });
      noise(t + 0.55, 0.12, { gain: 0.15, freq: 300 });
    },
    sizzle: (t) => noise(t, 0.9, { gain: 0.08, filter: 'highpass', freq: 3000 }),
    fizzle: (t) => noise(t, 0.4, { gain: 0.08, filter: 'highpass', freq: 4000, sweepTo: 1500 }),
    pour: (t) => {
      for (let i = 0; i < 6; i += 1) tone(300 + Math.random() * 300, t + i * 0.09, 0.08, { gain: 0.08, slideTo: 700 });
    },
    flame: (t) => {
      noise(t, 0.12, { gain: 0.2, filter: 'highpass', freq: 2500 });
      noise(t + 0.1, 1.2, { gain: 0.16, freq: 300, sweepTo: 1500 });
    },
    crank: (t) => {
      for (let i = 0; i < 8; i += 1) tone(220, t + i * 0.16, 0.05, { type: 'square', gain: 0.07 });
    },
    unlock: (t) => {
      tone(200, t, 0.06, { type: 'square', gain: 0.1 });
      tone(784, t + 0.1, 0.3, { type: 'triangle', gain: 0.14 });
      tone(1175, t + 0.2, 0.4, { type: 'triangle', gain: 0.12 });
    },
    clunk: (t) => {
      tone(90, t, 0.18, { type: 'square', gain: 0.12, slideTo: 60 });
      noise(t, 0.1, { gain: 0.1, freq: 400 });
    },
    hint: (t) => {
      tone(988, t, 0.2, { type: 'sine', gain: 0.1 });
      tone(1319, t + 0.1, 0.3, { type: 'sine', gain: 0.08 });
    },
    scene: (t) => noise(t, 0.35, { gain: 0.05, freq: 800, sweepTo: 300 }),
    win: (t) => {
      const notes = [392, 494, 587, 784, 740, 784, 988];
      notes.forEach((f, i) => tone(f, t + i * 0.18, 0.5, { type: 'triangle', gain: 0.13 }));
      tone(196, t, 1.6, { type: 'sine', gain: 0.1 });
    },
  };

  return {
    /** Call on the first click or key: browsers only allow sound after a gesture. */
    unlock() {
      if (!ensure()) return;
      if (ctx.state === 'suspended') ctx.resume();
    },
    play(name) {
      if (!ctx || muted || !SOUNDS[name]) return;
      SOUNDS[name](ctx.currentTime + 0.005);
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    get muted() {
      return muted;
    },
  };
}
