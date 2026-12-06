import { expect, test } from "@playwright/test";

// Keep tests off paid third-party lookups: with no nearby places the section simply shows nothing.
test.beforeEach(({ page }) => page.route("**/hotels/*/nearby", (route) => route.fulfill({ json: { places: [], attribution: null } })));
import { firstHotel, stay } from "./helpers";

// The whole guest journey: hotel page with dates → choose a room → checkout as a guest → pay → confirmation.
// Creating the booking and the payment are stubbed at the network layer, so the test writes nothing.
test("a guest books a room without an account", async ({ page, request }) => {
  const hotel = await firstHotel(request);
  const { checkIn, checkOut } = stay();

  let bookingRequest: Record<string, unknown> | undefined;
  await page.route("**/bookings", async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    bookingRequest = route.request().postDataJSON().booking;
    await route.fulfill({
      status: 201,
      json: { booking: { _id: "e2e-booking-1", total_price: 1 }, payment: { key_id: "rzp_test_x", order_id: "order_e2e", amount: 100, currency: "INR" } },
    });
  });
  await page.route("**/payments/razorpay/verify", (route) => route.fulfill({ json: { status: "success" } }));
  await page.route("**/profile", (route) => route.fulfill({ status: 401, json: { error: "Not signed in" } }));
  // Razorpay Checkout stand-in: "pays" as soon as it opens.
  await page.route("https://checkout.razorpay.com/**", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `window.Razorpay = function (options) {
        this.on = function () {};
        this.open = function () { setTimeout(function () { options.handler({ razorpay_order_id: options.order_id, razorpay_payment_id: "pay_e2e", razorpay_signature: "sig" }); }, 50); };
      };`,
    })
  );

  await page.goto(`/hotels/${hotel._id}?check_in=${checkIn}&check_out=${checkOut}&guests=2`);
  await expect(page.getByRole("heading", { level: 1, name: hotel.name })).toBeVisible();

  // Pick a room from the Rooms tab; the booking form shows the server's price.
  await page.getByRole("tab", { name: "Rooms" }).click();
  await page.getByRole("tabpanel").getByRole("button", { name: "Reserve", exact: true }).first().click();
  const reserve = page.getByRole("button", { name: /^Reserve · ₹/ });
  await expect(reserve).toBeVisible();
  await reserve.click();

  // Checkout: review → guest details → payment.
  await expect(page).toHaveURL(/\/checkout$/);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("First Name *").fill("Asha");
  await page.getByLabel("Last Name *").fill("Rao");
  await page.getByLabel("Email Address *").fill("asha.rao@example.test");
  await page.getByLabel("Phone Number *").fill("9876543210");
  await page.getByRole("button", { name: "Continue to Payment" }).click();

  await page.getByRole("button", { name: /^Pay ₹/ }).click();
  await expect(page.getByText("Booking Confirmed!")).toBeVisible();

  expect(bookingRequest).toMatchObject({ hotel_id: hotel._id, check_in: checkIn, check_out: checkOut, guests: 2, guest_email: "asha.rao@example.test", payment_plan: "full" });
});

test("dates in the link carry from the hotel list to the room page", async ({ page, request }) => {
  const hotel = await firstHotel(request);
  const { checkIn, checkOut } = stay(60, 3);
  await page.goto(`/hotels/${hotel._id}?check_in=${checkIn}&check_out=${checkOut}&guests=2`);
  await page.getByRole("tab", { name: "Rooms" }).click();
  await page.getByRole("link", { name: /See photos and details/ }).first().click();
  await expect(page).toHaveURL(new RegExp(`check_in=${checkIn}.*check_out=${checkOut}`));
  await expect(page.getByText("3 nights", { exact: false }).first()).toBeVisible();
});
