for (const gallery of document.querySelectorAll<HTMLElement>("[data-gallery]")) {
  const dialog = gallery.querySelector("dialog")!;
  const links = [...gallery.querySelectorAll<HTMLAnchorElement>(".gallery-item")];
  const stage = dialog.querySelector<HTMLElement>(".lightbox-layout")!;
  const photo = new Image();
  dialog.querySelector("figure")!.prepend(photo);
  const caption = dialog.querySelector<HTMLElement>("[data-caption]")!;
  const status = dialog.querySelector<HTMLElement>("[data-status]")!;
  const fullscreen = dialog.querySelector<HTMLButtonElement>("[data-fullscreen]")!;
  let current = 0;
  let opener: HTMLAnchorElement | undefined;
  let touchStart: Touch | undefined;

  function show(index: number) {
    current = (index + links.length) % links.length;
    const link = links[current];
    photo.alt = link.querySelector("img")!.alt;
    caption.textContent = photo.alt;
    photo.src = link.dataset.view ?? link.href;
    status.textContent = `${current + 1} / ${links.length}`;
  }

  for (const [index, link] of links.entries()) {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return;
      event.preventDefault();
      opener = link;
      show(index);
      dialog.showModal();
      document.documentElement.classList.add("viewer-open");
    });
  }

  dialog.querySelector("[data-prev]")!.addEventListener("click", () => show(current - 1));
  dialog.querySelector("[data-next]")!.addEventListener("click", () => show(current + 1));
  dialog.querySelector("[data-close]")!.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(current + (event.key === "ArrowRight" ? 1 : -1));
  });
  photo.addEventListener("touchstart", (event) => {
    touchStart = event.touches.length === 1 ? event.touches[0] : undefined;
  }, { passive: true });
  photo.addEventListener("touchend", (event) => {
    if (!touchStart) return;
    const point = event.changedTouches[0];
    const delta = point.clientX - touchStart.clientX;
    if (Math.abs(delta) > 48 && Math.abs(delta) > Math.abs(point.clientY - touchStart.clientY)) {
      show(current + (delta < 0 ? 1 : -1));
    }
    touchStart = undefined;
  });
  photo.addEventListener("touchcancel", () => { touchStart = undefined; });
  fullscreen.hidden = !document.fullscreenEnabled || !stage.requestFullscreen;
  fullscreen.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement === stage) await document.exitFullscreen();
      else await stage.requestFullscreen();
    } catch {
      status.textContent = "Pełny ekran jest niedostępny.";
    }
  });
  document.addEventListener("fullscreenchange", () => {
    fullscreen.textContent = document.fullscreenElement === stage ? "Zakończ pełny ekran" : "Pełny ekran";
  });
  dialog.addEventListener("close", async () => {
    if (document.fullscreenElement === stage) await document.exitFullscreen().catch(() => {});
    document.documentElement.classList.remove("viewer-open");
    touchStart = undefined;
    opener?.focus();
  });
}
