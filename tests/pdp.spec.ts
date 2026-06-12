import { test, expect } from "@playwright/test";
import { IkeaHomePage } from "@pages/IkeaHomePage";
import { IkeaSearchResultsPage } from "@pages/IkeaSearchResultsPage";
import { IkeaProductDetailPage } from "@pages/IkeaProductDetailPage";

test("Can navigate to product page and check title", async ({ page }) => {
  const homePage = new IkeaHomePage(page);
  const searchResultsPage = new IkeaSearchResultsPage(page);
  const pdp = new IkeaProductDetailPage(page);

  // Navigate to home page and search for FRAKTA
  await homePage.navigate();
  await homePage.search.searchFor("FRAKTA");

  // Click on the first search result product title
  await searchResultsPage.productCard.clickFirstProduct();

  // Verify the product page title contains "frakta"
  const title = await pdp.getProductTitle();
  console.log(`Product page title check: ${title}`);
  expect(title.toLowerCase()).toContain("frakta");
});
