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
  await expect(photo).toHaveAttribute("src", new URL((await trigger.getAttribute("href"))!, page.url()).href);
  await page.keyboard.press("ArrowRight");
  await expect(photo).toHaveAttribute("src", new URL((await next.getAttribute("href"))!, page.url()).href);
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(trigger).toBeFocused();
});
