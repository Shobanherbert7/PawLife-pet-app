import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { isAuthorizedRequest } from '../middleware/auth';
import { handleRouteError } from '../utils/validation';

interface ColumnMeta {
  name: string;
  type: string;
  key?: 'PK' | 'FK' | 'UNIQUE';
  notes?: string;
}

interface TableSchemaMeta {
  name: string;
  primaryKey: string;
  foreignKeys: string[];
  columns: ColumnMeta[];
}

const TABLE_SCHEMAS: Record<string, TableSchemaMeta> = {
  User: {
    name: 'User',
    primaryKey: 'id',
    foreignKeys: [],
    columns: [
      { name: 'id', type: 'String', key: 'PK', notes: 'cuid()' },
      { name: 'email', type: 'String', key: 'UNIQUE', notes: 'Masked unless authenticated' },
      { name: 'name', type: 'String' },
      { name: 'avatar', type: 'String?' },
      { name: 'role', type: 'String', notes: 'Default: OWNER' },
      { name: 'createdAt', type: 'DateTime' },
      { name: 'updatedAt', type: 'DateTime' },
    ],
  },
  Pet: {
    name: 'Pet',
    primaryKey: 'id',
    foreignKeys: ['ownerId -> User.id'],
    columns: [
      { name: 'id', type: 'Int', key: 'PK', notes: 'autoincrement()' },
      { name: 'name', type: 'String' },
      { name: 'species', type: 'String' },
      { name: 'breed', type: 'String' },
      { name: 'gender', type: 'String' },
      { name: 'weight', type: 'Float' },
      { name: 'microchipId', type: 'String?' },
      { name: 'safeLat', type: 'Float' },
      { name: 'safeLng', type: 'Float' },
      { name: 'safeRadiusKm', type: 'Float' },
      { name: 'isActive', type: 'Boolean' },
      { name: 'ownerId', type: 'String?', key: 'FK', notes: '-> User.id' },
      { name: 'createdAt', type: 'DateTime' },
    ],
  },
  TelemetryLog: {
    name: 'TelemetryLog',
    primaryKey: 'id',
    foreignKeys: ['petId -> Pet.id'],
    columns: [
      { name: 'id', type: 'Int', key: 'PK' },
      { name: 'petId', type: 'Int', key: 'FK', notes: '-> Pet.id (Cascade)' },
      { name: 'bpm', type: 'Int' },
      { name: 'bodyTemp', type: 'Float' },
      { name: 'steps', type: 'Int' },
      { name: 'battery', type: 'Int' },
      { name: 'latitude', type: 'Float' },
      { name: 'longitude', type: 'Float' },
      { name: 'isSafe', type: 'Boolean' },
      { name: 'timestamp', type: 'DateTime' },
    ],
  },
  FeedingLog: {
    name: 'FeedingLog',
    primaryKey: 'id',
    foreignKeys: ['petId -> Pet.id'],
    columns: [
      { name: 'id', type: 'Int', key: 'PK' },
      { name: 'petId', type: 'Int', key: 'FK', notes: '-> Pet.id (Cascade)' },
      { name: 'foodName', type: 'String' },
      { name: 'portionGrams', type: 'Float' },
      { name: 'calories', type: 'Int?' },
      { name: 'fedAt', type: 'DateTime' },
    ],
  },
  WalkSession: {
    name: 'WalkSession',
    primaryKey: 'id',
    foreignKeys: ['petId -> Pet.id'],
    columns: [
      { name: 'id', type: 'Int', key: 'PK' },
      { name: 'petId', type: 'Int', key: 'FK', notes: '-> Pet.id (Cascade)' },
      { name: 'startTime', type: 'DateTime' },
      { name: 'endTime', type: 'DateTime' },
      { name: 'durationSeconds', type: 'Int' },
      { name: 'distanceMeters', type: 'Float' },
      { name: 'caloriesBurned', type: 'Int' },
      { name: 'createdAt', type: 'DateTime' },
    ],
  },
  WeightRecord: {
    name: 'WeightRecord',
    primaryKey: 'id',
    foreignKeys: ['petId -> Pet.id'],
    columns: [
      { name: 'id', type: 'Int', key: 'PK' },
      { name: 'petId', type: 'Int', key: 'FK', notes: '-> Pet.id (Cascade)' },
      { name: 'weightKg', type: 'Float' },
      { name: 'recordedAt', type: 'DateTime' },
    ],
  },
  Medication: {
    name: 'Medication',
    primaryKey: 'id',
    foreignKeys: ['petId -> Pet.id'],
    columns: [
      { name: 'id', type: 'Int', key: 'PK' },
      { name: 'petId', type: 'Int', key: 'FK', notes: '-> Pet.id (Cascade)' },
      { name: 'name', type: 'String' },
      { name: 'dosage', type: 'String' },
      { name: 'frequency', type: 'String' },
      { name: 'nextDue', type: 'DateTime' },
      { name: 'isCompleted', type: 'Boolean' },
    ],
  },
  FamilyMember: {
    name: 'FamilyMember',
    primaryKey: 'id',
    foreignKeys: ['petId -> Pet.id', 'userId -> User.id'],
    columns: [
      { name: 'id', type: 'Int', key: 'PK' },
      { name: 'petId', type: 'Int', key: 'FK', notes: '-> Pet.id (Cascade)' },
      { name: 'userId', type: 'String?', key: 'FK', notes: '-> User.id' },
      { name: 'name', type: 'String' },
      { name: 'role', type: 'String' },
      { name: 'avatarEmoji', type: 'String' },
      { name: 'createdAt', type: 'DateTime' },
    ],
  },
  CommunityPost: {
    name: 'CommunityPost',
    primaryKey: 'id',
    foreignKeys: [],
    columns: [
      { name: 'id', type: 'Int', key: 'PK' },
      { name: 'authorName', type: 'String' },
      { name: 'authorAvatar', type: 'String' },
      { name: 'content', type: 'String' },
      { name: 'likesCount', type: 'Int' },
      { name: 'createdAt', type: 'DateTime' },
    ],
  },
  AcousticEvent: {
    name: 'AcousticEvent',
    primaryKey: 'id',
    foreignKeys: ['petId -> Pet.id'],
    columns: [
      { name: 'id', type: 'Int', key: 'PK' },
      { name: 'petId', type: 'Int', key: 'FK', notes: '-> Pet.id (Cascade)' },
      { name: 'classification', type: 'String' },
      { name: 'confidence', type: 'Float' },
      { name: 'stressScore', type: 'Int' },
      { name: 'bpmCorrelation', type: 'Int' },
      { name: 'timestamp', type: 'DateTime' },
    ],
  },
  MarketplaceOrder: {
    name: 'MarketplaceOrder',
    primaryKey: 'id',
    foreignKeys: ['userId -> User.id'],
    columns: [
      { name: 'id', type: 'Int', key: 'PK' },
      { name: 'userId', type: 'String', key: 'FK', notes: '-> User.id' },
      { name: 'totalAmount', type: 'Float' },
      { name: 'status', type: 'String' },
      { name: 'itemsJson', type: 'String' },
      { name: 'createdAt', type: 'DateTime' },
    ],
  },
};

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return '***';
  const prefix = local.slice(0, 2);
  return `${prefix}***@${domain}`;
}

