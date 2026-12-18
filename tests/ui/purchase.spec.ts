import { test, expect } from '@playwright/test';
import { ExcelRow } from '../../utils/excelReader';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckOutPage';

// Lectura síncrona desde lo cargado en globalSetup
const purchaseCases: ExcelRow[] = JSON.parse(process.env.PURCHASES_DATA || '[]');

test.describe('Purchases Suite', async () => {
  
  for (const data of purchaseCases) {
    // Convierte "smoke e2e" en ['@smoke', '@e2e'] para Playwright
    const tags = data.Mark
    .split(/\s+/)
    .filter(Boolean)
    .map((tag) => (tag.startsWith('@') ? tag : `@${tag}`));

    //Cada test corresponde a cada línea del excel
    test(
      `${data.TestCase} - ${data.Description}`,
      { tag: tags },
      async ({ page }) => {
        const items = data.Items.split(',').map((i) => i.trim()).filter(Boolean);
        
        // Validación previa de datos del Excel (fail-fast)
        expect(items.length, `Verificar que ${data.TestCase} tenga al menos 1 producto en Items`).toBeGreaterThan(0);
        
        const loginPage = new LoginPage(page);
        const inventoryPage = new InventoryPage(page);
        const cartPage = new CartPage(page);
        const checkoutPage = new CheckoutPage(page);

        // 1. Login con los datos de la fila del Excel
        await page.goto('/');
        await loginPage.login(data.Username, data.Password);

        // 2. Agregar productos y validar cantidad en el badge del carrito
        await inventoryPage.addProductsByNames(items);
        expect(await inventoryPage.getItemsQuantityInCart()).toBe(items.length);

        // 3. Ir al carrito, validar los nombres de los productos y avanzar al checkout
        await inventoryPage.cartLink.click();
        const actualCartItems = await cartPage.getCartItemNames();
        expect(actualCartItems).toEqual(items);
        await cartPage.proceedToCheckout();

        // 4. Completar información de envío desde el Excel y finalizar la orden
        await checkoutPage.fillShippingInformation(
          data.FirstName,
          data.LastName,
          data.PostalCode
        );
        await checkoutPage.finishOrder();

        // 5. Validar mensaje de confirmación final
        await expect(checkoutPage.completeHeader).toHaveText(
          'Thank you for your order!'
        );

      }
    );
  }
});