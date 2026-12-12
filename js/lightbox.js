const dialog = document.querySelector("#lightbox-modal");
const links = [...document.querySelectorAll(".gallery-item")];
const photo = dialog.querySelector("img");
const status = dialog.querySelector("[data-status]");
const fullscreen = dialog.querySelector("[data-fullscreen]");
let current = 0;
let opener;
let touchStart;

function show(index) {
  current = (index + links.length) % links.length;
  const link = links[current];
  photo.src = link.href;
  photo.alt = link.querySelector("img").alt || `Zdjęcie projektu ${current + 1}`;
  status.textContent = `${current + 1} / ${links.length}`;
}

for (const [index, link] of links.entries()) {
  link.setAttribute("aria-haspopup", "dialog");
  if (!link.querySelector("img").alt) link.setAttribute("aria-label", `Otwórz zdjęcie ${index + 1}`);
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    show(index);
    dialog.showModal();
  });
}

dialog.querySelector("[data-prev]").addEventListener("click", () => show(current - 1));
dialog.querySelector("[data-next]").addEventListener("click", () => show(current + 1));
dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
dialog.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  show(current + (event.key === "ArrowRight" ? 1 : -1));
});
photo.addEventListener("touchstart", (event) => {
  const point = event.touches[0];
  touchStart = event.touches.length === 1 ? [point.clientX, point.clientY] : undefined;
}, { passive: true });
photo.addEventListener("touchend", (event) => {
  if (!touchStart) return;
  const point = event.changedTouches[0];
  const delta = point.clientX - touchStart[0];
  if (Math.abs(delta) > 48 && Math.abs(delta) > Math.abs(point.clientY - touchStart[1])) {
    show(current + (delta < 0 ? 1 : -1));
  }
  touchStart = undefined;
});
photo.addEventListener("touchcancel", () => { touchStart = undefined; });
fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement === dialog) await document.exitFullscreen();
    else await dialog.requestFullscreen();
  } catch {
    status.textContent = "Pełny ekran jest niedostępny.";
  }
});
document.addEventListener("fullscreenchange", () => {
  fullscreen.textContent = document.fullscreenElement === dialog ? "Zakończ pełny ekran" : "Pełny ekran";
});
dialog.addEventListener("close", async () => {
  if (document.fullscreenElement === dialog) await document.exitFullscreen().catch(() => {});
  touchStart = undefined;
  opener?.focus();
});
