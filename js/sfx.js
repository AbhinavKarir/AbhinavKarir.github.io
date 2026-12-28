// Soft sounds for the games, made in the browser with Web Audio (no sound files).
// They match the home page: slow, warm notes with a little room around them. Off until the visitor presses the sound button.
{
  let on = false, ctx = null, out = null;
  try { on = localStorage.getItem("chimes") === "on"; } catch {}
  const NOTES = [196, 220, 246.94, 293.66, 329.63, 392]; // G major pentatonic, low

  const audio = () => {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      ctx = new A();
      out = ctx.createGain(); out.gain.value = 0.62;
      const soft = ctx.createBiquadFilter(), room = ctx.createConvolver(), wet = ctx.createGain();
      soft.type = "lowpass"; soft.frequency.value = 1500; wet.gain.value = 0.5;
      // The room: two seconds of softened noise, fading away.
      const n = Math.floor(ctx.sampleRate * 2.4), b = ctx.createBuffer(2, n, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const x = b.getChannelData(c); let y = 0;
        for (let i = 0; i < n; i++) { y += ((Math.random() * 2 - 1) - y) * 0.16; x[i] = y * Math.pow(1 - i / n, 3) * Math.min(1, i / 900); }
      }
      room.buffer = b;
      out.connect(soft); soft.connect(ctx.destination); soft.connect(room); room.connect(wet); wet.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  };

  // One note: it swells in, then takes its time to fade.
  const note = (hz, at, vol, len, rise = 0.05) => {
    const t = ctx.currentTime + 0.02 + at;
    for (const [times, loud, long] of [[1, 1, len], [2, 0.16, len * 0.6]]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = hz * times;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * loud, t + rise);
      g.gain.setTargetAtTime(0, t + rise, long / 4);
      o.connect(g).connect(out); o.start(t); o.stop(t + rise + long * 1.6);
    }
  };

  const SOUNDS = {
    click: () => note(293.66, 0, 0.14, 0.45, 0.018),
    good: () => { note(NOTES[2], 0, 0.15, 1.3); note(NOTES[4], 0.22, 0.16, 1.8, 0.07); },
    bad: () => { note(NOTES[2], 0, 0.13, 0.9, 0.06); note(NOTES[0], 0.26, 0.14, 1.4, 0.08); },
    unlock: () => [0, 2, 3, 5].forEach((n, i) => note(NOTES[n], i * 0.2, 0.15, 1.9, 0.06)),
  };
  let last = 0;
  window.sfx = (name) => {
    if (!on || !SOUNDS[name] || !audio()) return;
    last = performance.now();
    try { SOUNDS[name](); } catch {}
  };

  const btn = document.querySelector("[data-sound]");
  const show = () => {
    if (!btn) return;
    btn.setAttribute("aria-label", on ? "Turn the sound off" : "Turn the sound on");
    btn.setAttribute("aria-pressed", String(on));
    btn.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 15H13L22 8V32L13 25H7Z" fill="currentColor"/><path d="${on ? "M27 14Q32 20 27 26M31 9Q40 20 31 31" : "M28 15L37 25M37 15L28 25"}" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>`;
  };
  btn?.addEventListener("click", () => {
    on = !on;
    try { localStorage.setItem("chimes", on ? "on" : "off"); } catch {}
    show();
    window.sfx("unlock");
  });
  show();

  // Any other button gives a rail click, unless it just made its own sound.
  document.addEventListener("click", (e) => {
    const el = e.target.closest("a, button");
    if (el && !el.matches("[data-sound]") && performance.now() - last > 150) window.sfx("click");
  });
}
