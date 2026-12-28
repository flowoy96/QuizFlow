// Vier kurze Töne, im Browser erzeugt.
(function () {
  let ctx = null;
  const MELODIEN = {
    richtig: [[660, 0, 0.12], [880, 0.12, 0.25]],
    falsch: [[220, 0, 0.18], [165, 0.18, 0.35]],
    zeit: [[440, 0, 0.15], [440, 0.22, 0.15], [440, 0.44, 0.35]],
    fanfare: [[523, 0, 0.15], [659, 0.15, 0.15], [784, 0.3, 0.15], [1047, 0.45, 0.7]],
  };
  window.Ton = {
    bereit() {
      ctx = ctx || new AudioContext();
      if (ctx.state === 'suspended') ctx.resume();
    },
    spiele(name) {
      this.bereit();
      for (const [hz, start, dauer] of MELODIEN[name]) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const t = ctx.currentTime + start;
        o.type = 'triangle';
        o.frequency.value = hz;
        g.gain.setValueAtTime(0.3, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dauer);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + dauer);
      }
    },
  };
})();
