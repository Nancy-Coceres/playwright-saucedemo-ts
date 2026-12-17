import { type Locator, type Page } from '@playwright/test';

export class ProducstPage {
  readonly page: Page;
  readonly titulos: Locator;
  readonly precios: Locator;
  readonly addToCartButtons: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    // Usamos getByTestId porque configuramos testIdAttribute: 'data-test' en playwright.config.ts
    this.titulos = page.getByTestId('inventory-item-name');
    this.precios = page.getByTestId('inventory-item-price');
    this.addToCartButtons = page.locator("button[data-test*='add-to-cart']");
    this.errorMessage = page.getByTestId('error');
  }
}