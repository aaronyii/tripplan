import { test, expect } from "@playwright/test";

test("private pages require a session", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Sign in to TripPlan" })).toBeVisible();
  await page.getByText("Create an account").click();
  await expect(page.getByLabel("Display name")).toBeVisible();
  if (!process.env.SITE_URL) await expect(page.getByLabel("Email")).toBeDisabled();
});

if (process.env.ISOLATED_AUTH === "true" && process.env.NEXT_PUBLIC_SUPABASE_URL === "http://127.0.0.1:54321") {
  test("registration, confirmation, private dashboard and sign-out", async ({ page, request, baseURL }) => {
    test.setTimeout(60000);
    const email = "traveler@example.test";
    const password = crypto.randomUUID();
    await page.setViewportSize({ width: 375, height: 850 });
    await page.goto("/?register=1");
    await page.getByLabel("Display name").fill("Scout");
    const credentials = async () => {
      await page.getByLabel("Email").fill(email);
      await page.getByLabel("Password").fill(password);
    };
    await credentials();
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByText(/Check your inbox/)).toBeVisible();
    const login = async () => {
      await credentials();
      await page.getByRole("button", { name: "Sign in" }).click();
    };
    await login();
    await expect(page.getByText(/Sign-in failed/)).toBeVisible();

    // Open only the disposable stack's confirmation URL. Never print tokens.
    const inbox = "http://127.0.0.1:54324/api/v1";
    const messages = await (await request.get(inbox + "/messages")).json();
    const mail = await (await request.get(inbox + "/message/" + messages.messages[0].ID)).json();
    const link = mail.HTML.match(/href="([^"]+verify[^"]+)"/)?.[1].replaceAll("&amp;", "&");
    if (!link || !/^http:\/\/(localhost|127\.0\.0\.1):54321\/auth\/v1\/verify\?/.test(link))
      throw new Error("Expected a local confirmation link");
    const confirmed = await request.get(link, { maxRedirects: 0 });
    const location = new URL(confirmed.headers().location);
    if (location.origin !== baseURL || !location.searchParams.has("code")) throw new Error("Confirmation failed");
    await page.goto(location.href);
    await expect(page.getByText("Where to next?")).toBeVisible();
    await expect(page.getByText("Profile · Scout")).toBeVisible();
    await page.getByText("Profile · Scout").click();
    await page.getByLabel("Display name").fill("River");
    await page.getByRole("button", { name: "Save name" }).click();
    await expect(page.getByText("Profile · River")).toBeVisible();
    await page.locator("summary").filter({ hasText: "Create trip" }).click();
    await page.getByLabel("Trip name").fill("Winter break");
    await page.getByLabel("Primary destination").fill("Kyoto");
    await page.getByLabel("Start date").fill("2001-01-01");
    await page.getByLabel("End date").fill("2001-01-03");
    await page.getByRole("button", { name: "Save trip" }).click();
    await expect(page.getByRole("article")).toContainText("Winter break");
    await expect(page.getByRole("article")).toContainText("host · active");
    await expect(page.getByRole("link", { name: "Past" })).toHaveAttribute("aria-current", "page");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByLabel("Email")).toBeVisible();
    await login();
    await expect(page.getByText("Where to next?")).toBeVisible();
    await page.getByRole("link", { name: "Past" }).click();
    await expect(page.getByText("Kyoto")).toBeVisible();
    await page.locator("summary").filter({ hasText: "Create trip" }).click();
    await page.getByLabel("Trip name").fill("New journey");
    await page.getByLabel("Primary destination").fill("Seoul");
    await page.getByLabel("Start date").fill("2099-04-06");
    await page.getByLabel("End date").fill("2099-04-06");
    await page.getByRole("button", { name: "Save trip" }).click();
    await expect(page.getByRole("article")).toContainText("Seoul");
    await expect(page.getByRole("link", { name: "Active" })).toHaveAttribute("aria-current", "page");
  });

  test("Google starts a PKCE flow without contacting Google", async ({ page, baseURL }) => {
    let valid = false;
    await page.route("http://127.0.0.1:54321/auth/v1/authorize**", async route => {
      const params = new URL(route.request().url()).searchParams;
      valid = params.get("provider") === "google" && !!params.get("code_challenge") &&
        params.get("redirect_to") === baseURL + "/auth/callback";
      await route.fulfill({ body: "Mock Google consent" });
    });
    await page.goto("/");
    await page.getByRole("button", { name: "Continue with Google" }).click();
    await expect.poll(() => valid).toBe(true);
  });
}
