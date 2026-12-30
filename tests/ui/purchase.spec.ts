import { test, expect } from '@playwright/test';
import { shouldTakeScreenshot, attachScreenshotIfEnabled, attachTestParameters } from '../../utils/allureHelper';
import { ExcelRow } from '../../utils/excelReader';
import { parseBooleanFlag, parseTags } from '../../utils/helpers';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckOutPage';

// Lectura síncrona desde lo cargado en globalSetup
const purchaseCases: ExcelRow[] = JSON.parse(process.env.PURCHASES_DATA || '[]');

test.describe('Purchases Suite', () => {
  
  for (const data of purchaseCases) {
    // Convierte "smoke e2e" en ['@smoke', '@e2e'] para Playwright
    const tags = parseTags(data.Mark);

    //Cada test corresponde a cada línea del excel
    test(
      `${data.TestCase} - ${data.Description}`,
      { tag: tags },
      async ({ page }, testInfo) => {
        attachTestParameters(data);
        const items = data.Items.split(',').map((i) => i.trim()).filter(Boolean);
        const takeScreenshots = parseBooleanFlag(data.Screenshots);
        const checkA11y = parseBooleanFlag(data.A11y);
        
        // Validación previa de datos del Excel (fail-fast)
        expect(items.length, `Verificar que ${data.TestCase} tenga al menos 1 producto en Items`).toBeGreaterThan(0);
        
        const loginPage = new LoginPage(page);
        const inventoryPage = new InventoryPage(page);
        const cartPage = new CartPage(page);
        const checkoutPage = new CheckoutPage(page);

        // 1. Login con los datos de la fila del Excel
        await test.step('1.Iniciar sesión en la aplicación', async()=>{
          await page.goto('/');
          await loginPage.login(data.Username, data.Password);
          await attachScreenshotIfEnabled(page, testInfo, '01 - Login exitoso', takeScreenshots);
        })
        
        // 2. Agregar productos y validar cantidad en el badge del carrito
        await test.step('2.Seleccionar productos y validar cantidad en badge del carrito', async() => {
          await inventoryPage.addProductsByNames(items);
          expect(await inventoryPage.getItemsQuantityInCart()).toBe(items.length);
          await attachScreenshotIfEnabled(page, testInfo, '02 - Producto agregado al carrito', takeScreenshots);
        })
        
        // 3. Ir al carrito, validar los nombres de los productos y avanzar al checkout
        await test.step('3. Revisar carrito y avanzar al checkout', async() => {
          await inventoryPage.cartLink.click();
          const actualCartItems = await cartPage.getCartItemNames();
          expect(actualCartItems).toEqual(items);
          await cartPage.proceedToCheckout();
          await attachScreenshotIfEnabled(page, testInfo, '03 - Vista de checkout', takeScreenshots);
        })

        // 4. Completar información de envío desde el Excel y finalizar la orden
        await test.step('4. Completar datos de envío y confirmar compra', async() => {
          await checkoutPage.fillShippingInformation(
            data.FirstName,
            data.LastName,
            data.PostalCode
          );
          await checkoutPage.finishOrder();  
          await expect(checkoutPage.completeHeader).toHaveText(
            'Thank you for your order!'
          );

          await attachScreenshotIfEnabled(page, testInfo, '04 - Confirmación de orden', takeScreenshots);
        })
      }
    );
  }
});