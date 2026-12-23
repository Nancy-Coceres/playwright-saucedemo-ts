import { Page, TestInfo } from '@playwright/test';
import { ExcelRow } from './excelReader';
import * as allure from 'allure-js-commons';

/**
 * Evalúa si el campo Screenshots de la planilla indica que se deben tomar capturas.
 * Acepta: "sí", "si", "yes", "y", "true", "1" (sin importar mayúsculas o espacios).
 */
export function shouldTakeScreenshot(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (value === null || value === undefined) return false;

  const normalized = String(value)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, ''); // Quita tildes ("sí" -> "si")

  return ['si', 'yes', 'y', 'true', '1'].includes(normalized);
}

/**
 * Toma una captura de pantalla y la adjunta al reporte de Allure
 * únicamente si `takeScreenshot` es true.
 */
export async function attachScreenshotIfEnabled(
  page: Page,
  testInfo: TestInfo,
  stepName: string,
  takeScreenshot: boolean
): Promise<void> {
  if (!takeScreenshot) return;

  const screenshotBuffer = await page.screenshot({ fullPage: false });
  await testInfo.attach(stepName, {
    body: screenshotBuffer,
    contentType: 'image/png',
  });
}

/**
 * Adjunta datos del test indicados en la fila del excel a sección Parameters del reporte Allure
*/
export async function attachTestParameters(
  row: ExcelRow,
): Promise<void> {
  // Agrega cada columna de la planilla a la sección "Parameters" de Allure
  for (const [key, value] of Object.entries(row)) {
    await allure.parameter(key, String(value ?? ''));
  }
}
