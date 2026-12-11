const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

const SUITE_ARTIFACTS = [
  { key: 'selenium-web', tabName: 'Selenium Web (500)', file: 'selenium-web-report.xlsx' },
  { key: 'appium-android', tabName: 'Appium Android (500)', file: 'appium-android-report.xlsx' },
  { key: 'unit-api', tabName: 'Unit API (500)', file: 'unit-test-report.xlsx' },
  { key: 'validation', tabName: 'Validation (500)', file: 'validation-test-report.xlsx' },
  { key: 'deployment', tabName: 'Deployment (500)', file: 'deployment-test-report.xlsx' },
  { key: 'load', tabName: 'Load Perf (500)', file: 'load-test-report.xlsx' },
  { key: 'vulnerability', tabName: 'Vulnerability (500)', file: 'vulnerability-test-report.xlsx' },
  { key: 'full-e2e', tabName: 'Full E2E (500)', file: 'full-e2e-report.xlsx' }
];

function findFileRecursive(dir, fileName) {
  if (!fs.existsSync(dir)) return null;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isFile() && entry.name === fileName) return fullPath;
    if (entry.isDirectory()) {
      const found = findFileRecursive(fullPath, fileName);
      if (found) return found;
    }
  }
  return null;
}

function findReportFile(searchDirs, fileName) {
  for (const dir of searchDirs) {
    const found = findFileRecursive(dir, fileName);
    if (found) return found;
  }
  return null;
}

