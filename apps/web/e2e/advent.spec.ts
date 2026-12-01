import { expect, test } from "@playwright/test";

test.use({ timezoneId: "Europe/Paris" });

test("le calendrier de l'Avent apparaît dès minuit en heure française", async ({
  page,
}) => {
  await page.clock.install({
    time: new Date("2026-12-01T00:30:00+01:00"),
  });

  await page.goto("/menu");
  const calendarButton = page.getByRole("button", {
    name: /CALENDRIER DE L'AVENT/,
  });
  await expect(calendarButton).toBeVisible();

  await calendarButton.click();
  await expect(
    page.getByRole("heading", { name: "CALENDRIER DE L'AVENT" }),
  ).toBeVisible();
  await expect(page.locator(".advent-door")).toHaveCount(24);
  await expect(page.locator(".advent-door").nth(0)).toBeEnabled();
  await expect(page.locator(".advent-door").nth(1)).toBeDisabled();
});
