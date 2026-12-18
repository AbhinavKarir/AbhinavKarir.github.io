// Visitor achievements. The games (and the secret cheat code) save a flag in this browser;
// this page shows those badges as unlocked and announces each new one once.
{
  const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const toast = document.querySelector(".toast");
  const queue = [];
  let showing = false;

  // Pop-ups play one after another.
  const next = () => {
    if (!toast || showing || !queue.length) return;
    showing = true;
    const li = queue.shift();
    toast.querySelector(".badge").innerHTML = li.querySelector(".got-ic").innerHTML;
    toast.querySelector("b").textContent = li.dataset.name;
    toast.hidden = false;
    window.sfx?.("unlock");
    toast.classList.remove("pop"); void toast.offsetWidth; toast.classList.add("pop");
    setTimeout(() => { toast.hidden = true; showing = false; next(); }, 4500);
  };

  const mark = (li) => {
    li.classList.add("got");
    li.querySelector(".state").textContent = "Unlocked";
  };

  for (const li of document.querySelectorAll("[data-ach]")) {
    const key = "ach-" + li.dataset.ach;
    if (read(key) !== "1") continue;
    mark(li);
    if (read(key + "-seen") !== "1") { queue.push(li); write(key + "-seen", "1"); }
  }
  next();

  // Used by fx.js when someone finds the cheat code on this page.
  window.unlockAchievement = (name) => {
    const li = document.querySelector(`[data-ach="${name}"]`);
    if (!li || read("ach-" + name) === "1") return;
    write("ach-" + name, "1"); write("ach-" + name + "-seen", "1");
    mark(li); queue.push(li); next();
  };
}
