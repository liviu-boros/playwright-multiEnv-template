import { Page, Locator } from "@playwright/test";

export class IkeaProductDetailPage {
  private readonly page: Page;
  public readonly titleHeading: Locator;
  public readonly addToCartButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.titleHeading = page.locator('.pip-header-section h1, [data-testid="pip-header"] h1, h1').first();
    this.addToCartButton = page.locator('button.pipf-btn--emphasised, button[class*="btn--emphasised"]').first();
  }

  async navigateToProduct(productId: string): Promise<void> {
    await this.page.goto(`p/${productId}/`);
  }

  async clickAddToCart(): Promise<void> {
    await this.addToCartButton.waitFor({ state: "visible", timeout: 8000 });
    // Register the response listener before clicking to avoid race conditions
    const responsePromise = this.page.waitForResponse(
      (resp) => resp.url().includes("/cart") && resp.status() === 200,
      { timeout: 15000 }
    ).catch(() => null);

    await this.addToCartButton.click();
    await responsePromise;
  }

  async getProductTitle(): Promise<string> {
    await this.titleHeading.waitFor({ state: "visible", timeout: 8000 });
    const text = await this.titleHeading.textContent();
    return text || "";
  }
}