const router = Router();

/** Read-only database table overview for the deployed Database Explorer UI. */
router.get('/overview', async (req: Request, res: Response) => {
  try {
    const authorized = await isAuthorizedRequest(req);
    const takeLimit = 50;

    const [
      userCount, users,
      petCount, pets,
      telemetryCount, telemetry,
      feedingCount, feedings,
      walkCount, walks,
      weightCount, weights,
      medCount, meds,
      familyCount, family,
      postCount, posts,
      acousticCount, acoustics,
      orderCount, orders,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.findMany({ take: takeLimit, orderBy: { createdAt: 'desc' } }),
      prisma.pet.count(),
      prisma.pet.findMany({ take: takeLimit, orderBy: { id: 'asc' } }),
      prisma.telemetryLog.count(),
      prisma.telemetryLog.findMany({ take: takeLimit, orderBy: { timestamp: 'desc' } }),
      prisma.feedingLog.count(),
      prisma.feedingLog.findMany({ take: takeLimit, orderBy: { fedAt: 'desc' } }),
      prisma.walkSession.count(),
      prisma.walkSession.findMany({ take: takeLimit, orderBy: { createdAt: 'desc' } }),
      prisma.weightRecord.count(),
      prisma.weightRecord.findMany({ take: takeLimit, orderBy: { recordedAt: 'desc' } }),
      prisma.medication.count(),
      prisma.medication.findMany({ take: takeLimit, orderBy: { nextDue: 'asc' } }),
      prisma.familyMember.count(),
      prisma.familyMember.findMany({ take: takeLimit, orderBy: { id: 'asc' } }),
      prisma.communityPost.count(),
      prisma.communityPost.findMany({ take: takeLimit, orderBy: { createdAt: 'desc' } }),
      prisma.acousticEvent.count(),
      prisma.acousticEvent.findMany({ take: takeLimit, orderBy: { timestamp: 'desc' } }),
      prisma.marketplaceOrder.count(),
      prisma.marketplaceOrder.findMany({ take: takeLimit, orderBy: { createdAt: 'desc' } }),
    ]);

    const safeUsers = users.map((u) => ({
      ...u,
      email: authorized ? u.email : maskEmail(u.email),
    }));

    const rowsByTable: Record<string, { rowCount: number; rows: unknown[] }> = {
      User: { rowCount: userCount, rows: safeUsers },
      Pet: { rowCount: petCount, rows: pets },
      TelemetryLog: { rowCount: telemetryCount, rows: telemetry },
      FeedingLog: { rowCount: feedingCount, rows: feedings },
      WalkSession: { rowCount: walkCount, rows: walks },
      WeightRecord: { rowCount: weightCount, rows: weights },
      Medication: { rowCount: medCount, rows: meds },
      FamilyMember: { rowCount: familyCount, rows: family },
      CommunityPost: { rowCount: postCount, rows: posts },
      AcousticEvent: { rowCount: acousticCount, rows: acoustics },
      MarketplaceOrder: { rowCount: orderCount, rows: orders },
    };

    const tables = Object.values(TABLE_SCHEMAS).map((schema) => ({
      ...schema,
      rowCount: rowsByTable[schema.name].rowCount,
      rows: rowsByTable[schema.name].rows,
    }));

    const totalRecords = tables.reduce((acc, t) => acc + t.rowCount, 0);
    const isPostgres = process.env.DATABASE_URL?.trim().startsWith('postgres');

    res.json({
      engine: isPostgres ? 'PostgreSQL (Render pawlife-db / Prisma)' : 'SQLite (Local / Prisma)',
      readOnly: true,
      authorizedView: authorized,
      totalTables: tables.length,
      totalRecords,
      generatedAt: new Date().toISOString(),
      tables,
    });
  } catch (error) {
    handleRouteError(res, 'Failed to load database overview', error);
  }
});

