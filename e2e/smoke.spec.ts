import { test, expect } from "@playwright/test";

test("redirects unauthenticated users to login", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/.*auth\/login.*/);
});

test("login page is accessible", async ({ page }) => {
  const response = await page.goto("/auth/login");
  expect(response?.status()).toBe(200);
});

test("health check returns ok", async ({ page }) => {
  // Next.js standalone health is implicitly the homepage responding
  const response = await page.goto("/");
  expect(response?.status()).toBeLessThan(500);
});
