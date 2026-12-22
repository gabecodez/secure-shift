export function campusAudio(button) {
  let context;
  let bus;
  let enabled = true;
  let active = false;

  function volume() {
    if (bus) bus.gain.setTargetAtTime(active && enabled ? .44 : 0, context.currentTime, .16);
  }

  function initialize() {
    if (context) {
      context.resume().catch(() => {});
      return;
    }
    if (!window.AudioContext) {
      button.hidden = true;
      return;
    }
    context = new AudioContext();
    bus = context.createGain();
    bus.gain.value = 0;
    bus.connect(context.destination);
    const sample = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
    const data = sample.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const rain = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const rainVolume = context.createGain();
    rain.buffer = sample;
    rain.loop = true;
    filter.type = 'lowpass';
    filter.frequency.value = 1280;
    filter.Q.value = .4;
    rainVolume.gain.value = .12;
    rain.connect(filter).connect(rainVolume).connect(bus);
    rain.start();
    for (const frequency of [54.8, 82.3]) {
      const hum = context.createOscillator();
      const humVolume = context.createGain();
      hum.type = 'sine';
      hum.frequency.value = frequency;
      humVolume.gain.value = .022;
      hum.connect(humVolume).connect(bus);
      hum.start();
    }
    volume();
  }

  button.addEventListener('click', () => {
    enabled = !enabled;
    button.setAttribute('aria-pressed', String(enabled));
    volume();
  });

  return {
    start() { active = true; initialize(); volume(); },
    stop() { active = false; volume(); },
    cue(complete) {
      if (!bus || !active || !enabled) return;
      for (const [index, frequency] of (complete ? [392, 493.88, 587.33] : [391.99, 523.25]).entries()) {
        const time = context.currentTime + index * .085;
        const tone = context.createOscillator();
        const envelope = context.createGain();
        tone.type = 'sine';
        tone.frequency.value = frequency;
        envelope.gain.setValueAtTime(.001, time);
        envelope.gain.exponentialRampToValueAtTime(.14, time + .018);
        envelope.gain.exponentialRampToValueAtTime(.001, time + .2);
        tone.connect(envelope).connect(bus);
        tone.start(time);
        tone.stop(time + .21);
        tone.onended = () => { tone.disconnect(); envelope.disconnect(); };
      }
    }
  };
}
