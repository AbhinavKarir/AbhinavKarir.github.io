// Animations for the home page. Everything reads fine without them.
// They follow the visitor's device setting for motion, and the switch in the header can change that.
{
  const root = document.documentElement;
  const switchBtn = document.querySelector("[data-motion]");
  const xp = document.querySelector(".xp");
  const canvas = document.querySelector(".hero .stars");
  const deviceCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(hover: none)").matches;
  const canWatch = "IntersectionObserver" in window;

  let saved = null;
  try { saved = localStorage.getItem("motion"); } catch {}
  let on = canWatch && (saved ? saved === "on" : !deviceCalm);

  // Count a number up from 0, keeping any prefix and suffix such as "$", "%", "M+".
  const countUp = (el) => {
    const m = el.textContent.match(/^(\D*)([\d.]+)(.*)$/);
    if (!m) return;
    const [, pre, num, post] = m, end = parseFloat(num), dp = (num.split(".")[1] || "").length;
    const t0 = performance.now(), ms = 900;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms), v = end * (1 - Math.pow(1 - k, 3));
      el.textContent = pre + v.toFixed(dp) + post;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // Countdown in the footer: 9 to 0, once.
  const countdown = (el) => {
    let n = 9;
    el.textContent = "Continue? " + n;
    const id = setInterval(() => {
      n -= 1;
      el.textContent = n > 0 ? "Continue? " + n : "Continue?";
      if (n <= 0) clearInterval(id);
    }, 450);
  };

  // Things that animate once when they scroll into view.
  const ONCE = ".chart, .levels, .ach, .board, .work .shot, .readouts b, .pts, .ans .n, [data-countdown]";
  const watch = canWatch && new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting || !on) continue;
      const el = e.target;
      watch.unobserve(el);
      el.classList.add("in");
      if (el.matches(".readouts b, .pts, .ans .n")) countUp(el);
      if (el.matches("[data-countdown]")) countdown(el);
    }
  }, { threshold: 0.35 });

  // On touch screens there is no hover, so a cabinet plays its loop while it is on screen.
  const cabWatch = canWatch && touch && new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle("play", on && e.isIntersecting);
  }, { threshold: 0.6 });

  // Pixel stars drifting down behind the hero.
  const stars = (() => {
    if (!canvas) return { start() {}, stop() {} };
    const ctx = canvas.getContext("2d");
    const colors = ["#F2B33D", "#9DC0F5", "#5FD3C4", "#FBFCFE"];
    let W = 0, H = 0, list = [], raf = 0, last = 0, inView = true;
    const resize = () => {
      const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.round((W * H) / 11000);
      list = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        s: Math.random() < 0.15 ? 3 : 2, v: 5 + Math.random() * 12,
        c: colors[(Math.random() * colors.length) | 0], p: Math.random() * 6.28,
      }));
    };
    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);
      for (const s of list) {
        ctx.globalAlpha = t ? 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t / 650 + s.p)) : 0.55;
        ctx.fillStyle = s.c;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
      }
    };
    const tick = (t) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      for (const s of list) { s.y += s.v * dt; if (s.y > H) { s.y = -4; s.x = Math.random() * W; } }
      draw(t);
      raf = requestAnimationFrame(tick);
    };
    const run = () => { if (!raf && on && inView && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
    const halt = () => { cancelAnimationFrame(raf); raf = 0; };
    resize(); draw(0);
    addEventListener("resize", () => { resize(); draw(0); });
    document.addEventListener("visibilitychange", () => (document.hidden ? halt() : run()));
    if (canWatch) new IntersectionObserver(([e]) => { inView = e.isIntersecting; inView ? run() : halt(); }).observe(canvas);
    return { start: run, stop() { halt(); draw(0); } };
  })();

  // Progress bar: how far down the page you are.
  let ticking = false;
  const progress = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    xp.firstElementChild.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
  };
  addEventListener("scroll", () => { if (on && !ticking) { ticking = true; requestAnimationFrame(progress); } }, { passive: true });

  const apply = (firstTime) => {
    root.classList.toggle("anim", on);
    if (xp) xp.hidden = !on;
    if (switchBtn) { switchBtn.setAttribute("aria-pressed", String(on)); switchBtn.innerHTML = `<span class="lg">Animations</span><span class="sm">Motion</span><span class="st"> ${on ? "on" : "off"}</span>`; }
    if (on) {
      // Switched on mid-page: anything already scrolled past shows in its finished state.
      if (!firstTime) document.querySelectorAll(ONCE).forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); });
      document.querySelectorAll(ONCE).forEach((el) => { if (!el.classList.contains("in")) watch.observe(el); });
      if (cabWatch) document.querySelectorAll(".cab").forEach((el) => cabWatch.observe(el));
      stars.start();
      progress();
    } else {
      stars.stop();
      document.querySelectorAll(".cab.play").forEach((el) => el.classList.remove("play"));
    }
  };

  if (switchBtn && canWatch) {
    switchBtn.hidden = false;
    switchBtn.addEventListener("click", () => {
      on = !on;
      try { localStorage.setItem("motion", on ? "on" : "off"); } catch {}
      apply(false);
    });
  }
  apply(true);
}
