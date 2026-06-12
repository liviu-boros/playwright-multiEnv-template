import { Page, Locator } from "@playwright/test";

export class ProductCard {
  private readonly page: Page;
  public readonly container: Locator;
  public readonly firstTitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.container = page.locator('[data-testid="plp-product-card"]');
    this.firstTitle = this.container.first().locator('.plp-price-module__product-name');
  }

  async getFirstTitle(): Promise<string> {
    await this.firstTitle.waitFor({ state: "visible", timeout: 10000 });
    const text = await this.firstTitle.textContent();
    return text || "";
  }

  async clickFirstProduct(): Promise<void> {
    await this.firstTitle.waitFor({ state: "visible", timeout: 12000 });
    await this.firstTitle.click();
  }
}
