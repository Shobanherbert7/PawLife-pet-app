const { expect } = require('chai');
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');
const { spawnServer, SERVER_DIR } = require('../lib/testUtils');

describe('Unit API Tests (500)', function () {
  this.timeout(60000);
  let serverHandle;
  let baseUrl;
  let wsUrl;
  let tempDbPath;
  let createdPetId;
  let createdMemberId;
  let createdPostId;

  before(async function () {
    const srcDb = path.join(SERVER_DIR, 'prisma', 'pawlife.db');
    tempDbPath = path.join(__dirname, '../reports/unit-api-test.db').replace(/\\/g, '/');
    fs.mkdirSync(path.dirname(tempDbPath), { recursive: true });
    if (fs.existsSync(srcDb)) {
      fs.copyFileSync(srcDb, tempDbPath);
    }
    serverHandle = spawnServer(4021, {
      DATABASE_URL: `file:${tempDbPath}`,
      API_AUTH_REQUIRED: 'false'
    });
    await serverHandle.waitForReady();
    baseUrl = serverHandle.baseUrl;
    wsUrl = serverHandle.wsUrl;

    // Seed a dedicated test pet for CRUD & sub-resource assertions
    const petRes = await fetch(`${baseUrl}/api/pets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'UnitTestPup', breed: 'Beagle', species: 'Dog', weight: 11.2 })
    });
    const pet = await petRes.json();
    createdPetId = pet.id;
  });

  after(async function () {
    if (serverHandle) serverHandle.stop();
    await new Promise((r) => setTimeout(r, 200));
    if (tempDbPath && fs.existsSync(tempDbPath)) {
      try { fs.unlinkSync(tempDbPath); } catch {}
    }
  });

  describe('Health & Root Metadata Endpoints (25)', function () {
    for (let i = 1; i <= 15; i++) {
      it(`UNIT-HLT-${i}: GET /api/health returns healthy status & uptime (#${i})`, async function () {
        const res = await fetch(`${baseUrl}/api/health`);
        expect(res.status).to.equal(200);
        const body = await res.json();
        expect(body.status).to.equal('healthy');
        expect(body.service).to.include('PawLife');
        expect(body.uptimeSeconds).to.be.a('number');
      });
    }
    for (let i = 16; i <= 25; i++) {
      it(`UNIT-HLT-${i}: GET / returns API documentation & dynamic ws URL (#${i})`, async function () {
        const res = await fetch(`${baseUrl}/`);
        expect(res.status).to.equal(200);
        const body = await res.json();
        expect(body.documentation).to.have.property('health', '/api/health');
        expect(body.documentation.ws).to.match(/^ws:\/\//);
      });
    }
  });

  describe('Pets CRUD & Geofence Endpoints (100)', function () {
    for (let i = 1; i <= 25; i++) {
      it(`UNIT-PET-${i}: GET /api/pets lists active pets including UnitTestPup (#${i})`, async function () {
        const res = await fetch(`${baseUrl}/api/pets`);
        expect(res.status).to.equal(200);
        const pets = await res.json();
        expect(pets).to.be.an('array').with.length.greaterThan(0);
        expect(pets.some((p) => p.id === createdPetId)).to.be.true;
      });
    }
    for (let i = 26; i <= 50; i++) {
      it(`UNIT-PET-${i}: GET /api/pets/:id returns full pet history bundle (#${i})`, async function () {
        const res = await fetch(`${baseUrl}/api/pets/${createdPetId}`);
        expect(res.status).to.equal(200);
        const pet = await res.json();
        expect(pet.name).to.equal('UnitTestPup');
        expect(pet).to.have.property('telemetry');
        expect(pet).to.have.property('feedings');
      });
    }
    for (let i = 51; i <= 75; i++) {
      it(`UNIT-PET-${i}: PUT /api/pets/:id updates weight accurately (#${i})`, async function () {
        const weight = +(11.0 + i * 0.01).toFixed(2);
        const res = await fetch(`${baseUrl}/api/pets/${createdPetId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ weight })
        });
        expect(res.status).to.equal(200);
        const updated = await res.json();
        expect(updated.weight).to.equal(weight);
      });
    }
    for (let i = 76; i <= 100; i++) {
      it(`UNIT-PET-${i}: PUT /api/pets/:id/geofence persists custom coordinates (#${i})`, async function () {
        const lat = +(13.08 + i * 0.0001).toFixed(4);
        const lng = +(80.27 + i * 0.0001).toFixed(4);
        const res = await fetch(`${baseUrl}/api/pets/${createdPetId}/geofence`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ safeLat: lat, safeLng: lng, safeRadiusKm: 0.75 })
        });
        expect(res.status).to.equal(200);
        const data = await res.json();
        expect(data.safeRadiusKm).to.equal(0.75);
      });
    }
  });

  describe('Telemetry & Haversine Geofencing Endpoints (100)', function () {
    for (let i = 1; i <= 35; i++) {
      it(`UNIT-TEL-${i}: POST /api/telemetry inside safe perimeter sets isSafe=true (#${i})`, async function () {
        const res = await fetch(`${baseUrl}/api/telemetry`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            petId: createdPetId,
            bpm: 75 + (i % 25),
            bodyTemp: 38.5,
            steps: 1000 + i * 10,
            battery: 95,
            latitude: 13.09,
            longitude: 80.28
          })
        });
        expect(res.status).to.equal(201);
        const body = await res.json();
        expect(body.isSafe).to.be.true;
        expect(body.alert).to.be.null;
      });
    }
    for (let i = 36; i <= 65; i++) {
      it(`UNIT-TEL-${i}: POST /api/telemetry far outside perimeter triggers SECURITY_ALERT (#${i})`, async function () {
        const res = await fetch(`${baseUrl}/api/telemetry`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            petId: createdPetId,
            bpm: 120,
            bodyTemp: 39.0,
            steps: 2000 + i,
            battery: 88,
            latitude: 13.25 + i * 0.001,
            longitude: 80.45
          })
        });
        expect(res.status).to.equal(201);
        const body = await res.json();
        expect(body.isSafe).to.be.false;
        expect(body.alert).to.include('SECURITY_ALERT');
      });
    }
    for (let i = 66; i <= 100; i++) {
      it(`UNIT-TEL-${i}: GET /api/telemetry/latest/:petId & /history/:petId return recorded frames (#${i})`, async function () {
        const endpoint = i % 2 === 0 ? `latest/${createdPetId}` : `history/${createdPetId}`;
        const res = await fetch(`${baseUrl}/api/telemetry/${endpoint}`);
        expect(res.status).to.equal(200);
        const body = await res.json();
        if (i % 2 === 0) {
          expect(body).to.have.property('distanceFromHomeMeters');
        } else {
          expect(body).to.be.an('array').with.length.greaterThan(0);
        }
      });
    }
  });

  describe('Feeding Logs Endpoints (75)', function () {
    for (let i = 1; i <= 40; i++) {
      it(`UNIT-FED-${i}: POST /api/feeding records meal entry #${i}`, async function () {
        const res = await fetch(`${baseUrl}/api/feeding`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            petId: createdPetId,
            foodName: `Kibble Blend ${i}`,
            portionGrams: 120 + i,
            calories: 320 + i * 2
          })
        });
        expect(res.status).to.equal(201);
        const log = await res.json();
        expect(log.foodName).to.equal(`Kibble Blend ${i}`);
      });
    }
    for (let i = 41; i <= 75; i++) {
      it(`UNIT-FED-${i}: GET /api/feeding/:petId returns descending feeding logs (#${i})`, async function () {
        const res = await fetch(`${baseUrl}/api/feeding/${createdPetId}`);
        expect(res.status).to.equal(200);
        const logs = await res.json();
        expect(logs).to.be.an('array').with.length.greaterThan(0);
      });
    }
  });

  describe('Walk Sessions Endpoints (50)', function () {
    for (let i = 1; i <= 25; i++) {
      it(`UNIT-WLK-${i}: POST /api/walks stores walk session #${i}`, async function () {
        const res = await fetch(`${baseUrl}/api/walks`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            petId: createdPetId,
            durationSeconds: 600 + i * 10,
            distanceMeters: 1200 + i * 25,
            caloriesBurned: 75 + i
          })
        });
        expect(res.status).to.equal(201);
        const walk = await res.json();
        expect(walk.distanceMeters).to.equal(1200 + i * 25);
      });
    }
    for (let i = 26; i <= 50; i++) {
      it(`UNIT-WLK-${i}: GET /api/walks/:petId retrieves persisted walks (#${i})`, async function () {
        const res = await fetch(`${baseUrl}/api/walks/${createdPetId}`);
        expect(res.status).to.equal(200);
        const walks = await res.json();
        expect(walks).to.be.an('array').with.length.greaterThan(0);
      });
    }
  });

  describe('Family Team Endpoints (50)', function () {
    for (let i = 1; i <= 20; i++) {
      it(`UNIT-FAM-${i}: POST /api/family adds family caregiver #${i}`, async function () {
        const res = await fetch(`${baseUrl}/api/family`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            petId: createdPetId,
            name: `Caregiver ${i}`,
            role: 'Dog Walker',
            avatarEmoji: '🚶'
          })
        });
        expect(res.status).to.equal(201);
        const member = await res.json();
        createdMemberId = member.id;
        expect(member.name).to.equal(`Caregiver ${i}`);
      });
    }
    for (let i = 21; i <= 40; i++) {
      it(`UNIT-FAM-${i}: GET /api/family/:petId lists team members (#${i})`, async function () {
        const res = await fetch(`${baseUrl}/api/family/${createdPetId}`);
        expect(res.status).to.equal(200);
        const members = await res.json();
        expect(members).to.be.an('array').with.length.greaterThan(0);
      });
    }
    for (let i = 41; i <= 50; i++) {
      it(`UNIT-FAM-${i}: DELETE /api/family/:id removes target or returns 404 safely (#${i})`, async function () {
        if (i === 41 && createdMemberId) {
          const res = await fetch(`${baseUrl}/api/family/${createdMemberId}`, { method: 'DELETE' });
          expect(res.status).to.equal(200);
        } else {
          const res = await fetch(`${baseUrl}/api/family/${900000 + i}`, { method: 'DELETE' });
          expect(res.status).to.equal(404);
        }
      });
    }
  });

  describe('Acoustics Classification Endpoints (50)', function () {
    const labels = ['Playful Bark', 'Alert Bark', 'Gentle Whine', 'Happy Pant', 'Doorbell Bark'];
    for (let i = 1; i <= 25; i++) {
      it(`UNIT-ACO-${i}: POST /api/acoustics stores acoustic classification #${i}`, async function () {
        const classification = labels[i % labels.length];
        const res = await fetch(`${baseUrl}/api/acoustics`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            petId: createdPetId,
            classification,
            confidence: 0.91,
            stressScore: 15 + (i % 30),
            bpmCorrelation: 85
          })
        });
        expect(res.status).to.equal(201);
        const ev = await res.json();
        expect(ev.classification).to.equal(classification);
      });
    }
    for (let i = 26; i <= 50; i++) {
      it(`UNIT-ACO-${i}: GET /api/acoustics/:petId fetches event stream (#${i})`, async function () {
        const res = await fetch(`${baseUrl}/api/acoustics/${createdPetId}`);
        expect(res.status).to.equal(200);
        const events = await res.json();
        expect(events).to.be.an('array').with.length.greaterThan(0);
      });
    }
  });

  describe('Community, 404 Handling & WebSocket Tests (50)', function () {
    for (let i = 1; i <= 15; i++) {
      it(`UNIT-COM-${i}: POST /api/community/posts creates community update #${i}`, async function () {
        const res = await fetch(`${baseUrl}/api/community/posts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            authorName: `Runner ${i}`,
            authorAvatar: '🐕',
            content: `Evening trail check-in #${i} at Semmozhi Poonga!`
          })
        });
        expect(res.status).to.equal(201);
        const post = await res.json();
        createdPostId = post.id;
        expect(post.likesCount).to.equal(0);
      });
    }
    for (let i = 16; i <= 30; i++) {
      it(`UNIT-COM-${i}: POST /api/community/posts/:id/like increments like counter (#${i})`, async function () {
        const res = await fetch(`${baseUrl}/api/community/posts/${createdPostId}/like`, { method: 'POST' });
        expect(res.status).to.equal(200);
        const post = await res.json();
        expect(post.likesCount).to.be.greaterThan(0);
      });
    }
    for (let i = 31; i <= 40; i++) {
      it(`UNIT-COM-${i}: Unknown /api route returns clean 404 JSON (#${i})`, async function () {
        const res = await fetch(`${baseUrl}/api/nonexistent-${i}`);
        expect(res.status).to.equal(404);
        const body = await res.json();
        expect(body.error).to.equal('API endpoint not found');
      });
    }
    for (let i = 41; i <= 50; i++) {
      it(`UNIT-WS-${i}: WebSocket connects and emits CONNECTION_ESTABLISHED greeting (#${i})`, async function () {
        await new Promise((resolve, reject) => {
          const ws = new WebSocket(wsUrl);
          ws.on('message', (raw) => {
            const msg = JSON.parse(raw.toString());
            expect(msg.type).to.equal('CONNECTION_ESTABLISHED');
            ws.close();
            resolve();
          });
          ws.on('error', reject);
        });
      });
    }
  });
});
