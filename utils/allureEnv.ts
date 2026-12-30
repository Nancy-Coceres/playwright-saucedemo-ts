import fs from 'fs';
import path from 'path';

export function writeAllureEnvironment() {
  const resultsDir = path.resolve(process.cwd(), 'allure-results');

  // Crea la carpeta si todavía no existe
  if (!fs.existsSync(resultsDir)) {
    fs.mkdirSync(resultsDir, { recursive: true });
  }

  const now = new Date().toLocaleString('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const envContent = [
    `Execution_Date=${now}`,
    `Environment=${process.env.TEST_ENV || 'QA'}`,
    `Run_Source=${process.env.CI ? 'GitHub Actions' : 'Local'}`,
    `Node_Version=${process.version}`,
  ].join('\n');

  fs.writeFileSync(path.join(resultsDir, 'environment.properties'), envContent, 'utf-8');
}