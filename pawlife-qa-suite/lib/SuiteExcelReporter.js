const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

async function generateSuiteExcelReport({ suiteKey, suiteTitle, outputFile, results, durationMs }) {
  const dir = path.dirname(outputFile);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'PawLife Enterprise QA Pipeline';
  workbook.created = new Date();

  const total = results.length;
  const passed = results.filter((r) => r.status === 'PASSED').length;
  const failed = results.filter((r) => r.status === 'FAILED').length;
  const skipped = total - passed - failed;
  const passRate = total > 0 ? `${((passed / total) * 100).toFixed(2)}%` : '0.00%';
  const durationSec = `${(durationMs / 1000).toFixed(2)}s`;

  // Sheet 1: Summary
  const summary = workbook.addWorksheet('Summary');
  summary.columns = [
    { header: 'Metric', key: 'metric', width: 28 },
    { header: 'Value', key: 'value', width: 42 }
  ];
  summary.addRows([
    { metric: 'Suite Key', value: suiteKey },
    { metric: 'Suite Title', value: suiteTitle },
    { metric: 'Execution Timestamp', value: new Date().toISOString() },
    { metric: 'Environment', value: process.env.CI ? 'GitHub Actions (ubuntu-latest)' : 'Local Workspace' },
    { metric: 'Total Test Cases', value: total },
    { metric: 'Passed', value: passed },
    { metric: 'Failed', value: failed },
    { metric: 'Skipped', value: skipped },
    { metric: 'Pass Percentage', value: passRate },
    { metric: 'Execution Duration', value: durationSec }
  ]);
  summary.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
  });
  summary.eachRow((row, idx) => {
    if (idx > 1) {
      row.getCell(1).font = { bold: true };
      const label = row.getCell(1).value;
      if (label === 'Passed') row.getCell(2).font = { bold: true, color: { argb: 'FF15803D' } };
      if (label === 'Failed' && failed > 0) row.getCell(2).font = { bold: true, color: { argb: 'FFB91C1C' } };
      if (label === 'Pass Percentage') row.getCell(2).font = { bold: true, color: { argb: 'FF1D4ED8' } };
    }
  });

  // Sheet 2: Test Cases
  const tcSheet = workbook.addWorksheet('Test Cases');
  tcSheet.columns = [
    { header: 'Test ID', key: 'testId', width: 16 },
    { header: 'Suite', key: 'suite', width: 24 },
    { header: 'Module', key: 'module', width: 28 },
    { header: 'Test Case Name', key: 'title', width: 62 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Duration (ms)', key: 'durationMs', width: 14 },
    { header: 'Error / Remarks', key: 'remarks', width: 40 }
  ];
  tcSheet.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } };
  });

  for (const r of results) {
    const row = tcSheet.addRow({
      testId: r.testId,
      suite: suiteTitle,
      module: r.module,
      title: r.title,
      status: r.status,
      durationMs: r.durationMs,
      remarks: r.error || 'Verified'
    });
    const statusCell = row.getCell('status');
    statusCell.font = {
      bold: true,
      color: { argb: r.status === 'PASSED' ? 'FF15803D' : r.status === 'FAILED' ? 'FFB91C1C' : 'FFB45309' }
    };
  }
  tcSheet.autoFilter = 'A1:G1';

  // Sheet 3: Module Breakdown
  const modMap = new Map();
  for (const r of results) {
    if (!modMap.has(r.module)) {
      modMap.set(r.module, { module: r.module, total: 0, passed: 0, failed: 0, durationMs: 0 });
    }
    const entry = modMap.get(r.module);
    entry.total += 1;
    if (r.status === 'PASSED') entry.passed += 1;
    else if (r.status === 'FAILED') entry.failed += 1;
    entry.durationMs += r.durationMs;
  }

  const modSheet = workbook.addWorksheet('Module Breakdown');
  modSheet.columns = [
    { header: 'Module', key: 'module', width: 32 },
    { header: 'Total', key: 'total', width: 12 },
    { header: 'Passed', key: 'passed', width: 12 },
    { header: 'Failed', key: 'failed', width: 12 },
    { header: 'Pass Rate', key: 'passRate', width: 14 },
    { header: 'Duration (ms)', key: 'durationMs', width: 15 }
  ];
  modSheet.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F766E' } };
  });
  for (const m of modMap.values()) {
    modSheet.addRow({
      ...m,
      passRate: `${((m.passed / m.total) * 100).toFixed(2)}%`
    });
  }

  await workbook.xlsx.writeFile(outputFile);
  return { total, passed, failed, skipped, passRate, durationSec, outputFile };
}

module.exports = { generateSuiteExcelReport };
