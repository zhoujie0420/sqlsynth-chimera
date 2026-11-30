/**
 * Zero-dependency in-browser & Node.js relational SQL engine for SQLSynth Chimera.
 * Supports: SELECT (* or columns), FROM <table>, WHERE (AND conditions: =, !=, >, >=, <, <=),
 * ORDER BY <col> [ASC|DESC], LIMIT <n>.
 */

export const DATASETS = {
  server_metrics: [
    { tick: 1, service: "auth-api", region: "us-east", latency_ms: 42, cpu_pct: 28, error_rate: 0.1 },
    { tick: 2, service: "checkout", region: "us-east", latency_ms: 58, cpu_pct: 36, error_rate: 0.2 },
    { tick: 3, service: "search", region: "eu-west", latency_ms: 81, cpu_pct: 49, error_rate: 0.3 },
    { tick: 4, service: "auth-api", region: "ap-east", latency_ms: 49, cpu_pct: 31, error_rate: 0.1 },
    { tick: 5, service: "checkout", region: "us-east", latency_ms: 310, cpu_pct: 88, error_rate: 4.8 },
    { tick: 6, service: "payments", region: "us-east", latency_ms: 465, cpu_pct: 94, error_rate: 7.2 },
    { tick: 7, service: "search", region: "eu-west", latency_ms: 112, cpu_pct: 61, error_rate: 0.9 },
    { tick: 8, service: "auth-api", region: "us-east", latency_ms: 51, cpu_pct: 33, error_rate: 0.2 },
    { tick: 9, service: "payments", region: "eu-west", latency_ms: 74, cpu_pct: 44, error_rate: 0.4 },
    { tick: 10, service: "checkout", region: "ap-east", latency_ms: 92, cpu_pct: 52, error_rate: 0.6 },
    { tick: 11, service: "payments", region: "us-east", latency_ms: 520, cpu_pct: 97, error_rate: 9.1 },
    { tick: 12, service: "auth-api", region: "eu-west", latency_ms: 46, cpu_pct: 29, error_rate: 0.1 },
    { tick: 13, service: "search", region: "ap-east", latency_ms: 69, cpu_pct: 41, error_rate: 0.2 },
    { tick: 14, service: "checkout", region: "eu-west", latency_ms: 63, cpu_pct: 39, error_rate: 0.2 },
    { tick: 15, service: "payments", region: "ap-east", latency_ms: 138, cpu_pct: 67, error_rate: 1.4 },
    { tick: 16, service: "auth-api", region: "us-east", latency_ms: 39, cpu_pct: 26, error_rate: 0.1 },
  ],
  earthquakes: [
    { id: 1, zone: "Japan Trench", magnitude: 4.2, depth_km: 38, energy_idx: 22 },
    { id: 2, zone: "Chile Ridge", magnitude: 5.1, depth_km: 52, energy_idx: 48 },
    { id: 3, zone: "Aleutian Arc", magnitude: 3.8, depth_km: 24, energy_idx: 15 },
    { id: 4, zone: "Sumatra Fault", magnitude: 6.4, depth_km: 19, energy_idx: 89 },
    { id: 5, zone: "Cascadia", magnitude: 3.4, depth_km: 14, energy_idx: 11 },
    { id: 6, zone: "Kermadec", magnitude: 5.7, depth_km: 84, energy_idx: 64 },
    { id: 7, zone: "Tonga Trench", magnitude: 6.8, depth_km: 12, energy_idx: 96 },
    { id: 8, zone: "Aegean Sea", magnitude: 4.5, depth_km: 31, energy_idx: 29 },
    { id: 9, zone: "San Andreas", magnitude: 4.9, depth_km: 11, energy_idx: 39 },
    { id: 10, zone: "Kuril Islands", magnitude: 5.9, depth_km: 45, energy_idx: 73 },
    { id: 11, zone: "Java Trench", magnitude: 4.6, depth_km: 62, energy_idx: 33 },
    { id: 12, zone: "Alaska Gulf", magnitude: 5.3, depth_km: 27, energy_idx: 55 },
  ],
  exoplanets: [
    { idx: 1, name: "Kepler-186f", orbit_days: 129.9, radius_earth: 1.17, temp_k: 188 },
    { idx: 2, name: "TRAPPIST-1e", orbit_days: 6.1, radius_earth: 0.92, temp_k: 251 },
    { idx: 3, name: "Proxima-b", orbit_days: 11.2, radius_earth: 1.07, temp_k: 234 },
    { idx: 4, name: "K2-18b", orbit_days: 32.9, radius_earth: 2.61, temp_k: 284 },
    { idx: 5, name: "TOI-700d", orbit_days: 37.4, radius_earth: 1.19, temp_k: 268 },
    { idx: 6, name: "HD-189733b", orbit_days: 2.2, radius_earth: 12.7, temp_k: 1201 },
    { idx: 7, name: "55-Cancri-e", orbit_days: 0.74, radius_earth: 1.87, temp_k: 1958 },
    { idx: 8, name: "LHS-1140b", orbit_days: 24.7, radius_earth: 1.73, temp_k: 226 },
    { idx: 9, name: "WASP-12b", orbit_days: 1.09, radius_earth: 21.3, temp_k: 2580 },
    { idx: 10, name: "GJ-667Cc", orbit_days: 28.1, radius_earth: 1.54, temp_k: 277 },
  ],
};

