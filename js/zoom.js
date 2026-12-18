// Click a dashboard screenshot to see it full size. Without this script the link still opens the image.
{
  const box = document.querySelector("dialog.zoom");
  if (box && typeof box.showModal === "function") {
    const img = box.querySelector("img"), cap = box.querySelector(".zcap");
    for (const link of document.querySelectorAll("a.shotlink")) {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        img.src = link.getAttribute("href");
        img.alt = link.querySelector("img").alt;
        cap.textContent = link.closest(".feat, article")?.querySelector("h3")?.textContent || "";
        box.showModal();
        window.sfx?.("open");
      });
    }
    // Clicking the dark area around the picture closes it, like Esc and the Close button.
    box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
    box.addEventListener("close", () => window.sfx?.("close"));
  }
}
