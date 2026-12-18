import { getTestData } from './excelReader';

async function globalSetup() {
  const purchases = await getTestData('Purchases');
  process.env.PURCHASES_DATA = JSON.stringify(purchases);
}

export default globalSetup;