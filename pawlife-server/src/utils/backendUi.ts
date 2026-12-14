/** Generates the interactive PawLife Backend Engine & API Control Center UI. */
export function renderBackendUiHtml(options: {
  environment: string;
  authEnabled: boolean;
  wsUrl: string;
}): string {
  const initialConfig = JSON.stringify({
    environment: options.environment,
    authEnabled: options.authEnabled,
    wsUrl: options.wsUrl,
  });

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>PawLife Backend Engine &amp; API UI</title>
  <style>
    :root { --bg:#0b0f19; --panel:#111827; --card:#1e293b; --border:rgba(255,255,255,0.1); --text:#f8fafc; --muted:#94a3b8; --accent:#10b981; --blue:#38bdf8; --warn:#f59e0b; --danger:#f87171; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:var(--bg); color:var(--text); min-height:100vh; display:flex; flex-direction:column; }
    header { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; padding:16px 24px; background:var(--panel); border-bottom:1px solid var(--border); }
    .brand { display:flex; align-items:center; gap:12px; }
    .logo { width:38px; height:38px; border-radius:11px; background:rgba(16,185,129,0.18); border:1px solid rgba(16,185,129,0.45); display:flex; align-items:center; justify-content:center; font-weight:900; color:#34d399; font-size:17px; }
    .nav { display:flex; flex-wrap:wrap; gap:8px; }
    .btn, button, input, textarea { font:inherit; border-radius:9px; border:1px solid var(--border); background:var(--card); color:var(--text); padding:8px 13px; font-size:13px; }
    .btn, button { cursor:pointer; font-weight:600; text-decoration:none; display:inline-flex; align-items:center; gap:6px; }
    .btn.primary, button.primary { background:var(--accent); color:#042f2e; border-color:transparent; font-weight:800; }
    .btn:hover, button:hover { filter:brightness(1.1); }
    .wrap { max-width:1360px; width:100%; margin:0 auto; padding:20px 22px; display:flex; flex-direction:column; gap:18px; }
    .stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:12px; }
    .stat-card { background:var(--panel); border:1px solid var(--border); border-radius:14px; padding:14px 16px; }
    .stat-label { font-size:11px; text-transform:uppercase; letter-spacing:0.6px; color:var(--muted); font-weight:700; }
    .stat-val { font-size:17px; font-weight:800; margin-top:6px; display:flex; align-items:center; gap:8px; }
    .dot { width:9px; height:9px; border-radius:50%; background:var(--accent); box-shadow:0 0 8px var(--accent); display:inline-block; }
    .dot.off { background:var(--danger); box-shadow:none; }
    .grid { display:grid; grid-template-columns:340px 1fr; gap:16px; align-items:start; }
    .panel { background:var(--panel); border:1px solid var(--border); border-radius:14px; overflow:hidden; }
    .panel-head { padding:12px 16px; background:#0f172a; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; font-size:13px; font-weight:800; }
    .ep-list { max-height:520px; overflow:auto; padding:10px; display:flex; flex-direction:column; gap:6px; }
    .ep-item { width:100%; justify-content:space-between; text-align:left; background:transparent; border:1px solid transparent; padding:9px 10px; border-radius:10px; }
    .ep-item.active { background:rgba(16,185,129,0.14); border-color:rgba(16,185,129,0.45); }
    .ep-left { display:flex; align-items:center; gap:8px; min-width:0; }
    .method { font-size:10px; font-weight:800; padding:2px 7px; border-radius:6px; min-width:52px; text-align:center; }
    .GET { background:rgba(16,185,129,0.2); color:#6ee7b7; }
    .POST { background:rgba(56,189,248,0.2); color:#7dd3fc; }
    .PUT { background:rgba(245,158,11,0.2); color:#fcd34d; }
    .DELETE { background:rgba(248,113,113,0.2); color:#fca5a5; }
    .ep-path { font-family:ui-monospace,SFMono-Regular,Consolas,monospace; font-size:12px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .lock { font-size:10px; padding:2px 6px; border-radius:6px; background:rgba(255,255,255,0.07); color:var(--muted); flex-shrink:0; }
    .console-body { padding:16px; display:flex; flex-direction:column; gap:12px; }
    .row { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
    .row input.grow { flex:1; min-width:220px; font-family:ui-monospace,Consolas,monospace; }
    textarea { width:100%; min-height:105px; font-family:ui-monospace,Consolas,monospace; font-size:12px; resize:vertical; }
    pre { margin:0; padding:14px; background:#090d16; border:1px solid var(--border); border-radius:10px; font-family:ui-monospace,Consolas,monospace; font-size:12px; line-height:1.5; max-height:300px; overflow:auto; white-space:pre-wrap; word-break:break-word; color:#e2e8f0; }
    .pill { font-size:11px; font-weight:800; padding:3px 9px; border-radius:999px; }
    .ok { background:rgba(16,185,129,0.18); color:#34d399; }
    .err { background:rgba(248,113,113,0.18); color:#fca5a5; }
    .ws-list { display:flex; flex-direction:column; gap:8px; max-height:220px; overflow:auto; padding:14px; }
    .ws-frame { padding:9px 12px; border-radius:10px; background:#090d16; border:1px solid var(--border); font-family:ui-monospace,Consolas,monospace; font-size:12px; }
    @media (max-width:900px) { .grid { grid-template-columns:1fr; } }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <div class="logo">P</div>
      <div>
        <div style="font-weight:800;font-size:17px;">PawLife Backend Engine UI</div>
        <div style="font-size:12px;color:var(--muted);">Node.js + Express + Prisma PostgreSQL + WebSocket Telemetry</div>
      </div>
    </div>
    <div class="nav">
      <span id="sessionPill" class="pill" style="background:rgba(255,255,255,0.08);color:var(--muted);">Guest View</span>
      <a id="authActionLink" class="btn primary" href="/login?next=/backend">Sign In</a>
      <button id="signOutBtn" style="display:none;">Sign Out</button>
      <a class="btn primary" href="/db">Database UI (/db)</a>
      <a class="btn" href="/?format=json" target="_blank" rel="noopener">Raw JSON Index</a>
      <a class="btn" href="https://pawlife-pet-app.vercel.app/" target="_blank" rel="noopener">Live Web App</a>
      <button id="refreshStatusBtn">Refresh Status</button>
    </div>
  </header>

  <div class="wrap">
    <section class="stats">
      <div class="stat-card">
        <div class="stat-label">Backend Health</div>
        <div class="stat-val"><span id="healthDot" class="dot"></span><span id="healthText">Checking...</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Database Engine</div>
        <div class="stat-val" id="dbText">Connecting...</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Write Security</div>
        <div class="stat-val" id="authText">-</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">WebSocket Telemetry</div>
        <div class="stat-val"><span id="wsDot" class="dot off"></span><span id="wsText">Connecting...</span></div>
      </div>
    </section>

    <section class="grid">
      <div class="panel">
        <div class="panel-head">
          <span>Interactive API Endpoints</span>
          <span style="font-size:11px;color:var(--muted);">Click to test</span>
        </div>
        <div id="endpointList" class="ep-list"></div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <span>Interactive API Console</span>
          <div class="row">
            <span id="statusBadge" class="pill ok">Ready</span>
            <span id="latencyBadge" style="font-size:11px;color:var(--muted);"></span>
          </div>
        </div>
        <div class="console-body">
          <div id="epDesc" style="font-size:13px;color:var(--muted);">Select an endpoint on the left and click Run Request.</div>
          <div class="row">
            <span id="activeMethod" class="method GET">GET</span>
            <input id="pathInput" class="grow" value="/api/health" />
            <button id="runBtn" class="primary">Run Request</button>
          </div>
          <div class="row">
            <input id="authInput" class="grow" type="password" placeholder="Optional: Bearer Firebase JWT or x-api-key for POST/PUT/DELETE" />
          </div>
          <div id="bodyGroup" style="display:none;">
            <div style="font-size:11px;font-weight:700;color:var(--muted);margin-bottom:5px;">REQUEST JSON BODY</div>
            <textarea id="bodyInput"></textarea>
          </div>
          <div>
            <div style="font-size:11px;font-weight:700;color:var(--muted);margin-bottom:5px;">LIVE SERVER RESPONSE</div>
            <pre id="responsePre">Click "Run Request" to execute a live API call.</pre>
          </div>
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="panel-head">
        <span>Live WebSocket Telemetry Stream</span>
        <span id="wsEndpointText" style="font-size:11px;color:var(--muted);"></span>
      </div>
      <div id="wsFrames" class="ws-list">
        <div class="ws-frame">Waiting for WebSocket connection...</div>
      </div>
    </section>
  </div>

  <script>
    const BOOT = ${initialConfig};
    const ENDPOINTS = [
      { method: 'GET', path: '/api/health', auth: false, desc: 'Service health, uptime, and PostgreSQL connection check' },
      { method: 'GET', path: '/api/db/overview', auth: false, desc: 'Read-only overview of all 11 Prisma PostgreSQL tables & rows' },
      { method: 'GET', path: '/api/pets', auth: false, desc: 'List active pets with latest smart-collar telemetry ping' },
      { method: 'GET', path: '/api/pets/1', auth: false, desc: 'Full profile for Pet #1 (telemetry, feeding, weights, meds, team)' },
      { method: 'POST', path: '/api/pets', auth: true, desc: 'Create pet profile (requires Firebase ID token or API key)', body: { name: 'Buddy', species: 'Dog', breed: 'Beagle', weight: 12.5 } },
      { method: 'PUT', path: '/api/pets/1/geofence', auth: true, desc: 'Update safe-zone perimeter coordinates and radius (km)', body: { safeLat: 13.0827, safeLng: 80.2707, safeRadiusKm: 0.6 } },
      { method: 'GET', path: '/api/telemetry/latest/1', auth: false, desc: 'Latest smart collar BPM, body temp, steps, battery, and GPS geofence status' },
      { method: 'GET', path: '/api/telemetry/history/1', auth: false, desc: 'Recent 50 smart-collar telemetry readings for Pet #1' },
      { method: 'POST', path: '/api/telemetry', auth: true, desc: 'Ingest collar telemetry frame and broadcast over WebSocket', body: { petId: 1, bpm: 84, bodyTemp: 38.6, steps: 3500, battery: 93 } },
      { method: 'GET', path: '/api/feeding/1', auth: false, desc: 'Meal & nutrition log history for Pet #1' },
      { method: 'POST', path: '/api/feeding', auth: true, desc: 'Record meal log and notify connected WebSocket clients', body: { petId: 1, foodName: 'Salmon Kibble', portionGrams: 180, calories: 340 } },
      { method: 'GET', path: '/api/walks/1', auth: false, desc: 'GPS walk sessions and distance/calorie logs for Pet #1' },
      { method: 'POST', path: '/api/walks', auth: true, desc: 'Save completed walk session from mobile or web', body: { petId: 1, durationSeconds: 900, distanceMeters: 1200, caloriesBurned: 65 } },
      { method: 'GET', path: '/api/family/1', auth: false, desc: 'List co-parents, walkers, and veterinary caregivers for Pet #1' },
      { method: 'POST', path: '/api/family', auth: true, desc: 'Add family caregiver to Pet #1', body: { petId: 1, name: 'Dr. Priya', role: 'Veterinarian', avatarEmoji: '🩺' } },
      { method: 'GET', path: '/api/acoustics/1', auth: false, desc: 'AI bark & mood acoustic analysis events for Pet #1' },
      { method: 'POST', path: '/api/acoustics', auth: true, desc: 'Record acoustic mood event for Pet #1', body: { petId: 1, classification: 'Playful Bark', confidence: 0.94, stressScore: 15, bpmCorrelation: 86 } },
      { method: 'GET', path: '/api/community/posts', auth: false, desc: 'Latest community feed posts ordered by newest' },
      { method: 'POST', path: '/api/community/posts', auth: true, desc: 'Create a community feed post', body: { authorName: 'Shoban', content: 'Evening walk at Semmozhi Park!' } },
      { method: 'POST', path: '/api/community/posts/1/like', auth: true, desc: 'Increment likes counter for post #1' }
    ];

    let selectedIndex = 0;
    const epListEl = document.getElementById('endpointList');
    const pathEl = document.getElementById('pathInput');
    const methodEl = document.getElementById('activeMethod');
    const descEl = document.getElementById('epDesc');
    const bodyGroupEl = document.getElementById('bodyGroup');
    const bodyEl = document.getElementById('bodyInput');
    const authEl = document.getElementById('authInput');
    const respPre = document.getElementById('responsePre');
    const statusBadge = document.getElementById('statusBadge');
    const latencyBadge = document.getElementById('latencyBadge');

    function renderEndpoints() {
      epListEl.replaceChildren();
      ENDPOINTS.forEach((ep, idx) => {
        const btn = document.createElement('button');
        btn.className = 'ep-item' + (idx === selectedIndex ? ' active' : '');
        const left = document.createElement('span');
        left.className = 'ep-left';
        const m = document.createElement('span');
        m.className = 'method ' + ep.method;
        m.textContent = ep.method;
        const p = document.createElement('span');
        p.className = 'ep-path';
        p.textContent = ep.path;
        left.append(m, p);
        const lock = document.createElement('span');
        lock.className = 'lock';
        lock.textContent = ep.auth ? 'Auth' : 'Public';
        btn.append(left, lock);
        btn.onclick = () => selectEndpoint(idx, true);
        epListEl.appendChild(btn);
      });
    }

    function selectEndpoint(idx, autoRun) {
      selectedIndex = idx;
      const ep = ENDPOINTS[idx];
      methodEl.className = 'method ' + ep.method;
      methodEl.textContent = ep.method;
      pathEl.value = ep.path;
      descEl.textContent = ep.desc;
      if (ep.body) {
        bodyGroupEl.style.display = 'block';
        bodyEl.value = JSON.stringify(ep.body, null, 2);
      } else {
        bodyGroupEl.style.display = 'none';
        bodyEl.value = '';
      }
      renderEndpoints();
      if (autoRun && ep.method === 'GET') {
        executeRequest();
      }
    }

    async function executeRequest() {
      const ep = ENDPOINTS[selectedIndex];
      const targetPath = pathEl.value.trim() || ep.path;
      const headers = {};
      const token = authEl.value.trim();
      if (token) {
        if (token.split('.').length === 3) {
          headers['Authorization'] = 'Bearer ' + token;
        } else {
          headers['x-api-key'] = token;
        }
      }
      const fetchOpts = { method: ep.method, headers };
      if (ep.method !== 'GET' && ep.method !== 'DELETE' && bodyEl.value.trim()) {
        headers['Content-Type'] = 'application/json';
        fetchOpts.body = bodyEl.value;
      }

      statusBadge.textContent = 'Running...';
      statusBadge.className = 'pill ok';
      const t0 = performance.now();
      try {
        const res = await fetch(targetPath, fetchOpts);
        const elapsed = Math.round(performance.now() - t0);
        const text = await res.text();
        latencyBadge.textContent = elapsed + ' ms';
        statusBadge.textContent = 'HTTP ' + res.status;
        statusBadge.className = 'pill ' + (res.ok ? 'ok' : 'err');
        try {
          respPre.textContent = JSON.stringify(JSON.parse(text), null, 2);
        } catch {
          respPre.textContent = text;
        }
      } catch (err) {
        statusBadge.textContent = 'Network Error';
        statusBadge.className = 'pill err';
        respPre.textContent = err.message;
      }
    }

    async function loadHealth() {
      const hDot = document.getElementById('healthDot');
      const hText = document.getElementById('healthText');
      const dbText = document.getElementById('dbText');
      const authText = document.getElementById('authText');
      authText.textContent = BOOT.authEnabled ? 'Firebase JWT + API Key (Enforced)' : 'Dev Open Mode';
      try {
        const res = await fetch('/api/health');
        const data = await res.json();
        hDot.className = res.ok ? 'dot' : 'dot off';
        hText.textContent = (data.status || 'healthy').toUpperCase() + ' • v' + (data.version || '1.1.0') + ' (' + (data.uptimeSeconds ?? 0) + 's)';
        dbText.textContent = data.database || 'Connected';
      } catch (err) {
        hDot.className = 'dot off';
        hText.textContent = 'Offline (' + err.message + ')';
        dbText.textContent = 'Unavailable';
      }
    }

    function connectWs() {
      const wsProto = location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsEndpoint = wsProto + '//' + location.host;
      document.getElementById('wsEndpointText').textContent = wsEndpoint;
      const wsDot = document.getElementById('wsDot');
      const wsText = document.getElementById('wsText');
      const framesEl = document.getElementById('wsFrames');
      const ws = new WebSocket(wsEndpoint);
      const pushFrame = (label, body) => {
        const div = document.createElement('div');
        div.className = 'ws-frame';
        div.textContent = '[' + new Date().toLocaleTimeString() + '] ' + label + ' ' + body;
        framesEl.prepend(div);
        while (framesEl.children.length > 8) framesEl.removeChild(framesEl.lastChild);
      };
      ws.onopen = () => {
        wsDot.className = 'dot';
        wsText.textContent = 'Streaming Live';
        framesEl.replaceChildren();
        pushFrame('OPEN', 'Connected to PawLife WebSocket server');
      };
      ws.onmessage = (ev) => pushFrame('FRAME', ev.data);
      ws.onclose = () => {
        wsDot.className = 'dot off';
        wsText.textContent = 'Disconnected';
      };
    }

    async function loadSession() {
      const pill = document.getElementById('sessionPill');
      const link = document.getElementById('authActionLink');
      const outBtn = document.getElementById('signOutBtn');
      try {
        const res = await fetch('/api/auth/session');
        const data = await res.json();
        if (data.authenticated) {
          pill.textContent = 'Signed in: ' + (data.email || data.mode);
          pill.className = 'pill ok';
          link.style.display = 'none';
          outBtn.style.display = 'inline-flex';
        } else {
          pill.textContent = 'Guest View';
          pill.className = 'pill';
          link.style.display = 'inline-flex';
          outBtn.style.display = 'none';
        }
      } catch {
        // Ignore session status check failure
      }
    }

    document.getElementById('signOutBtn').onclick = async () => {
      await fetch('/api/auth/logout', { method: 'POST' });
      location.assign('/login?next=/backend');
    };

    document.getElementById('runBtn').onclick = executeRequest;
    document.getElementById('refreshStatusBtn').onclick = () => { loadHealth(); loadSession(); };
    selectEndpoint(0, true);
    loadHealth();
    loadSession();
    connectWs();
  </script>
</body>
</html>`;
}