function parseLiteral(raw) {
  const s = raw.trim();
  if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
    return s.slice(1, -1);
  }
  const n = Number(s);
  return Number.isNaN(n) ? s : n;
}

function evalCondition(row, clause) {
  const m = clause.trim().match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*(!=|>=|<=|=|>|<)\s*(.+)$/);
  if (!m) throw new Error(`Invalid WHERE condition: "${clause.trim()}"`);
  const [, col, op, rawVal] = m;
  const left = row[col];
  const right = parseLiteral(rawVal);
  switch (op) {
    case "=": return left == right;
    case "!=": return left != right;
    case ">": return Number(left) > Number(right);
    case ">=": return Number(left) >= Number(right);
    case "<": return Number(left) < Number(right);
    case "<=": return Number(left) <= Number(right);
    default: return false;
  }
}

export function executeSql(query, customTables = {}) {
  const t0 = performance.now();
  const clean = query.trim().replace(/;+$/, "").replace(/\s+/g, " ");
  const rx = /^SELECT\s+(.+?)\s+FROM\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+(ASC|DESC))?)?(?:\s+LIMIT\s+(\d+))?$/i;
  const match = clean.match(rx);
  if (!match) {
    throw new Error("Syntax error. Expected: SELECT <cols|*> FROM <table> [WHERE ...] [ORDER BY <col> ASC|DESC] [LIMIT <n>]");
  }

  const [, selectPart, tableName, wherePart, orderCol, orderDir, limitStr] = match;
  const tables = { ...DATASETS, ...customTables };
  const sourceRows = tables[tableName];
  if (!sourceRows) {
    throw new Error(`Unknown table "${tableName}". Available: ${Object.keys(tables).join(", ")}`);
  }

  let rows = sourceRows.map((r) => ({ ...r }));

  if (wherePart) {
    const conds = wherePart.split(/\s+AND\s+/i);
    rows = rows.filter((row) => conds.every((c) => evalCondition(row, c)));
  }

  if (orderCol) {
    const dir = (orderDir || "ASC").toUpperCase() === "DESC" ? -1 : 1;
    rows.sort((a, b) => {
      const av = a[orderCol];
      const bv = b[orderCol];
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av ?? "").localeCompare(String(bv ?? "")) * dir;
    });
  }

  if (limitStr) {
    rows = rows.slice(0, Math.max(0, Number(limitStr)));
  }

  const allCols = sourceRows.length > 0 ? Object.keys(sourceRows[0]) : [];
  const columns =
    selectPart.trim() === "*"
      ? allCols
      : selectPart.split(",").map((c) => c.trim()).filter(Boolean);

  const projected = rows.map((r) => {
    const obj = {};
    for (const c of columns) obj[c] = r[c];
    return obj;
  });

  const numericColumns = columns.filter(
    (c) => projected.length > 0 && typeof projected[0][c] === "number"
  );

  const stats = {};
  for (const c of numericColumns) {
    const vals = projected.map((r) => Number(r[c]));
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    stats[c] = { min, max, avg: Number(avg.toFixed(2)) };
  }

  return {
    table: tableName,
    columns,
    numericColumns,
    rows: projected,
    stats,
    executionMs: Number((performance.now() - t0).toFixed(2)),
  };
}
