import { Page, Locator, expect } from '@playwright/test';

export class InventoryPage {
  readonly page: Page;
  readonly inventoryItems: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.inventoryItems = page.locator('.inventory_item');
    this.cartBadge = page.getByTestId('shopping-cart-badge'); //numerito con cantidad de items en el carrito
    this.cartLink = page.locator('.shopping_cart_link');
  }

  /**
   * Recorre la lista de nombres de productos recibidos, ubica su tarjeta
   * y hace clic en el botón "Add to cart" correspondiente.
   */
  async addProductsByNames(productNames: string[]): Promise<void> {
    for (const productName of productNames) {
      const productCard = this.inventoryItems.filter({ hasText: productName });

      // Falla con mensaje claro si el nombre de producto indicado no existe en pantalla
      await expect(productCard, `Verificar que el producto "${productName}" esté disponible en inventario`).toHaveCount(1);

      const addButton = productCard.locator("button[data-test*='add-to-cart']");
      await addButton.click();
    }
  }

  async getItemsQuantityInCart(): Promise<number> {
    // En SauceDemo, si el carrito tiene 0 items el badge no existe en el DOM
    if (!(await this.cartBadge.isVisible())) {
      return 0;
    }

    const badgeText = await this.cartBadge.textContent();
    return Number(badgeText ?? 0);
  }
  
  async goToCart(): Promise<void> {
    await this.cartLink.click();
  }
}