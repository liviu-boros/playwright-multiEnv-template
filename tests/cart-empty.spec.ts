import { test, expect } from "@playwright/test";
import { IkeaCartPage } from "@pages/IkeaCartPage";

test("Shopping cart is empty by default", async ({ page }) => {
  const cartPage = new IkeaCartPage(page);
  await cartPage.navigate();

  // Clear the cart if there are leftover items from previous tests
  await cartPage.clearCart();

  // Verify that the empty cart container is visible
  const isEmpty = await cartPage.isCartEmpty();
  console.log(`Is cart empty? ${isEmpty}`);
  expect(isEmpty).toBe(true);
  await expect(cartPage.emptyCartContainer).toBeVisible({ timeout: 12000 });
});
