import { Page, Locator } from "@playwright/test";
import { ProductCard } from "@components/ProductCard";

export class IkeaSearchResultsPage {
  private readonly page: Page;
  public readonly productCard: ProductCard;

  constructor(page: Page) {
    this.page = page;
    this.productCard = new ProductCard(page);
  }
}
