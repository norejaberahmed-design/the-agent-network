import { expect, test } from "@playwright/test";

test("Arabic digital twin landing page explains the product and links to sign-in", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /نسختك الرقمية/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "دخول المالك" })).toHaveAttribute("href", "/sign-in");
});
