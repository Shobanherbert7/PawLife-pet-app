import React, { useEffect, useState, useMemo } from 'react';
import { Database, RefreshCw, Download, ArrowLeft, Table2, KeyRound, Search } from 'lucide-react';
import { API_BASE_URL, fetchDatabaseOverview } from '../services/api';

function formatCellValue(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

/** Deployed read-only Prisma/PostgreSQL Table & Schema Explorer for PawLife. */
export default function DatabaseExplorerView({ onBack }) {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTable, setSelectedTable] = useState('Pet');
  const [viewMode, setViewMode] = useState('data');
  const [searchQuery, setSearchQuery] = useState('');

  const loadDatabase = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await fetchDatabaseOverview();
      setOverview(payload);
      if (payload?.tables?.length && !payload.tables.some((t) => t.name === selectedTable)) {
        setSelectedTable(payload.tables[0].name);
      }
    } catch (err) {
      setError(err?.message || 'Unable to reach backend database');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDatabase();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentTable = useMemo(() => {
    const list = overview?.tables || [];
    return list.find((t) => t.name === selectedTable) || list[0] || null;
  }, [overview, selectedTable]);

  const columnNames = useMemo(() => {
    if (!currentTable) return [];
    if (currentTable.rows?.length > 0) {
      return Object.keys(currentTable.rows[0]);
    }
    return (currentTable.columns || []).map((c) => c.name);
  }, [currentTable]);

  const filteredRows = useMemo(() => {
    if (!currentTable?.rows) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return currentTable.rows;
    return currentTable.rows.filter((row) =>
      columnNames.some((col) => formatCellValue(row[col]).toLowerCase().includes(q))
    );
  }, [currentTable, columnNames, searchQuery]);

  const handleExportCsv = () => {
    if (!currentTable || !currentTable.rows?.length) return;
    const esc = (v) => `"${formatCellValue(v).replace(/"/g, '""')}"`;
    const csvLines = [
      columnNames.map(esc).join(','),
      ...currentTable.rows.map((row) => columnNames.map((col) => esc(row[col])).join(',')),
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${currentTable.name}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0B0F19', color: '#F8FAFC', display: 'flex', flexDirection: 'column' }}>
      <header style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        padding: '16px 24px',
        background: '#111827',
        borderBottom: '1px solid rgba(255,255,255,0.08)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'rgba(16, 185, 129, 0.16)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#34D399'
          }}>
            <Database size={20} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>PawLife Live Database UI</h1>
            <div style={{ fontSize: '12px', color: '#94A3B8' }}>
              {overview ? `${overview.engine} • ${overview.totalTables} tables • ${overview.totalRecords} records` : `Connecting to ${API_BASE_URL}...`}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={handleExportCsv}
            disabled={!currentTable?.rows?.length}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255,255,255,0.06)',
              color: '#F8FAFC',
              border: '1px solid rgba(255,255,255,0.14)',
              padding: '8px 12px',
              borderRadius: '10px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: currentTable?.rows?.length ? 'pointer' : 'not-allowed'
            }}
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
          <button
            onClick={loadDatabase}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(16, 185, 129, 0.16)',
              color: '#34D399',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              padding: '8px 12px',
              borderRadius: '10px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <RefreshCw size={14} />
            <span>{loading ? 'Loading...' : 'Refresh'}</span>
          </button>
          <button
            onClick={onBack}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'var(--color-primary, #10B981)',
              color: '#042F2E',
              border: 'none',
              padding: '8px 14px',
              borderRadius: '10px',
              fontSize: '12px',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            <ArrowLeft size={14} />
            <span>Open App</span>
          </button>
        </div>
      </header>

      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '250px 1fr', minHeight: 0 }}>
        <aside style={{
          background: '#0F172A',
          borderRight: '1px solid rgba(255,255,255,0.08)',
          padding: '16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          overflowY: 'auto'
        }}>
          <div style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', letterSpacing: '0.7px', padding: '0 8px 6px' }}>
            DATABASE TABLES ({overview?.tables?.length || 11})
          </div>
          {(overview?.tables || []).map((t) => {
            const active = currentTable?.name === t.name;
            return (
              <button
                key={t.name}
                onClick={() => setSelectedTable(t.name)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: active ? '1px solid rgba(16, 185, 129, 0.45)' : '1px solid transparent',
                  background: active ? 'rgba(16, 185, 129, 0.14)' : 'transparent',
                  color: active ? '#6EE7B7' : '#E2E8F0',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: active ? 700 : 500,
                  textAlign: 'left'
                }}
              >
                <span>{t.name}</span>
                <span style={{
                  background: 'rgba(255,255,255,0.08)',
                  color: '#94A3B8',
                  borderRadius: '999px',
                  padding: '2px 8px',
                  fontSize: '11px'
                }}>
                  {t.rowCount}
                </span>
              </button>
            );
          })}
        </aside>

        <main style={{ padding: '20px 24px', overflow: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {error ? (
            <div style={{
              padding: '24px',
              borderRadius: '14px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: '#FCA5A5',
              fontSize: '14px'
            }}>
              <strong>Could not fetch database tables ({error}).</strong>
              <div style={{ marginTop: '6px', color: '#CBD5E1', fontSize: '13px' }}>
                {error.includes('401') || error.includes('403')
                  ? 'Admin access required. Sign in with an authorized Admin Firebase account or open https://pawlife-server.onrender.com/login.'
                  : 'If the Render backend just woke up from free-tier sleep, wait 20–30 seconds and click Refresh.'}
              </div>
            </div>
          ) : loading && !overview ? (
            <div style={{ padding: '48px', textAlign: 'center', color: '#94A3B8', fontSize: '14px' }}>
              Waking cloud PostgreSQL engine and loading tables...
            </div>
          ) : currentTable && (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800 }}>{currentTable.name}</h2>
                  <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '4px' }}>
                    Primary Key: <strong style={{ color: '#FCD34D' }}>{currentTable.primaryKey}</strong>
                    {' • '}
                    {currentTable.foreignKeys?.length ? `FK: ${currentTable.foreignKeys.join(', ')}` : 'Standalone table'}
                    {' • '}
                    Showing {filteredRows.length} of {currentTable.rowCount} rows
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <Search size={14} style={{ position: 'absolute', left: '10px', color: '#64748B' }} />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter table rows..."
                      style={{
                        background: '#1E293B',
                        color: '#F8FAFC',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '9px',
                        padding: '7px 12px 7px 30px',
                        fontSize: '13px'
                      }}
                    />
                  </div>
                  <button
                    onClick={() => setViewMode('data')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '7px 12px',
                      borderRadius: '9px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: viewMode === 'data' ? '1px solid #10B981' : '1px solid rgba(255,255,255,0.12)',
                      background: viewMode === 'data' ? 'rgba(16, 185, 129, 0.16)' : '#1E293B',
                      color: viewMode === 'data' ? '#6EE7B7' : '#CBD5E1'
                    }}
                  >
                    <Table2 size={14} />
                    <span>Table Rows</span>
                  </button>
                  <button
                    onClick={() => setViewMode('schema')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '7px 12px',
                      borderRadius: '9px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: viewMode === 'schema' ? '1px solid #10B981' : '1px solid rgba(255,255,255,0.12)',
                      background: viewMode === 'schema' ? 'rgba(16, 185, 129, 0.16)' : '#1E293B',
                      color: viewMode === 'schema' ? '#6EE7B7' : '#CBD5E1'
                    }}
                  >
                    <KeyRound size={14} />
                    <span>Schema</span>
                  </button>
                </div>
              </div>

              <div style={{
                background: '#111827',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '14px',
                overflow: 'auto',
                maxHeight: 'calc(100vh - 210px)'
              }}>
                {viewMode === 'schema' ? (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ background: '#0F172A', color: '#CBD5E1', textAlign: 'left' }}>
                        <th style={{ padding: '11px 14px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Column</th>
                        <th style={{ padding: '11px 14px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Prisma Type</th>
                        <th style={{ padding: '11px 14px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Key</th>
                        <th style={{ padding: '11px 14px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(currentTable.columns || []).map((col) => (
                        <tr key={col.name} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                          <td style={{ padding: '10px 14px', fontWeight: 600 }}>{col.name}</td>
                          <td style={{ padding: '10px 14px', color: '#93C5FD' }}>{col.type}</td>
                          <td style={{ padding: '10px 14px' }}>
                            {col.key ? (
                              <span style={{
                                padding: '2px 8px',
                                borderRadius: '6px',
                                fontSize: '11px',
                                fontWeight: 800,
                                background: col.key === 'PK' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                                color: col.key === 'PK' ? '#FCD34D' : '#93C5FD'
                              }}>
                                {col.key}
                              </span>
                            ) : '-'}
                          </td>
                          <td style={{ padding: '10px 14px', color: '#94A3B8' }}>{col.notes || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : filteredRows.length === 0 ? (
                  <div style={{ padding: '40px', textAlign: 'center', color: '#94A3B8', fontSize: '14px' }}>
                    {currentTable.rows?.length ? 'No matching rows.' : `No rows in ${currentTable.name} yet.`}
                  </div>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ background: '#0F172A', color: '#CBD5E1', textAlign: 'left' }}>
                        {columnNames.map((colName) => {
                          const meta = (currentTable.columns || []).find((c) => c.name === colName);
                          return (
                            <th key={colName} style={{ padding: '11px 14px', borderBottom: '1px solid rgba(255,255,255,0.08)', whiteSpace: 'nowrap' }}>
                              <span>{colName}</span>
                              {meta?.key && (
                                <span style={{
                                  marginLeft: '6px',
                                  padding: '1px 6px',
                                  borderRadius: '5px',
                                  fontSize: '10px',
                                  fontWeight: 800,
                                  background: meta.key === 'PK' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                                  color: meta.key === 'PK' ? '#FCD34D' : '#93C5FD'
                                }}>
                                  {meta.key}
                                </span>
                              )}
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRows.map((row, idx) => (
                        <tr key={row.id ?? idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                          {columnNames.map((colName) => {
                            const txt = formatCellValue(row[colName]);
                            return (
                              <td
                                key={colName}
                                title={txt}
                                style={{
                                  padding: '10px 14px',
                                  whiteSpace: 'nowrap',
                                  maxWidth: '300px',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  color: row[colName] === null ? '#64748B' : '#F8FAFC'
                                }}
                              >
                                {txt}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
