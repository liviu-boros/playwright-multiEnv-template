import { Page, Locator } from "@playwright/test";

export class IkeaCartPage {
  private readonly page: Page;
  public readonly emptyCartContainer: Locator;
  public readonly cartProductLinks: Locator;
  public readonly removeItemButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emptyCartContainer = page.locator('div[class*="emptyCartContainer"]');
    this.cartProductLinks = page.locator('a[class*="_productNameLink_"], a.cart-ingka-link--subtle');
    this.removeItemButton = page.locator(
      'button[class*="remove" i], ' +
      'button[class*="delete" i], ' +
      'button[aria-label*="remove" i], ' +
      'button[aria-label*="delete" i], ' +
      'button[aria-label*="löschen" i], ' +
      'button[aria-label*="entfernen" i], ' +
      'button[aria-label*="eliminar" i]'
    ).first();
  }

  async navigate(): Promise<void> {
    await this.page.goto("shoppingcart/");
  }

  async isCartEmpty(): Promise<boolean> {
    try {
      await this.emptyCartContainer.waitFor({ state: "visible", timeout: 12000 });
      return true;
    } catch {
      return false;
    }
  }

  async clearCart(): Promise<void> {
    // Wait for the cart to settle: either empty container or remove button visible
    await Promise.race([
      this.emptyCartContainer.waitFor({ state: "visible", timeout: 15000 }),
      this.removeItemButton.waitFor({ state: "visible", timeout: 15000 }),
    ]).catch(() => {});

    let attempts = 0;
    while (await this.removeItemButton.isVisible() && attempts < 10) {
      await this.removeItemButton.click();
      // Wait for item removal: either empty cart appears or button disappears
      await Promise.race([
        this.emptyCartContainer.waitFor({ state: "visible", timeout: 8000 }),
        this.removeItemButton.waitFor({ state: "hidden", timeout: 8000 }),
      ]).catch(() => {});
      attempts++;
    }
  }

  async getCartProductCount(): Promise<number> {
    await Promise.race([
      this.emptyCartContainer.waitFor({ state: "visible", timeout: 10000 }),
      this.cartProductLinks.first().waitFor({ state: "visible", timeout: 10000 }),
    ]).catch(() => {});
    return this.cartProductLinks.count();
  }

  async getFirstCartProductName(): Promise<string> {
    if (await this.getCartProductCount() > 0) {
      const text = await this.cartProductLinks.first().textContent();
      return text || "";
    }
    return "";
  }
}

