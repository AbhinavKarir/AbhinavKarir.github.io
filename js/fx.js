// Arcade effects: boot intro, level banners, Byte the mascot, and the secret cheat code.
// Everything here only runs while animations are on (motion.js adds .anim to <html>).
{
  const root = document.documentElement;
  const animOn = () => root.classList.contains("anim");

  // ---------- Boot intro: once per visit, skippable, never when animations are off ----------
  let seen = false;
  try { seen = sessionStorage.getItem("boot") === "1"; } catch {}
  if (animOn() && !seen && !location.hash) {
    try { sessionStorage.setItem("boot", "1"); } catch {}
    const boot = document.createElement("div");
    boot.className = "boot";
    boot.setAttribute("aria-hidden", "true");
    boot.innerHTML =
      '<div class="half t"></div><div class="half b"></div>' +
      '<div class="scr"><h2>Abhinav\'s Arcade</h2><p class="ins">Insert coin</p>' +
      '<div class="slot"><div class="coin"></div></div><p class="cred">Credit 01 &nbsp; Player 1 ready</p></div>' +
      '<button class="skip" type="button" tabindex="-1">Skip intro</button>';
    document.body.append(boot);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      boot.classList.add("out");
      root.classList.add("ready");           // the hero starts its own opening now
      setTimeout(() => boot.remove(), 650);
      for (const t of ["keydown", "pointerdown", "wheel", "touchstart"]) removeEventListener(t, finish);
    };
    for (const t of ["keydown", "pointerdown", "wheel", "touchstart"]) addEventListener(t, finish, { passive: true });
    setTimeout(finish, 2300);
  } else {
    root.classList.add("ready");
  }

  // ---------- Level banners: each section gets a stage card the first time it scrolls in ----------
  const LEVELS = { work: ["Level 1", "Dashboards"], scores: ["Level 2", "Experience"], how: ["Level 3", "How I work"],
    arcade: ["Level 4", "The arcade"], achievements: ["Bonus stage", "Achievements"] };
  if ("IntersectionObserver" in window) {
    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting || !animOn()) continue;
        watch.unobserve(e.target);
        const [lvl, name] = LEVELS[e.target.id];
        const b = document.createElement("div");
        b.className = "lvl-banner";
        b.setAttribute("aria-hidden", "true");
        b.innerHTML = `<small>${lvl}</small><span>${name}</span>`;
        e.target.prepend(b);
        b.addEventListener("animationend", () => b.remove());
      }
    }, { threshold: 0.2 });
    for (const id of Object.keys(LEVELS)) { const s = document.getElementById(id); if (s) watch.observe(s); }
  }

  // ---------- Byte: a pixel spreadsheet-cell robot who runs along the progress bar ----------
  const PIX = { k: "#13294B", t: "#5FD3C4", w: "#FBFCFE", y: "#F2B33D" };
  const BODY = [
    "......yy......",
    ".......k......",
    "..kkkkkkkkkk..",
    "..kttttttttk..",
    "..ktwwttwwtk..",
    "..ktwkttwktk..",
    "..kttttttttk..",
    "..kkkkkkkkkk..",
    "..kttttttttk..",
    "..kttkkkkttk..",
    "..kkkkkkkkkk..",
  ];
  const LEGS_A = ["...kk....kk...", "..kk......kk..", ".............."];
  const LEGS_B = ["....kk..kk....", "....kk..kk....", ".............."];
  const rects = (rows, y0) => rows.flatMap((row, y) => [...row].map((c, x) =>
    c === "." ? "" : `<rect x="${x}" y="${y + y0}" width="1" height="1" fill="${PIX[c]}"/>`)).join("");
  const byte = document.createElement("div");
  byte.className = "byte";
  byte.setAttribute("aria-hidden", "true");
  byte.innerHTML = `<svg viewBox="0 0 14 14">${rects(BODY, 0)}<g class="fa">${rects(LEGS_A, 11)}</g><g class="fb">${rects(LEGS_B, 11)}</g></svg><span class="star">&#9733;</span>`;
  document.body.append(byte);

  let lastY = scrollY, stopTimer = 0, queued = false;
  const place = () => {
    queued = false;
    const max = root.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    byte.style.transform = `translateX(${8 + p * (innerWidth - 58)}px)`;
    byte.classList.toggle("show", animOn() && scrollY > 90);
    byte.classList.toggle("left", scrollY < lastY);
    byte.classList.toggle("win", p > 0.995);
    lastY = scrollY;
  };
  addEventListener("scroll", () => {
    if (!queued) { queued = true; requestAnimationFrame(place); }
    byte.classList.add("run");
    clearTimeout(stopTimer);
    stopTimer = setTimeout(() => byte.classList.remove("run"), 160);
  }, { passive: true });
  addEventListener("resize", place);
  place();

  // ---------- Secret: the classic arcade cheat code, or five taps on the sign ----------
  const CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let pos = 0;
  const reward = () => {
    if (animOn()) {
      for (let i = 0; i < 36; i++) {
        const c = document.createElement("div");
        c.className = "fcoin";
        c.style.left = Math.random() * 96 + "vw";
        c.style.setProperty("--d", 1.4 + Math.random() * 1.2 + "s");
        c.style.setProperty("--w", Math.random() * 0.8 + "s");
        document.body.append(c);
        setTimeout(() => c.remove(), 3600);
      }
    }
    window.sfx?.("coins");
    setTimeout(() => window.unlockAchievement?.("cheat"), 800);
  };
  addEventListener("keydown", (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = k === CODE[pos] ? pos + 1 : (k === CODE[0] ? 1 : 0);
    if (pos === CODE.length) { pos = 0; reward(); }
  });
  const sign = document.querySelector(".marquee");
  let taps = [];
  sign?.addEventListener("click", () => {
    const now = Date.now();
    taps = [...taps.filter((t) => now - t < 2500), now];
    if (taps.length >= 5) { taps = []; reward(); }
  });
}
