import { getTestData } from './excelReader';
import { writeAllureEnvironment } from './allureEnv';

async function globalSetup() {
  const purchases = await getTestData('Purchases');
  process.env.PURCHASES_DATA = JSON.stringify(purchases);

  const loginRows = await getTestData('Login');
  process.env.LOGIN_DATA = JSON.stringify(loginRows);

  writeAllureEnvironment();
}

export default globalSetup;