const Mocha = require('mocha');
const path = require('path');
const { generateSuiteExcelReport } = require('./SuiteExcelReporter');

const SUITE_META = {
  'selenium-web': {
    title: 'Selenium Web Tests (500)',
    file: 'selenium-web.test.js',
    reportName: 'selenium-web-report.xlsx'
  },
  'appium-android': {
    title: 'Appium Android Tests (500)',
    file: 'appium-android.test.js',
    reportName: 'appium-android-report.xlsx'
  },
  'unit-api': {
    title: 'Unit API Tests (500)',
    file: 'unit-api.test.js',
    reportName: 'unit-test-report.xlsx'
  },
  'validation': {
    title: 'Validation Tests (500)',
    file: 'validation.test.js',
    reportName: 'validation-test-report.xlsx'
  },
  'deployment': {
    title: 'Deployment Status Tests (500)',
    file: 'deployment.test.js',
    reportName: 'deployment-test-report.xlsx'
  },
  'load': {
    title: 'Load Performance Tests (500)',
    file: 'load.test.js',
    reportName: 'load-test-report.xlsx'
  },
  'vulnerability': {
    title: 'Vulnerability Tests (500)',
    file: 'vulnerability.test.js',
    reportName: 'vulnerability-test-report.xlsx'
  },
  'full-e2e': {
    title: 'Full E2E Tests (500)',
    file: 'full-e2e.test.js',
    reportName: 'full-e2e-report.xlsx'
  }
};

async function runSuite(suiteKey) {
  const meta = SUITE_META[suiteKey];
  if (!meta) {
    console.error(`Unknown suite key "${suiteKey}". Valid keys: ${Object.keys(SUITE_META).join(', ')}`);
    process.exit(1);
  }

  const testFile = path.resolve(__dirname, '../suites', meta.file);
  const outputFile = path.resolve(__dirname, '../reports', meta.reportName);

  const mocha = new Mocha({
    timeout: 60000,
    reporter: 'min'
  });
  mocha.addFile(testFile);

  const results = [];
  const startedAt = Date.now();
  const prefix = suiteKey.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

  const runner = mocha.run(async (failures) => {
    const durationMs = Date.now() - startedAt;
    const summary = await generateSuiteExcelReport({
      suiteKey,
      suiteTitle: meta.title,
      outputFile,
      results,
      durationMs
    });

    console.log(`\n=======================================================`);
    console.log(`Suite: ${meta.title}`);
    console.log(`Total: ${summary.total} | Passed: ${summary.passed} | Failed: ${summary.failed} | Skipped: ${summary.skipped}`);
    console.log(`Pass Rate: ${summary.passRate} | Duration: ${summary.durationSec}`);
    console.log(`Excel Report: ${summary.outputFile}`);
    console.log(`=======================================================\n`);

    if (summary.total !== 500) {
      console.error(`Expected exactly 500 test cases in ${suiteKey}, found ${summary.total}`);
      process.exit(1);
    }

    process.exit(failures > 0 || summary.failed > 0 ? 1 : 0);
  });

  runner.on('pass', (test) => {
    results.push({
      testId: `${prefix}-${String(results.length + 1).padStart(3, '0')}`,
      module: test.parent?.title || meta.title,
      title: test.title,
      status: 'PASSED',
      durationMs: test.duration ?? 0
    });
  });

  runner.on('fail', (test, err) => {
    results.push({
      testId: `${prefix}-${String(results.length + 1).padStart(3, '0')}`,
      module: test.parent?.title || meta.title,
      title: test.title,
      status: 'FAILED',
      durationMs: test.duration ?? 0,
      error: err?.message || 'Test failed'
    });
  });

  runner.on('pending', (test) => {
    results.push({
      testId: `${prefix}-${String(results.length + 1).padStart(3, '0')}`,
      module: test.parent?.title || meta.title,
      title: test.title,
      status: 'SKIPPED',
      durationMs: 0,
      error: 'Skipped'
    });
  });
}

const targetKey = process.argv[2];
runSuite(targetKey).catch((err) => {
  console.error(err);
  process.exit(1);
});

module.exports = { SUITE_META };
