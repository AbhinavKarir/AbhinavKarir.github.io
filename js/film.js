// Opens a video in a pop-up. Without this script each link still opens its video file.
// <a data-film="trailer"> opens <dialog id="film-trailer">.
{
  for (const link of document.querySelectorAll("[data-film]")) {
    const box = document.getElementById("film-" + link.dataset.film);
    if (!box || typeof box.showModal !== "function") continue;
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const video = box.querySelector("video");
      box.showModal();
      window.sfx?.("coin");
      // Start silent if the visitor turned the site's sound off.
      try { video.muted = localStorage.getItem("sound") === "off"; } catch {}
      // With animations off, wait for the visitor to press play.
      if (document.documentElement.classList.contains("anim")) video.play().catch(() => {});
    });
  }
  for (const box of document.querySelectorAll("dialog.film")) {
    box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
    box.addEventListener("close", () => { box.querySelector("video").pause(); window.sfx?.("close"); });
  }
}
