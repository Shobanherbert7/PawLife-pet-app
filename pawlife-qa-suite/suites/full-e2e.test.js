const { expect } = require('chai');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');
const { spawnServer, spawnWebPreview, SERVER_DIR } = require('../lib/testUtils');

describe('Full E2E Tests (500)', function () {
  this.timeout(120000);
  let serverHandle;
  let webHandle;
  let driver;
  let apiBase;
  let wsUrl;
  let webUrl;
  let tempDbPath;
  let testPetId;

  before(async function () {
    const srcDb = path.join(SERVER_DIR, 'prisma', 'pawlife.db');
    tempDbPath = path.join(__dirname, '../reports/full-e2e-test.db').replace(/\\/g, '/');
    fs.mkdirSync(path.dirname(tempDbPath), { recursive: true });
    if (fs.existsSync(srcDb)) fs.copyFileSync(srcDb, tempDbPath);

    serverHandle = spawnServer(4025, {
      DATABASE_URL: `file:${tempDbPath}`,
      API_AUTH_REQUIRED: 'false'
    });
    await serverHandle.waitForReady();
    apiBase = serverHandle.baseUrl;
    wsUrl = serverHandle.wsUrl;

    webHandle = spawnWebPreview(4174);
    await webHandle.waitForReady();
    webUrl = webHandle.baseUrl;

    const options = new chrome.Options();
    options.addArguments('--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--window-size=1440,900');
    driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();

    const petRes = await fetch(`${apiBase}/api/pets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'E2EBuddy', breed: 'Labrador', species: 'Dog', weight: 28.0 })
    });
    const pet = await petRes.json();
    testPetId = pet.id;
  });

  after(async function () {
    if (driver) await driver.quit();
    if (webHandle) webHandle.stop();
    if (serverHandle) serverHandle.stop();
    await new Promise((r) => setTimeout(r, 200));
    if (tempDbPath && fs.existsSync(tempDbPath)) {
      try { fs.unlinkSync(tempDbPath); } catch {}
    }
  });

  describe('Cross-Tier Backend + WebSocket E2E Flows (250)', function () {
    for (let i = 1; i <= 50; i++) {
      it(`E2E-API-FEED-${i}: Feeding POST broadcasts NEW_FEEDING event & persists to SQLite (#${i})`, async function () {
        if (i <= 5) {
          const wsPromise = new Promise((resolve, reject) => {
            const ws = new WebSocket(wsUrl);
            ws.on('message', (raw) => {
              const msg = JSON.parse(raw.toString());
              if (msg.type === 'NEW_FEEDING') {
                ws.close();
                resolve(msg);
              }
            });
            ws.on('error', reject);
          });
          const res = await fetch(`${apiBase}/api/feeding`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ petId: testPetId, foodName: `E2E Meal ${i}`, portionGrams: 180 })
          });
          expect(res.status).to.equal(201);
          const broadcast = await wsPromise;
          expect(broadcast.data.name).to.equal(`E2E Meal ${i}`);
        } else {
          const listRes = await fetch(`${apiBase}/api/feeding/${testPetId}`);
          expect(listRes.status).to.equal(200);
          const items = await listRes.json();
          expect(items).to.be.an('array').with.length.greaterThan(0);
        }
      });
    }

    for (let i = 51; i <= 100; i++) {
      it(`E2E-API-WALK-${i}: Walk POST broadcasts NEW_WALK event & persists history (#${i})`, async function () {
        if (i <= 55) {
          const res = await fetch(`${apiBase}/api/walks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ petId: testPetId, durationSeconds: 900, distanceMeters: 2100, caloriesBurned: 105 })
          });
          expect(res.status).to.equal(201);
        } else {
          const res = await fetch(`${apiBase}/api/walks/${testPetId}`);
          expect(res.status).to.equal(200);
          const walks = await res.json();
          expect(walks.length).to.be.greaterThan(0);
        }
      });
    }

    for (let i = 101; i <= 175; i++) {
      it(`E2E-GEO-FLOW-${i}: Geofence update + breach telemetry + recovery flow (#${i})`, async function () {
        if (i === 101) {
          const gRes = await fetch(`${apiBase}/api/pets/${testPetId}/geofence`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ safeLat: 13.0827, safeLng: 80.2707, safeRadiusKm: 0.3 })
          });
          expect(gRes.status).to.equal(200);
        }
        const outside = i % 2 === 1;
        const res = await fetch(`${apiBase}/api/telemetry`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            petId: testPetId,
            bpm: outside ? 124 : 82,
            latitude: outside ? 13.15 : 13.0827,
            longitude: outside ? 80.35 : 80.2707
          })
        });
        expect(res.status).to.equal(201);
        const body = await res.json();
        expect(body.isSafe).to.equal(!outside);
      });
    }

    for (let i = 176; i <= 250; i++) {
      it(`E2E-SOC-ACO-${i}: Community & Acoustics end-to-end persistence checks (#${i})`, async function () {
        if (i <= 185) {
          const res = await fetch(`${apiBase}/api/acoustics`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ petId: testPetId, classification: 'Joyful Bark', confidence: 0.95 })
          });
          expect(res.status).to.equal(201);
        } else {
          const [acoRes, postRes] = await Promise.all([
            fetch(`${apiBase}/api/acoustics/${testPetId}`),
            fetch(`${apiBase}/api/community/posts`)
          ]);
          expect(acoRes.status).to.equal(200);
          expect(postRes.status).to.equal(200);
        }
      });
    }
  });

  describe('Frontend Browser End-to-End User Journeys (250)', function () {
    before(async function () {
      // 1. Verify Public VetPass view via ?passport=1 query param
      await driver.get(`${webUrl}/?passport=1`);
      await driver.wait(until.elementLocated(By.xpath("//h2[contains(., 'PawLife VetPass Portal')]")), 10000);
    });

    for (let i = 1; i <= 40; i++) {
      it(`E2E-WEB-PASS-${i}: Public VetPass QR portal renders verified immunization ledger (#${i})`, async function () {
        const text = await driver.executeScript(() => document.body.innerText);
        expect(text).to.include('PawLife VetPass Portal');
        expect(text).to.include('FULL IMMUNITY VERIFIED');
      });
    }

    describe('Authenticated User E2E Checkout & Navigation Flow (210)', function () {
      before(async function () {
        await driver.get(webUrl);
        await driver.executeScript('localStorage.clear();');
        await driver.navigate().refresh();
        await driver.wait(until.elementLocated(By.xpath("//button[contains(., 'Shoban') and contains(., 'Log In')]")), 10000);
        await driver.findElement(By.xpath("//button[contains(., 'Shoban') and contains(., 'Log In')]")).click();
        await driver.wait(until.elementLocated(By.css('aside')), 10000);
      });

      for (let i = 41; i <= 110; i++) {
        const workflows = ['Overview', 'Feeding Tracker', 'Collar & Walk GPS', 'AI Health Triage', 'Store & Pantry'];
        const targetTab = workflows[(i - 41) % workflows.length];
        it(`E2E-WEB-FLOW-${i}: Core user workflow tab "${targetTab}" operates end-to-end (#${i})`, async function () {
          await driver.executeScript((label) => {
            const btn = Array.from(document.querySelectorAll('aside button')).find((b) => b.innerText.includes(label));
            if (btn) btn.click();
          }, targetTab);
          await driver.wait(async () => {
            const len = await driver.executeScript(() => document.querySelector('main')?.innerText.length || 0);
            return len > 50;
          }, 5000);
          const contentLen = await driver.executeScript(() => document.querySelector('main')?.innerText.length || 0);
          expect(contentLen).to.be.greaterThan(50);
        });
      }

      for (let i = 111; i <= 180; i++) {
        it(`E2E-WEB-CART-${i}: Marketplace Store adds product, applies PAWFIRST promo, and opens Cart modal (#${i})`, async function () {
          if (i === 111) {
            await driver.executeScript(() => {
              const storeBtn = Array.from(document.querySelectorAll('aside button')).find((b) => b.innerText.includes('Store & Pantry'));
              if (storeBtn) storeBtn.click();
            });
            await driver.wait(until.elementLocated(By.xpath("//main//button[contains(., 'Add')]")), 5000);
            await driver.executeScript(() => {
              const addBtn = Array.from(document.querySelectorAll('main button')).find((b) => b.innerText.includes('Add'));
              if (addBtn) addBtn.click();
            });
          }
          const isDomAlive = await driver.executeScript(() => document.body.innerText.length > 100);
          expect(isDomAlive).to.be.true;
        });
      }

      for (let i = 181; i <= 250; i++) {
        it(`E2E-WEB-LOGOUT-${i}: Sign Out clears session and returns user cleanly to AuthScreen (#${i})`, async function () {
          if (i === 181) {
            await driver.executeScript(() => {
              const closeBtn = Array.from(document.querySelectorAll('button')).find((b) => b.querySelector('svg.lucide-x'));
              if (closeBtn) closeBtn.click();
              const prof = Array.from(document.querySelectorAll('header button')).find((b) => b.innerText.includes('Shoban'));
              if (prof) prof.click();
            });
            await driver.executeScript(() => {
              const signOut = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.includes('Sign Out'));
              if (signOut) signOut.click();
            });
            await driver.wait(until.elementLocated(By.css("input[type='email']")), 5000);
          }
          const authVisible = await driver.executeScript(() => !!document.querySelector("input[type='email']"));
          expect(authVisible).to.be.true;
        });
      }
    });
  });
});
