import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Keep tests off paid third-party lookups: with no nearby places the section simply shows nothing.
test.beforeEach(({ page }) => page.route("**/hotels/*/nearby", (route) => route.fulfill({ json: { places: [], attribution: null } })));
import { firstHotel } from "./helpers";

// Automated WCAG 2.1 A/AA checks. They catch about a third of real problems (labels, contrast, roles);
// keyboard and screen-reader checks still need a person.
const check = async (page: import("@playwright/test").Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .exclude("iframe") // the Google map
    .analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
};

test("home page", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await check(page);
});

test("hotel list", async ({ page }) => {
  await page.goto("/hotels");
  await page.waitForLoadState("networkidle");
  await check(page);
});

test("hotel page", async ({ page, request }) => {
  const hotel = await firstHotel(request);
  await page.goto(`/hotels/${hotel._id}`);
  await page.waitForLoadState("networkidle");
  await check(page);
});

test("sign in", async ({ page }) => {
  await page.goto("/signin");
  await check(page);
});

test("the date picker works from the keyboard", async ({ page, request }) => {
  const hotel = await firstHotel(request);
  await page.goto(`/hotels/${hotel._id}`);
  const checkIn = page.getByRole("button", { name: /^Check-in/ }).first();
  await checkIn.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
