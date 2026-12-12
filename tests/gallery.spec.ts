import { expect, test } from "@playwright/test";

test("Warsaw opens the exact photo, advances in order, and restores focus", async ({ page }) => {
  await page.goto("./html/warsaw.html");
  const thumbnails = page.locator(".gallery-item");
  const trigger = thumbnails.nth(4);
  const next = thumbnails.nth(5);
  const viewer = page.getByRole("dialog");
  const photo = viewer.locator("img");
  await trigger.click();
  await expect(viewer).toBeVisible();
  await expect(photo).toHaveAttribute("src", (await trigger.getAttribute("data-view"))!);
  await expect(photo).toHaveAttribute("alt", (await trigger.locator("img").getAttribute("alt"))!);
  await page.keyboard.press("ArrowRight");
  await expect(photo).toHaveAttribute("src", (await next.getAttribute("data-view"))!);
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("gallery supports buttons, wraps, and exits by closing", async ({ page }) => {
  await page.goto("./html/marbella.html");
  const thumbnails = page.locator(".gallery-item");
  const viewer = page.getByRole("dialog");
  await thumbnails.first().click();
  await viewer.getByRole("button", { name: "Poprzednie zdjęcie" }).click();
  await expect(viewer.locator("img")).toHaveAttribute("src", (await thumbnails.last().getAttribute("data-view"))!);
  await viewer.getByRole("button", { name: "Następne zdjęcie" }).click();
  await expect(viewer.locator("img")).toHaveAttribute("src", (await thumbnails.first().getAttribute("data-view"))!);
  await viewer.getByRole("button", { name: "Zamknij" }).click();
  await expect(thumbnails.first()).toBeFocused();
});

test("phone gallery opens by choice and accepts horizontal swipes", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    await page.goto("http://127.0.0.1:4321/JDP/html/warsaw.html");
    const viewer = page.getByRole("dialog");
    await expect(viewer).toBeHidden();
    const thumbnails = page.locator(".gallery-item");
    await thumbnails.first().tap();
    const photo = viewer.locator("img");
    await photo.evaluate((image) => {
      const start = new Touch({ identifier: 1, target: image, clientX: 190, clientY: 210 });
      const end = new Touch({ identifier: 1, target: image, clientX: 90, clientY: 212 });
      image.dispatchEvent(new TouchEvent("touchstart", { touches: [start] }));
      image.dispatchEvent(new TouchEvent("touchend", { changedTouches: [end] }));
    });
    await expect(photo).toHaveAttribute("src", (await thumbnails.nth(1).getAttribute("data-view"))!);
  } finally {
    await page.close();
  }
});

test("gallery can enter fullscreen and returns focus on close", async ({ page }) => {
  await page.goto("./html/warsaw.html");
  const thumbnail = page.locator(".gallery-item").first();
  await thumbnail.click();
  const viewer = page.getByRole("dialog");
  const fullscreen = viewer.getByRole("button", { name: "Pełny ekran", exact: true });
  await expect(fullscreen).toBeVisible();
  await fullscreen.click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.className)).toBe("lightbox-layout");
  await viewer.getByRole("button", { name: "Zamknij" }).click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBe(null);
  await expect(thumbnail).toBeFocused();
});
