// Opens the trailer in a pop-up. Without this script the link still opens the video file.
{
  const box = document.querySelector("dialog.film");
  const link = document.querySelector("[data-trailer]");
  if (box && link && typeof box.showModal === "function") {
    const video = box.querySelector("video");
    link.addEventListener("click", (e) => {
      e.preventDefault();
      box.showModal();
      window.sfx?.("coin");
      // Start silent if the visitor turned the site's sound off.
      try { video.muted = localStorage.getItem("sound") === "off"; } catch {}
      // With animations off, wait for the visitor to press play.
      if (document.documentElement.classList.contains("anim")) video.play().catch(() => {});
    });
    box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
    box.addEventListener("close", () => { video.pause(); window.sfx?.("close"); });
  }
}
