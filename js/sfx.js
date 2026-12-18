// Arcade sounds, made in the browser with Web Audio (no sound files).
// Browsers only allow sound after the visitor clicks or presses a key,
// so the "insert coin" sound plays on their first click or key press.
{
  let on = true;
  try { const s = localStorage.getItem("sound"); if (s) on = s === "on"; } catch {}

  let ctx = null;
  const audio = () => {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      ctx = new A();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  };

  // One square-wave beep: frequency f, starting `at` seconds from now, lasting `len` seconds.
  const beep = (f, at, len, { wave = "square", vol = 0.07, to = 0 } = {}) => {
    const c = audio();
    if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + len + 0.02);
  };

  const SOUNDS = {
    coin: () => { beep(988, 0, 0.08); beep(1319, 0.08, 0.4); },                        // two-note coin "ding"
    click: () => beep(660, 0, 0.05, { vol: 0.045 }),                                     // small blip
    open: () => { beep(523, 0, 0.06); beep(659, 0.06, 0.06); beep(784, 0.12, 0.1); },   // rising: something opened
    close: () => { beep(784, 0, 0.06); beep(659, 0.06, 0.06); beep(523, 0.12, 0.1); },  // falling: closed
    good: () => { beep(784, 0, 0.07); beep(1047, 0.07, 0.16); },                        // right answer
    bad: () => beep(170, 0, 0.28, { wave: "sawtooth", vol: 0.05, to: 85 }),             // wrong answer buzz
    unlock: () => { [523, 659, 784, 1047].forEach((f, i) => beep(f, i * 0.09, 0.14)); beep(1319, 0.38, 0.35); },
    coins: () => { for (let i = 0; i < 8; i++) { beep(988, i * 0.09, 0.06, { vol: 0.05 }); beep(1319, i * 0.09 + 0.05, 0.12, { vol: 0.05 }); } },
  };

  let last = 0;
  window.sfx = (name) => {
    if (!on || !SOUNDS[name]) return;
    last = performance.now();
    try { SOUNDS[name](); } catch {}
  };

  // Sound on/off switch in the header (only on the home page); the choice is remembered.
  const btn = document.querySelector("[data-sound]");
  const show = () => {
    if (!btn) return;
    btn.hidden = !(window.AudioContext || window.webkitAudioContext);
    btn.setAttribute("aria-pressed", String(on));
    btn.innerHTML = `Sound<span class="st"> ${on ? "on" : "off"}</span>`;
  };
  btn?.addEventListener("click", () => {
    on = !on;
    try { localStorage.setItem("sound", on ? "on" : "off"); } catch {}
    show();
    if (on) window.sfx("coin");
  });
  show();

  // First click or key press on the page: insert coin.
  let coined = false;
  const firstTouch = (e) => {
    if (coined) return;
    coined = true;
    if (!e.target.closest?.("[data-sound]")) window.sfx("coin");
  };
  addEventListener("pointerdown", firstTouch, true);
  addEventListener("keydown", firstTouch, true);

  // Every other button or link gets a blip, unless it just made its own sound.
  document.addEventListener("click", (e) => {
    const el = e.target.closest("a, button");
    if (!el || el.matches("[data-sound]") || el.closest("[data-nosfx]") || performance.now() - last < 150) return;
    if (el.matches("[data-read]")) window.sfx(el.getAttribute("aria-expanded") === "true" ? "open" : "close");
    else window.sfx("click");
  });
}
