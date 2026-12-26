import { expect, test } from "@playwright/test";

for (const width of [320, 768, 1440]) {
  test(`foundation at ${width}px`, async ({ page, baseURL }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", route => {
      if (new URL(route.request().url()).origin === baseURL) return route.continue();
      errors.push("Unexpected external request");
      return route.abort();
    });
    await page.setViewportSize({ width, height: 840 });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText("One shared plan.");
    const picker = page.getByLabel("Theme");
    await page.keyboard.press("Tab");
    await expect(picker).toBeFocused();
    for (const [value, color] of [
      ["system", "rgb(16, 27, 23)"],
      ["light", "rgb(245, 247, 242)"],
      ["dark", "rgb(16, 27, 23)"],
    ]) {
      await picker.selectOption(value);
      await expect(page.locator("body")).toHaveCSS("background-color", color);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    expect(errors).toEqual([]);
  });
}
