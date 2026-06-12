import { test, expect } from "@playwright/test";
import { IkeaHomePage } from "@pages/IkeaHomePage";
import { IkeaSearchResultsPage } from "@pages/IkeaSearchResultsPage";

test("Can search for a product and view results", async ({ page }) => {
  const homePage = new IkeaHomePage(page);
  const searchResultsPage = new IkeaSearchResultsPage(page);

  await homePage.navigate();
  await homePage.search.searchFor("BILLY");

  // Verify that the first product title in search results contains "BILLY" (case-insensitive)
  const firstTitle = await searchResultsPage.productCard.getFirstTitle();
  console.log(`Found search result: ${firstTitle}`);
  expect(firstTitle.toLowerCase()).toContain("billy");
});
