import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { attachScreenshotIfEnabled, attachTestParameters } from '../../utils/allureHelper';
import { ExcelRow } from '../../utils/excelReader';
import { parseBooleanFlag, parseTags } from '../../utils/helpers';

const loginCases: ExcelRow[] = JSON.parse(process.env.LOGIN_DATA || '[]');

test.describe('Authentication - SauceDemo Login', () => {

  let loginPage: LoginPage;
  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await page.goto('/');
  });
  
  for (const data of loginCases) {
    const tags = parseTags(data.Mark);
    
    //Cada test corresponde a cada línea del excel
    test(
      `${data.TestCase} - ${data.Description}`,
      { tag: tags },
      async ({ page }, testInfo) => {
        attachTestParameters(data);

        if (!data.Username || !data.Password) {
          throw new Error(`Falta informar usuario y password en planilla de datos caso ${data.TestCase}`);
        }

        const takeScreenshots = parseBooleanFlag(data.Screenshots);
        const checkA11y = parseBooleanFlag(data.A11y);
        const isSuccessful = parseBooleanFlag(data.Successful);
        
        // 1. Login con los datos de la fila del Excel
        await test.step('1.Iniciar sesión en la aplicación', async()=>{
          await loginPage.login(data.Username, data.Password);
        })

        if (isSuccessful){
          // 2. Validar login exitoso
          await expect(page).toHaveURL(/.*inventory\.html/);
          await expect(page.getByTestId('title')).toHaveText('Products');
          await attachScreenshotIfEnabled(page, testInfo, 'Login exitoso', takeScreenshots);

        } else {
          // 2. Validar error esperado
          await expect(loginPage.errorMessage).toBeVisible();

          if (data.ExpectedResult) {
            await expect(loginPage.errorMessage).toContainText(data.ExpectedResult);
          }
         
          await attachScreenshotIfEnabled(page, testInfo, 'Login fallido', takeScreenshots);
        }
        
      }
    );
  }
});
