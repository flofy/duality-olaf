import { expect, test } from "@playwright/test";

test.use({ timezoneId: "Europe/Paris" });

test("le calendrier de l'Avent est accessible le 1er décembre", async ({
  page,
}) => {
  await page.clock.install({
    time: new Date("2026-12-01T12:00:00+01:00"),
  });

  await page.goto("/advent");
  await expect(
    page.getByRole("heading", { name: "LA MAGIE DE L'HIVER" }),
  ).toBeVisible();
  await expect(page.locator(".advent-door")).toHaveCount(24);
  await expect(page.locator(".advent-door").nth(0)).toBeEnabled();
  await expect(page.locator(".advent-door").nth(1)).toBeDisabled();
});