async function compileMasterReport() {
  const reportsDir = path.resolve(__dirname, '../reports');
  const artifactsDir = process.env.ARTIFACTS_DIR
    ? path.resolve(process.env.ARTIFACTS_DIR)
    : path.resolve(__dirname, '../downloaded-artifacts');

  const searchDirs = [artifactsDir, reportsDir];
  const masterWorkbook = new ExcelJS.Workbook();
  masterWorkbook.creator = 'PawLife Master QA Compiler';
  masterWorkbook.created = new Date();

  const execSummarySheet = masterWorkbook.addWorksheet('Executive Summary');
  const allCasesSheet = masterWorkbook.addWorksheet('All Test Cases');

  allCasesSheet.columns = [
    { header: 'Test ID', key: 'testId', width: 16 },
    { header: 'Suite', key: 'suite', width: 26 },
    { header: 'Module', key: 'module', width: 32 },
    { header: 'Test Case Name', key: 'title', width: 64 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Duration (ms)', key: 'durationMs', width: 14 },
    { header: 'Remarks', key: 'remarks', width: 38 }
  ];
  allCasesSheet.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } };
  });

  const suiteSummaries = [];
  let grandTotal = 0;
  let grandPassed = 0;
  let grandFailed = 0;
  let grandSkipped = 0;

  for (const spec of SUITE_ARTIFACTS) {
    const filePath = findReportFile(searchDirs, spec.file);
    if (!filePath) {
      throw new Error(`Missing required suite Excel report: ${spec.file} (searched: ${searchDirs.join(', ')})`);
    }

    const srcWb = new ExcelJS.Workbook();
    await srcWb.xlsx.readFile(filePath);
    const srcCases = srcWb.getWorksheet('Test Cases');
    const srcSummary = srcWb.getWorksheet('Summary');

    let durationStr = '0s';
    if (srcSummary) {
      srcSummary.eachRow((row) => {
        if (row.getCell(1).value === 'Execution Duration') {
          durationStr = String(row.getCell(2).value || '0s');
        }
      });
    }

    const suiteSheet = masterWorkbook.addWorksheet(spec.tabName);
    suiteSheet.columns = [
      { header: 'Test ID', key: 'testId', width: 16 },
      { header: 'Module', key: 'module', width: 32 },
      { header: 'Test Case Name', key: 'title', width: 62 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Duration (ms)', key: 'durationMs', width: 14 },
      { header: 'Remarks', key: 'remarks', width: 36 }
    ];
    suiteSheet.getRow(1).eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F766E' } };
    });

    let total = 0;
    let passed = 0;
    let failed = 0;
    let skipped = 0;

    srcCases.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;
      const testId = row.getCell(1).value;
      const suiteName = row.getCell(2).value;
      const mod = row.getCell(3).value;
      const title = row.getCell(4).value;
      const status = row.getCell(5).value;
      const durationMs = Number(row.getCell(6).value || 0);
      const remarks = row.getCell(7).value;

      total += 1;
      if (status === 'PASSED') passed += 1;
      else if (status === 'FAILED') failed += 1;
      else skipped += 1;

      const addedAll = allCasesSheet.addRow({
        testId,
        suite: suiteName,
        module: mod,
        title,
        status,
        durationMs,
        remarks
      });
      addedAll.getCell('status').font = {
        bold: true,
        color: { argb: status === 'PASSED' ? 'FF15803D' : status === 'FAILED' ? 'FFB91C1C' : 'FFB45309' }
      };

      const addedSuite = suiteSheet.addRow({
        testId,
        module: mod,
        title,
        status,
        durationMs,
        remarks
      });
      addedSuite.getCell('status').font = {
        bold: true,
        color: { argb: status === 'PASSED' ? 'FF15803D' : status === 'FAILED' ? 'FFB91C1C' : 'FFB45309' }
      };
    });

    grandTotal += total;
    grandPassed += passed;
    grandFailed += failed;
    grandSkipped += skipped;

    suiteSummaries.push({
      suite: spec.tabName,
      total,
      passed,
      failed,
      skipped,
      passRate: total > 0 ? `${((passed / total) * 100).toFixed(2)}%` : '0.00%',
      duration: durationStr
    });
  }

  // Populate Executive Summary sheet
  execSummarySheet.columns = [
    { header: 'Test Suite / Category', key: 'suite', width: 28 },
    { header: 'Total Tests', key: 'total', width: 14 },
    { header: 'Passed', key: 'passed', width: 14 },
    { header: 'Failed', key: 'failed', width: 14 },
    { header: 'Skipped', key: 'skipped', width: 14 },
    { header: 'Pass Rate', key: 'passRate', width: 16 },
    { header: 'Duration', key: 'duration', width: 16 }
  ];

  execSummarySheet.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
  });

  for (const s of suiteSummaries) {
    const r = execSummarySheet.addRow(s);
    r.getCell('passed').font = { bold: true, color: { argb: 'FF15803D' } };
    r.getCell('passRate').font = { bold: true, color: { argb: 'FF1D4ED8' } };
  }

  const grandRow = execSummarySheet.addRow({
    suite: 'TOTAL (ALL SUITES)',
    total: grandTotal,
    passed: grandPassed,
    failed: grandFailed,
    skipped: grandSkipped,
    passRate: grandTotal > 0 ? `${((grandPassed / grandTotal) * 100).toFixed(2)}%` : '0.00%',
    duration: new Date().toISOString()
  });
  grandRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FF0F172A' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
  });

  allCasesSheet.autoFilter = 'A1:G1';

  fs.mkdirSync(reportsDir, { recursive: true });
  const masterOutputPath = path.join(reportsDir, 'E2E_Master_Report.xlsx');
  await masterWorkbook.xlsx.writeFile(masterOutputPath);

  console.log(`\n=======================================================`);
  console.log(`Master Excel Report Compiled: ${masterOutputPath}`);
  console.log(`Suites: ${suiteSummaries.length} | Total: ${grandTotal} | Passed: ${grandPassed} | Failed: ${grandFailed}`);
  console.log(`=======================================================\n`);

  if (grandFailed > 0 || grandTotal !== 4000) {
    process.exit(1);
  }
}

compileMasterReport().catch((err) => {
  console.error('Master report compilation failed:', err);
  process.exit(1);
});
