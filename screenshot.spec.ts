import { test, expect } from '@playwright/test';

test('capture dashboard and debts', async ({ page }) => {
  // Go to home (dashboard)
  await page.goto('http://localhost:3000/');
  await page.waitForTimeout(2000); // Wait for animations/load
  await page.screenshot({ path: 'screenshots/dashboard-desktop.png', fullPage: true });

  // Mobile dashboard
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: 'screenshots/dashboard-mobile.png', fullPage: true });

  // Go to debts
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('http://localhost:3000/dividas');
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'screenshots/debts-desktop.png', fullPage: true });

  // Mobile debts
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: 'screenshots/debts-mobile.png', fullPage: true });
});
