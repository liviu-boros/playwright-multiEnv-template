import { test, expect } from "@playwright/test";
import { IkeaHomePage } from "@pages/IkeaHomePage";

test("Home Page loads successfully and matches language", async ({ page }) => {
  const homePage = new IkeaHomePage(page);
  await homePage.navigate();
  
  // Verify search input is visible
  await expect(homePage.search.searchInput).toBeVisible();

  // Verify language matches the target locale/language prefix
  const lang = await homePage.getLanguage();
  console.log(`Home page language: ${lang}`);
  const configuredLocale = test.info().project.use.locale as string;
  const expectedLangPrefix = configuredLocale.split("-")[0]; // "en-US" → "en"
  expect(lang.toLowerCase()).toContain(expectedLangPrefix.toLowerCase());
});
