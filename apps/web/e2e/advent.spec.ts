import { expect, test } from "@playwright/test";

test.use({ timezoneId: "Europe/Paris" });

test("le calendrier de l'Avent est accessible via l'URL directe", async ({
  page,
}) => {
  await page.goto("/advent");
  await expect(
    page.getByRole("heading", { name: "CALENDRIER DE L'AVENT" }),
  ).toBeVisible();
  await expect(page.locator(".advent-door")).toHaveCount(24);
  await expect(page.locator(".advent-door").nth(0)).toBeEnabled();
  await expect(page.locator(".advent-door").nth(1)).toBeDisabled();
});