/** Renders a self-contained dark-mode Database Explorer UI at GET /db. */
export function renderDatabaseUiHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>PawLife Database Explorer UI</title>
  <style>
    :root { --bg:#0b0f19; --panel:#111827; --card:#1e293b; --border:rgba(255,255,255,0.1); --text:#f8fafc; --muted:#94a3b8; --accent:#10b981; }
    * { box-sizing: border-box; }
    body { margin:0; font-family: system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:var(--bg); color:var(--text); min-height:100vh; display:flex; flex-direction:column; }
    header { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; padding:14px 22px; background:var(--panel); border-bottom:1px solid var(--border); }
    .brand { display:flex; align-items:center; gap:10px; font-weight:800; font-size:17px; }
    .pill { background:rgba(16,185,129,0.14); color:#34d399; border:1px solid rgba(16,185,129,0.35); border-radius:999px; padding:4px 12px; font-size:12px; font-weight:700; }
    .controls { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
    button, input { font:inherit; border-radius:9px; border:1px solid var(--border); background:var(--card); color:var(--text); padding:7px 12px; font-size:13px; }
    button { cursor:pointer; font-weight:600; }
    button.primary { background:var(--accent); color:#042f2e; border-color:transparent; }
    button.active { background:rgba(16,185,129,0.2); border-color:var(--accent); color:#6ee7b7; }
    .layout { flex:1; display:grid; grid-template-columns:250px 1fr; min-height:0; }
    aside { background:var(--panel); border-right:1px solid var(--border); padding:14px; overflow:auto; display:flex; flex-direction:column; gap:6px; }
    .table-btn { width:100%; display:flex; justify-content:space-between; align-items:center; padding:9px 12px; border-radius:10px; background:transparent; border:1px solid transparent; color:var(--text); text-align:left; }
    .table-btn.selected { background:rgba(16,185,129,0.16); border-color:rgba(16,185,129,0.45); color:#6ee7b7; }
    .count { background:rgba(255,255,255,0.08); border-radius:999px; padding:2px 8px; font-size:11px; color:var(--muted); }
    main { padding:18px 22px; overflow:auto; display:flex; flex-direction:column; gap:14px; }
    .meta { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; }
    .grid-wrap { background:var(--panel); border:1px solid var(--border); border-radius:14px; overflow:auto; max-height:calc(100vh - 185px); }
    table { width:100%; border-collapse:collapse; font-size:13px; }
    th, td { padding:10px 14px; border-bottom:1px solid var(--border); text-align:left; white-space:nowrap; max-width:340px; overflow:hidden; text-overflow:ellipsis; }
    th { background:#0f172a; color:#cbd5e1; position:sticky; top:0; font-size:12px; text-transform:uppercase; letter-spacing:0.4px; }
    tr:hover td { background:rgba(255,255,255,0.03); }
    .badge { font-size:10px; font-weight:800; padding:2px 6px; border-radius:6px; margin-left:6px; background:rgba(59,130,246,0.2); color:#93c5fd; }
    .badge.pk { background:rgba(245,158,11,0.2); color:#fcd34d; }
    .empty { padding:36px; text-align:center; color:var(--muted); }
    @media (max-width:780px) { .layout { grid-template-columns:1fr; } aside { max-height:210px; } }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <span>PawLife Database UI</span>
      <span id="enginePill" class="pill">Connecting...</span>
    </div>
    <div class="controls">
      <input id="searchBox" type="search" placeholder="Filter rows..." />
      <button id="dataModeBtn" class="active">Table Rows</button>
      <button id="schemaModeBtn">Schema (Columns &amp; Keys)</button>
      <button id="csvBtn">Export CSV</button>
      <a href="/backend" style="text-decoration:none;border-radius:9px;border:1px solid var(--border);background:var(--card);color:var(--text);padding:7px 12px;font-size:13px;font-weight:600;">Backend UI</a>
      <button id="dbLogoutBtn">Admin Sign Out</button>
      <button id="refreshBtn" class="primary">Refresh</button>
    </div>
  </header>
  <div class="layout">
    <aside id="sidebar"></aside>
    <main>
      <div class="meta">
        <div>
          <h2 id="tableTitle" style="margin:0;font-size:20px;">Loading...</h2>
          <div id="tableSubtitle" style="font-size:12px;color:var(--muted);margin-top:4px;"></div>
        </div>
        <div id="summaryText" style="font-size:12px;color:var(--muted);"></div>
      </div>
      <div id="tableContainer" class="grid-wrap"></div>
    </main>
  </div>
  <script>
    const state = { data: null, selected: 'Pet', mode: 'data', query: '' };
    const sidebarEl = document.getElementById('sidebar');
    const titleEl = document.getElementById('tableTitle');
    const subtitleEl = document.getElementById('tableSubtitle');
    const summaryEl = document.getElementById('summaryText');
    const engineEl = document.getElementById('enginePill');
    const containerEl = document.getElementById('tableContainer');
    const searchEl = document.getElementById('searchBox');
    const dataBtn = document.getElementById('dataModeBtn');
    const schemaBtn = document.getElementById('schemaModeBtn');

    function cellText(v) {
      if (v === null || v === undefined) return 'null';
      if (typeof v === 'object') return JSON.stringify(v);
      return String(v);
    }

    function render() {
      if (!state.data) return;
      const tables = state.data.tables || [];
      const current = tables.find(t => t.name === state.selected) || tables[0];
      if (!current) return;
      state.selected = current.name;

      engineEl.textContent = state.data.engine + ' • Read-Only';
      summaryEl.textContent = state.data.totalTables + ' tables • ' + state.data.totalRecords + ' total records';

      sidebarEl.replaceChildren();
      tables.forEach(t => {
        const btn = document.createElement('button');
        btn.className = 'table-btn' + (t.name === current.name ? ' selected' : '');
        const label = document.createElement('span');
        label.textContent = t.name;
        const cnt = document.createElement('span');
        cnt.className = 'count';
        cnt.textContent = String(t.rowCount);
        btn.append(label, cnt);
        btn.onclick = () => { state.selected = t.name; render(); };
        sidebarEl.appendChild(btn);
      });

      titleEl.textContent = current.name;
      const fks = current.foreignKeys.length ? 'FK: ' + current.foreignKeys.join(', ') : 'No foreign keys';
      subtitleEl.textContent = 'Primary Key: ' + current.primaryKey + ' • ' + fks + ' • Showing up to 50 rows (' + current.rowCount + ' total)';

      dataBtn.className = state.mode === 'data' ? 'active' : '';
      schemaBtn.className = state.mode === 'schema' ? 'active' : '';

      const q = state.query.trim().toLowerCase();
      const tbl = document.createElement('table');
      const thead = document.createElement('thead');
      const hr = document.createElement('tr');
      const tbody = document.createElement('tbody');

      if (state.mode === 'schema') {
        ['Column', 'Prisma Type', 'Key', 'Notes'].forEach(col => {
          const th = document.createElement('th');
          th.textContent = col;
          hr.appendChild(th);
        });
        thead.appendChild(hr);
        current.columns.forEach(c => {
          const tr = document.createElement('tr');
          [c.name, c.type, c.key || '-', c.notes || '-'].forEach(val => {
            const td = document.createElement('td');
            td.textContent = val;
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
        tbl.append(thead, tbody);
        containerEl.replaceChildren(tbl);
        return;
      }

      const colNames = current.rows.length ? Object.keys(current.rows[0]) : current.columns.map(c => c.name);
      colNames.forEach(name => {
        const th = document.createElement('th');
        th.textContent = name;
        const colMeta = current.columns.find(c => c.name === name);
        if (colMeta && colMeta.key) {
          const b = document.createElement('span');
          b.className = 'badge' + (colMeta.key === 'PK' ? ' pk' : '');
          b.textContent = colMeta.key;
          th.appendChild(b);
        }
        hr.appendChild(th);
      });
      thead.appendChild(hr);

      const filtered = current.rows.filter(r => !q || colNames.some(k => cellText(r[k]).toLowerCase().includes(q)));
      if (!filtered.length) {
        const empty = document.createElement('div');
        empty.className = 'empty';
        empty.textContent = current.rows.length ? 'No matching rows.' : 'No rows in ' + current.name + ' yet.';
        containerEl.replaceChildren(empty);
        return;
      }

      filtered.forEach(r => {
        const tr = document.createElement('tr');
        colNames.forEach(k => {
          const td = document.createElement('td');
          const txt = cellText(r[k]);
          td.textContent = txt;
          td.title = txt;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      tbl.append(thead, tbody);
      containerEl.replaceChildren(tbl);
    }

    async function load() {
      engineEl.textContent = 'Loading...';
      try {
        const res = await fetch('/api/db/overview');
        if (!res.ok) throw new Error('HTTP ' + res.status);
        state.data = await res.json();
        render();
      } catch (err) {
        engineEl.textContent = 'Error';
        const empty = document.createElement('div');
        empty.className = 'empty';
        empty.textContent = 'Failed to load database overview: ' + err.message;
        containerEl.replaceChildren(empty);
      }
    }

    dataBtn.onclick = () => { state.mode = 'data'; render(); };
    schemaBtn.onclick = () => { state.mode = 'schema'; render(); };
    searchEl.oninput = (e) => { state.query = e.target.value; render(); };
    document.getElementById('refreshBtn').onclick = load;
    document.getElementById('dbLogoutBtn').onclick = async () => {
      await fetch('/api/auth/logout', { method: 'POST' });
      location.assign('/login?next=/db');
    };
    document.getElementById('csvBtn').onclick = () => {
      const t = (state.data && state.data.tables || []).find(x => x.name === state.selected);
      if (!t || !t.rows.length) return;
      const cols = Object.keys(t.rows[0]);
      const esc = v => '"' + cellText(v).replace(/"/g, '""') + '"';
      const csv = [cols.map(esc).join(',')].concat(t.rows.map(r => cols.map(c => esc(r[c])).join(','))).join('\\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
      a.download = t.name + '.csv';
      a.click();
    };
    load();
  </script>
</body>
</html>`;
}

export default router;
