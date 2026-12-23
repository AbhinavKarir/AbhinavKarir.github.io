// Counts visits, with no cookies and no third-party script.
// It stays off until CODE holds a GoatCounter site code: for https://my-site.goatcounter.com, that's "my-site".
{
  const CODE = "";

  const real = location.hostname === "abhinavkarir.github.io" && !navigator.webdriver;
  if (CODE && real) {
    const send = (path, title, event) => {
      const q = new URLSearchParams({ p: path, t: title, r: event ? "" : document.referrer, e: String(event),
        s: [screen.width, screen.height, devicePixelRatio || 1].join(","), rnd: Math.random().toString(36).slice(2) });
      new Image().src = `https://${CODE}.goatcounter.com/count?${q}`;
    };
    send(location.pathname, document.title, false);

    // The clicks worth knowing about.
    document.addEventListener("click", (e) => {
      const a = e.target.closest?.("a[href]");
      if (!a) return;
      const href = a.getAttribute("href");
      const name = a.dataset.film ? "video-" + a.dataset.film
        : href.startsWith("mailto:") || href === "#contact" ? "contact"
        : href.endsWith(".pdf") && href.includes("Resume") ? "resume-pdf"
        : href.includes("dollars-and-devices-abhinav") ? "open-dashboard"
        : href.includes("linkedin.com/in/") ? "linkedin"
        : href.includes("/ba-quest-academy/") ? "open-ba-quest" : "";
      if (name) send(name, name, true);
    });
    document.querySelector("[data-count-note]")?.removeAttribute("hidden");
  }
}
