import { expect, test } from "@playwright/test";

test.describe("route protection verification", () => {
  test("redirects protected routes to auth and keeps landing public", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/auth/);
    await expect(page.getByText("반갑습니다")).toBeVisible();
    await page.screenshot({ path: "test-results/protected-dashboard-redirect.png" });

    await page.goto("/payment");
    await expect(page).toHaveURL(/\/auth/);
    await expect(page.getByText("반갑습니다")).toBeVisible();
    await page.screenshot({ path: "test-results/protected-payment-redirect.png" });

    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        name: /지식 자산을 위한\s*가장 우아한 작업 공간/,
      }),
    ).toBeVisible();
    await page.screenshot({ path: "test-results/public-landing.png" });
  });
});
