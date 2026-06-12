import { test, expect } from "@playwright/test";
import { IkeaHomePage } from "@pages/IkeaHomePage";
import { IkeaSearchResultsPage } from "@pages/IkeaSearchResultsPage";
import { IkeaProductDetailPage } from "@pages/IkeaProductDetailPage";
import { IkeaCartPage } from "@pages/IkeaCartPage";

test("Can add a product to the cart and view it in shopping bag", async ({ page }) => {
  const homePage = new IkeaHomePage(page);
  const searchResultsPage = new IkeaSearchResultsPage(page);
  const pdp = new IkeaProductDetailPage(page);
  const cartPage = new IkeaCartPage(page);

  // 1. Navigate to cart first and clear it to start clean
  await cartPage.navigate();
  await cartPage.clearCart();

  // 2. Navigate and search
  await homePage.navigate();
  await homePage.search.searchFor("FRAKTA");

  // 3. Click search result product title
  await searchResultsPage.productCard.clickFirstProduct();

  // 4. Add to cart on PDP
  await pdp.clickAddToCart();

  // 5. Navigate to cart page
  await cartPage.navigate();

  // 6. Assert cart status and item presence
  await expect(cartPage.emptyCartContainer).not.toBeVisible();
  
  const cartCount = await cartPage.getCartProductCount();
  console.log(`Cart items count: ${cartCount}`);
  expect(cartCount).toBeGreaterThan(0);

  const cartItemName = await cartPage.getFirstCartProductName();
  console.log(`First item in shopping bag: ${cartItemName}`);
  expect(cartItemName.toLowerCase()).toContain("frakta");
});
