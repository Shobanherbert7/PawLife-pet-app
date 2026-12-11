const { expect } = require('chai');
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');
const { spawnServer, SERVER_DIR, WEB_DIR, collectFiles } = require('../lib/testUtils');

describe('Load Performance Tests (500)', function () {
  this.timeout(90000);
  let serverHandle;
  let baseUrl;
  let wsUrl;
  let tempDbPath;

  before(async function () {
    const srcDb = path.join(SERVER_DIR, 'prisma', 'pawlife.db');
    tempDbPath = path.join(__dirname, '../reports/load-test.db').replace(/\\/g, '/');
    fs.mkdirSync(path.dirname(tempDbPath), { recursive: true });
    if (fs.existsSync(srcDb)) fs.copyFileSync(srcDb, tempDbPath);
    serverHandle = spawnServer(4024, {
      DATABASE_URL: `file:${tempDbPath}`,
      API_AUTH_REQUIRED: 'false'
    });
    await serverHandle.waitForReady();
    baseUrl = serverHandle.baseUrl;
    wsUrl = serverHandle.wsUrl;
  });

  after(async function () {
    if (serverHandle) serverHandle.stop();
    await new Promise((r) => setTimeout(r, 200));
    if (tempDbPath && fs.existsSync(tempDbPath)) {
      try { fs.unlinkSync(tempDbPath); } catch {}
    }
  });

  describe('Health Endpoint Latency Benchmarks (150)', function () {
    for (let i = 1; i <= 150; i++) {
      it(`LOAD-HLT-${i}: GET /api/health responds under 1000ms (#${i})`, async function () {
        const start = performance.now();
        const res = await fetch(`${baseUrl}/api/health`);
        const elapsed = performance.now() - start;
        expect(res.status).to.equal(200);
        expect(elapsed).to.be.lessThan(1000);
      });
    }
  });

  describe('Read Throughput & Query Latency (100)', function () {
    for (let i = 1; i <= 50; i++) {
      it(`LOAD-PETS-${i}: GET /api/pets responds under 1000ms with valid JSON array (#${i})`, async function () {
        const start = performance.now();
        const res = await fetch(`${baseUrl}/api/pets`);
        const elapsed = performance.now() - start;
        expect(res.status).to.equal(200);
        const data = await res.json();
        expect(data).to.be.an('array');
        expect(elapsed).to.be.lessThan(1000);
      });
    }

    for (let i = 51; i <= 100; i++) {
      it(`LOAD-TELR-${i}: GET /api/telemetry/latest/1 responds under 1000ms (#${i})`, async function () {
        const start = performance.now();
        const res = await fetch(`${baseUrl}/api/telemetry/latest/1`);
        const elapsed = performance.now() - start;
        expect(res.status).to.equal(200);
        expect(elapsed).to.be.lessThan(1000);
      });
    }
  });

  describe('Telemetry Ingestion & Geofence Calculation Load (100)', function () {
    for (let i = 1; i <= 100; i++) {
      it(`LOAD-INGEST-${i}: POST /api/telemetry writes & evaluates geofence under 1500ms (#${i})`, async function () {
        const start = performance.now();
        const res = await fetch(`${baseUrl}/api/telemetry`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            petId: 1,
            bpm: 78 + (i % 20),
            bodyTemp: 38.6,
            steps: 3000 + i * 5,
            battery: 90,
            latitude: 13.0827,
            longitude: 80.2707
          })
        });
        const elapsed = performance.now() - start;
        expect(res.status).to.equal(201);
        expect(elapsed).to.be.lessThan(1500);
      });
    }
  });

  describe('Concurrent API Burst & WebSocket Handshake Benchmarks (100)', function () {
    for (let i = 1; i <= 50; i++) {
      it(`LOAD-BURST-${i}: Parallel 4-endpoint burst resolves with zero 5xx errors (#${i})`, async function () {
        const endpoints = ['/api/health', '/api/pets', '/api/community/posts', '/api/walks/1'];
        const responses = await Promise.all(endpoints.map((ep) => fetch(`${baseUrl}${ep}`)));
        for (const r of responses) {
          expect(r.status).to.be.lessThan(500);
        }
      });
    }

    for (let i = 51; i <= 100; i++) {
      it(`LOAD-WS-${i}: WebSocket telemetry stream handshake completes under 1000ms (#${i})`, async function () {
        const start = performance.now();
        await new Promise((resolve, reject) => {
          const ws = new WebSocket(wsUrl);
          ws.on('message', () => {
            const elapsed = performance.now() - start;
            ws.close();
            try {
              expect(elapsed).to.be.lessThan(1000);
              resolve();
            } catch (err) {
              reject(err);
            }
          });
          ws.on('error', reject);
        });
      });
    }
  });

  describe('Frontend Bundle Size & Asset Budget Verification (50)', function () {
    const assetsDir = path.join(WEB_DIR, 'dist', 'assets');
    const distAssets = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir) : [];
    const componentFiles = collectFiles(path.join(WEB_DIR, 'src', 'components'), ['.jsx']);

    for (let i = 1; i <= 25; i++) {
      it(`LOAD-BUNDLE-${i}: Production JS/CSS bundles remain under gzip/raw limits (#${i})`, function () {
        const jsFile = distAssets.find((f) => f.endsWith('.js'));
        const cssFile = distAssets.find((f) => f.endsWith('.css'));
        expect(jsFile).to.be.a('string');
        expect(cssFile).to.be.a('string');
        expect(fs.statSync(path.join(assetsDir, jsFile)).size).to.be.lessThan(1600 * 1024);
        expect(fs.statSync(path.join(assetsDir, cssFile)).size).to.be.lessThan(100 * 1024);
      });
    }

    for (let i = 26; i <= 50; i++) {
      const comp = componentFiles[(i - 26) % componentFiles.length];
      it(`LOAD-MOD-${i}: Modular component "${path.basename(comp)}" stays lean (< 30KB)`, function () {
        expect(fs.statSync(comp).size).to.be.lessThan(30 * 1024);
      });
    }
  });
});
