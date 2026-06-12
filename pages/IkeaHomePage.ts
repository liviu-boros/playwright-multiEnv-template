import { Page, Locator } from "@playwright/test";
import { SearchComponent } from "@components/SearchComponent";

export class IkeaHomePage {
  private readonly page: Page;
  public readonly search: SearchComponent;
  public readonly htmlElement: Locator;

  constructor(page: Page) {
    this.page = page;
    this.search = new SearchComponent(page);
    this.htmlElement = page.locator("html");
  }

  async navigate(): Promise<void> {
    await this.page.goto("");
  }

  async getLanguage(): Promise<string> {
    const lang = await this.htmlElement.getAttribute("lang");
    return lang || "";
  }
}
