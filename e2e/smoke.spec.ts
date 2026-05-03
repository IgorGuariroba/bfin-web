import { test, expect } from "@playwright/test";

test("unauthenticated root redirects to auth0 tenant", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveURL(/auth0\.com\/authorize/);
});

test("login route issues redirect to auth0 authorize", async ({ request }) => {
  const response = await request.get("/auth/login", { maxRedirects: 0 });
  expect([302, 307]).toContain(response.status());
  expect(response.headers()["location"] ?? "").toMatch(/auth0\.com\/authorize/);
});

test("health check returns non-server-error", async ({ page }) => {
  const response = await page.goto("/", { waitUntil: "domcontentloaded" });
  expect(response?.status() ?? 500).toBeLessThan(500);
});
