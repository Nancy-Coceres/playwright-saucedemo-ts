import readXlsxFile from 'read-excel-file/node';
import path from 'path';

export interface ExcelRow {
  TestCase: string;
  Mark: string;
  Description: string;
  [key: string]: string; // Permite columnas específicas de cada hoja (Items, Username, FirstName, etc.)
}

export async function getTestData(
  sheetName: string,
  options?: { testCase?: string; mark?: string }
): Promise<ExcelRow[]> {
  const fullPath = path.resolve(process.cwd(), 'test_data/testData.xlsx');
  const sheets = await readXlsxFile(fullPath);

  const targetSheet = sheets.find(
    (s) => s.sheet.toLowerCase() === sheetName.toLowerCase()
  );

  if (!targetSheet) {
    throw new Error(`No se encontró la hoja "${sheetName}" en testData.xlsx`);
  }

  const rows = targetSheet.data;
  if (rows.length < 2) return [];

  // Fila 0 = cabeceras (TestCase, Mark, Description, ...)
  const headers = rows[0].map((cell) => String(cell ?? '').trim());

  // Mapea cada fila a un objeto { Cabecera: Valor }
  let records: ExcelRow[] = rows
    .slice(1)
    .filter((row) => row[0]) // Ignora filas vacías
    .map((row) => {
      const record: Record<string, string> = {};
      headers.forEach((header, index) => {
        record[header] = String(row[index] ?? '').trim();
      });
      return record as ExcelRow;
    });

  // Filtro opcional por ID de TestCase específico
  if (options?.testCase) {
    records = records.filter(
      (r) => r.TestCase.toLowerCase() === options.testCase!.toLowerCase()
    );
  }

  // Filtro opcional por Mark (ej. '@smoke')
  if (options?.mark) {
    records = records.filter((r) =>
      r.Mark.toLowerCase().includes(options.mark!.toLowerCase())
    );
  }

  return records;
}