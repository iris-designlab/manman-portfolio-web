(() => {
  const button = document.getElementById('sound-toggle');
  const label = button?.querySelector('.sound-label');
  if (!button || !label) return;

  const AudioContext = window.AudioContext || window.webkitAudioContext;
  const unavailable = typeof AudioContext !== 'function';
  const level = .45;
  const quiet = .0001;
  const intervals = {unwind: .13, release: .12, impact: .10, ice: .25};
  const lastPlayed = new Map();
  let context, master, noiseBuffer, suspendTimer;
  let wanted = false, enabled = false, failed = false, pageInactive = false, revision = 0;

  function reflect() {
    button.disabled = unavailable;
    button.setAttribute('aria-pressed', String(enabled));
    button.setAttribute('aria-label', unavailable ? '此浏览器暂不支持声音' :
      failed ? '音效启动失败，点击重试' : enabled ? '关闭交互音效' : '开启交互音效');
    label.textContent = unavailable ? '音效不可用' : enabled ? '音效开' : '音效关';
    document.body.classList.toggle('sound-on', enabled);
    window.manmanAudioState = {enabled, state: context?.state || 'uninitialized'};
  }

  function prepareContext() {
    if (context && context.state !== 'closed') return;
    const audio = new AudioContext();
    const gain = audio.createGain();
    gain.gain.value = 0;
    gain.connect(audio.destination);
    audio.addEventListener('statechange', reflect);
    context = audio;
    master = gain;
    noiseBuffer = undefined;
    lastPlayed.clear();
  }

  function volume(value, decay) {
    const now = context.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(value, now, decay);
  }

  function envelope(at, duration, peak, attack) {
    const gain = context.createGain();
    gain.gain.setValueAtTime(quiet, at);
    gain.gain.linearRampToValueAtTime(Math.max(quiet, peak), at + attack);
    gain.gain.exponentialRampToValueAtTime(quiet, at + duration);
    gain.connect(master);
    return gain;
  }

  function tone(at, duration, startFrequency, endFrequency, peak, type = 'sine') {
    const voice = context.createOscillator();
    const gain = envelope(at, duration, peak, .008);
    voice.type = type;
    voice.frequency.setValueAtTime(startFrequency, at);
    voice.frequency.exponentialRampToValueAtTime(endFrequency, at + duration);
    voice.connect(gain);
    voice.onended = () => { voice.disconnect(); gain.disconnect(); };
    voice.start(at);
    voice.stop(at + duration + .01);
  }

  function texture(at, duration, frequency, peak, attack, type = 'bandpass') {
    if (!noiseBuffer) {
      noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
      const samples = noiseBuffer.getChannelData(0);
      let smooth = 0;
      for (let i = 0; i < samples.length; i++) {
        const white = Math.random() * 2 - 1;
        smooth = .89 * smooth + .11 * white;
        samples[i] = white * .56 + smooth * .44;
      }
    }
    const voice = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = envelope(at, duration, peak, attack);
    voice.buffer = noiseBuffer;
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = .65;
    voice.connect(filter);
    filter.connect(gain);
    voice.onended = () => { voice.disconnect(); filter.disconnect(); gain.disconnect(); };
    voice.start(at, Math.random() * .5);
    voice.stop(at + duration + .01);
  }

  function play(kind, strength) {
    if (!enabled || document.hidden || pageInactive || context?.state !== 'running') return;
    if (!Number.isFinite(strength)) return;
    strength = Math.min(1, Math.max(0, strength));
    if (strength < (kind === 'impact' ? .12 : .025)) return;

    const now = context.currentTime;
    if (now - (lastPlayed.get(kind) ?? -Infinity) < intervals[kind]) return;
    lastPlayed.set(kind, now);
    const amount = .25 + .75 * strength;

    if (kind === 'unwind') {
      texture(now, .13 + strength * .045, 1050 + strength * 480, .095 * amount, .023);
    } else if (kind === 'release') {
      tone(now, .16, 380, 245, .049 * amount);
      texture(now, .082, 1640, .063 * amount, .007);
    } else if (kind === 'impact') {
      tone(now, .10, 245 + strength * 70, 145, .067 * amount);
      texture(now, .062, 1030 + strength * 390, .072 * amount, .005);
    } else {
      // Keep the existing chapter contact cue light and glassy.
      for (let i = 0; i < 3; i++) {
        tone(now, .26 + i * .018, 760 + i * 470, 270 + i * 290, .016 * amount / (i + 1));
      }
      texture(now, .22, 1850, .044 * amount, .012, 'highpass');
    }
  }

  async function suspend(audio) {
    try {
      if (audio?.state === 'running') await audio.suspend();
    } catch {
      // The master is already muted when a browser interrupts audio.
    }
  }

  function sync(playConfirmation = false) {
    const ticket = ++revision;
    window.clearTimeout(suspendTimer);
    if (!context) return;
    const audio = context;
    if (!wanted || document.hidden || pageInactive) {
      if (audio.state !== 'closed') volume(0, .012);
      if (document.hidden || pageInactive) {
        void suspend(audio);
      } else {
        suspendTimer = window.setTimeout(() => {
          if (ticket === revision) void suspend(audio);
        }, 80);
      }
      return;
    }

    // Call resume directly from the gesture handler before yielding.
    void (async () => {
      try {
        await audio.resume();
        if (ticket !== revision) {
          if (!wanted || document.hidden || pageInactive) void suspend(audio);
          return;
        }
        if (audio.state !== 'running') throw new Error('Audio context did not start');
        enabled = true;
        volume(level, .024);
        reflect();
        if (playConfirmation) {
          lastPlayed.clear();
          play('release', .28);
        }
      } catch {
        if (ticket !== revision) return;
        wanted = enabled = false;
        failed = true;
        reflect();
      }
    })();
  }

  button.addEventListener('click', () => {
    if (unavailable) return;
    wanted = !wanted;
    failed = false;
    if (wanted) {
      try {
        prepareContext();
      } catch {
        wanted = enabled = false;
        failed = true;
        reflect();
        return;
      }
    } else {
      enabled = false;
    }
    reflect();
    sync(wanted);
  });

  window.addEventListener('manman-unwind', event => play('unwind', event.detail?.strength));
  window.addEventListener('manman-release', event => play('release', event.detail?.strength));
  window.addEventListener('manman-impact', event => play('impact', event.detail?.strength));
  window.addEventListener('ice-contact', () => play('ice', .65));
  document.addEventListener('visibilitychange', () => sync());
  window.addEventListener('pagehide', () => { pageInactive = true; sync(); });
  window.addEventListener('pageshow', () => { pageInactive = false; sync(); });
  reflect();
})();
