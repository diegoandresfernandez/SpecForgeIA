import { test, expect } from "@playwright/test";

test("unauthenticated visit to /generator redirects to /sign-in", async ({ page }) => {
  await page.goto("/generator");
  await expect(page).toHaveURL(/sign-in/);
});

test("sign-in page renders email and password fields", async ({ page }) => {
  await page.goto("/sign-in");
  await expect(page.getByRole("textbox", { name: /email/i })).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
});
