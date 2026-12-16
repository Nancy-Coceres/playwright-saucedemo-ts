import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

const standardUser = process.env.STANDARD_USER;
const standardPassword = process.env.STANDARD_PASSWORD;
const lockedOutUser = process.env.LOCKED_OUT_USER;
const wrongPassword = process.env.WRONG_PASSWORD;

test.describe('Authentication - SauceDemo Login', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('should log in successfully with valid standard credentials', async ({ page }) => {
    if (!standardUser || !standardPassword) {
        throw new Error('Faltan STANDARD_USER o STANDARD_PASSWORD en .env');
    }
    await loginPage.login(standardUser, standardPassword);

    // Web-first assertions: auto-esperan y reintentan sin sleeps fijos
    await expect(page).toHaveURL(/.*inventory\.html/);
    await expect(page.getByTestId('title')).toHaveText('Products');
  });

  test('should display an error message for a locked out user', async () => {
    if (!lockedOutUser || !standardPassword) {
        throw new Error('Faltan LOCKED_OUT_USER o STANDARD_PASSWORD en .env');
    }
    await loginPage.login(lockedOutUser, standardPassword);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(
      'Sorry, this user has been locked out.'
    );
  });

  test('should display an error message when password is invalid', async () => {
    if (!standardUser || !wrongPassword) {
        throw new Error('Faltan STANDARD_USER o WRONG_PASSWORD en .env');
    }
    await loginPage.login(standardUser, wrongPassword);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(
      'Username and password do not match any user in this service'
    );
  });
});