import { Page, Locator } from "@playwright/test";

export class SearchComponent {
  private readonly page: Page;
  public readonly searchInput: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.locator("#ikea-search-input");
  }

  async searchFor(query: string): Promise<void> {
    await this.searchInput.waitFor({ state: "visible", timeout: 10000 });
    await this.searchInput.fill(query);
    await this.searchInput.press("Enter");
  }
}
