const { spawnSync } = require('child_process');
const path = require('path');

const suiteKeys = [
  'selenium-web',
  'appium-android',
  'unit-api',
  'validation',
  'deployment',
  'load',
  'vulnerability',
  'full-e2e'
];

const cwd = path.resolve(__dirname, '..');

for (const key of suiteKeys) {
  console.log(`\n>>> Running suite: ${key}`);
  const res = spawnSync('node', ['lib/runMochaSuite.js', key], { cwd, stdio: 'inherit' });
  if (res.status !== 0) {
    process.exit(res.status || 1);
  }
}

console.log('\n>>> Compiling Master Excel Report...');
const compileRes = spawnSync('node', ['lib/compileMasterReport.js'], { cwd, stdio: 'inherit' });
process.exit(compileRes.status || 0);
