import { test, expect } from '@playwright/test';
import { getTestData } from '../../utils/excelReader';

test.describe('Purchases Suite', async () => {
  // 1. Filtra por funcionalidad (hoja "Purchases")
  const purchaseCases = await getTestData('Purchases');

  for (const data of purchaseCases) {
    // Convierte "smoke e2e" en ['@smoke', '@e2e'] para Playwright
    const tags = data.Mark
    .split(/\s+/)
    .filter(Boolean)
    .map((tag) => (tag.startsWith('@') ? tag : `@${tag}`));

    test(
      `${data.TestCase} - ${data.Description}`,
      { tag: tags },
      async ({ page }) => {
        const items = data.Items.split(',').map((i) => i.trim()).filter(Boolean);
        // ... lógica del test usando items, data.FirstName, data.LastName, data.PostalCode
      }
    );
  }
});