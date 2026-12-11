/* =========================================================================
 * Expansion Phase C Specialized Inspector Engines:
 * 1. GeoJSON Validator, BBox & SVG Geometry Projector (RFC 7946)
 * 2. HAR (HTTP Archive) Network Waterfall Analyzer
 * 3. OpenAPI / Swagger 3.x / 2.0 Spec Explorer
 * 4. AWS IAM Policy Structural & Security Linter
 * ========================================================================= */

/* ---------------- 1. GeoJSON Viewer & Validator ---------------- */

export interface GeoShape {
  kind: 'point' | 'line' | 'polygon';
  label: string;
  coords: [number, number][];
}

export interface GeoJsonReport {
  type: string;
  featureCount: number;
  vertexCount: number;
  bbox: [number, number, number, number] | null; // [minLon, minLat, maxLon, maxLat]
  issues: { severity: 'error' | 'warning'; message: string }[];
  shapes: GeoShape[];
}

const VALID_GEO_TYPES = new Set([
  'FeatureCollection',
  'Feature',
  'Point',
  'MultiPoint',
  'LineString',
  'MultiLineString',
  'Polygon',
  'MultiPolygon',
  'GeometryCollection',
]);

export function analyzeGeoJson(raw: string): { report?: GeoJsonReport; error?: string } {
  if (!raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const issues: { severity: 'error' | 'warning'; message: string }[] = [];
    const shapes: GeoShape[] = [];
    let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;
    let vertexCount = 0;

    const rootType = typeof parsed?.type === 'string' ? parsed.type : 'Unknown';
    if (!VALID_GEO_TYPES.has(rootType)) {
      issues.push({ severity: 'error', message: `Invalid GeoJSON root "type": "${rootType}".` });
    }

    const recordCoord = (c: unknown): [number, number] | null => {
      if (!Array.isArray(c) || c.length < 2 || typeof c[0] !== 'number' || typeof c[1] !== 'number') {
        issues.push({ severity: 'error', message: 'Invalid coordinate pair; expected [longitude, latitude].' });
        return null;
      }
      const [lon, lat] = c;
      if (lon < -180 || lon > 180) issues.push({ severity: 'warning', message: `Longitude ${lon} outside [-180, 180].` });
      if (lat < -90 || lat > 90) issues.push({ severity: 'warning', message: `Latitude ${lat} outside [-90, 90].` });
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
      vertexCount++;
      return [lon, lat];
    };

    const visitGeometry = (geom: Record<string, unknown> | null | undefined, label: string) => {
      if (!geom || typeof geom !== 'object') return;
      const t = geom.type;
      const coords = geom.coordinates;
      if (t === 'Point') {
        const pt = recordCoord(coords);
        if (pt) shapes.push({ kind: 'point', label, coords: [pt] });
      } else if (t === 'MultiPoint' && Array.isArray(coords)) {
        coords.forEach((c) => {
          const pt = recordCoord(c);
          if (pt) shapes.push({ kind: 'point', label, coords: [pt] });
        });
      } else if (t === 'LineString' && Array.isArray(coords)) {
        const pts = coords.map(recordCoord).filter((x): x is [number, number] => Boolean(x));
        if (pts.length) shapes.push({ kind: 'line', label, coords: pts });
      } else if (t === 'MultiLineString' && Array.isArray(coords)) {
        coords.forEach((line) => {
          if (Array.isArray(line)) {
            const pts = line.map(recordCoord).filter((x): x is [number, number] => Boolean(x));
            if (pts.length) shapes.push({ kind: 'line', label, coords: pts });
          }
        });
      } else if (t === 'Polygon' && Array.isArray(coords)) {
        const outer = coords[0];
        if (Array.isArray(outer)) {
          const pts = outer.map(recordCoord).filter((x): x is [number, number] => Boolean(x));
          if (pts.length >= 3) {
            const first = pts[0];
            const last = pts[pts.length - 1];
            if (first[0] !== last[0] || first[1] !== last[1]) {
              issues.push({ severity: 'warning', message: `Polygon "${label}" ring is not closed (first != last coordinate).` });
            }
            shapes.push({ kind: 'polygon', label, coords: pts });
          }
        }
      } else if (t === 'MultiPolygon' && Array.isArray(coords)) {
        coords.forEach((poly) => {
          if (Array.isArray(poly) && Array.isArray(poly[0])) {
            const pts = (poly[0] as unknown[]).map(recordCoord).filter((x): x is [number, number] => Boolean(x));
            if (pts.length >= 3) shapes.push({ kind: 'polygon', label, coords: pts });
          }
        });
      } else if (t === 'GeometryCollection' && Array.isArray(geom.geometries)) {
        geom.geometries.forEach((g, idx) => visitGeometry(g as Record<string, unknown>, `${label}#${idx + 1}`));
      }
    };

    let featureCount = 0;
    if (rootType === 'FeatureCollection' && Array.isArray(parsed.features)) {
      featureCount = parsed.features.length;
      parsed.features.forEach((f, idx) => {
        const feat = f as Record<string, unknown>;
        const props = (feat.properties ?? {}) as Record<string, unknown>;
        const label = String(props.name ?? props.title ?? props.id ?? `Feature ${idx + 1}`);
        visitGeometry(feat.geometry as Record<string, unknown>, label);
      });
    } else if (rootType === 'Feature') {
      featureCount = 1;
      const props = (parsed.properties ?? {}) as Record<string, unknown>;
      visitGeometry(parsed.geometry as Record<string, unknown>, String(props.name ?? 'Feature 1'));
    } else if (VALID_GEO_TYPES.has(rootType)) {
      featureCount = 1;
      visitGeometry(parsed, rootType);
    }

    const bbox: [number, number, number, number] | null =
      Number.isFinite(minLon) ? [minLon, minLat, maxLon, maxLat] : null;

    return {
      report: {
        type: rootType,
        featureCount,
        vertexCount,
        bbox,
        issues: issues.slice(0, 20),
        shapes,
      },
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Invalid JSON syntax' };
  }
}

/* ---------------- 2. HAR File (HTTP Archive) Analyzer ---------------- */

export interface HarEntrySummary {
  id: number;
  method: string;
  url: string;
  path: string;
  status: number;
  mimeType: string;
  timeMs: number;
  sizeBytes: number;
  requestHeaders: { name: string; value: string }[];
  responseHeaders: { name: string; value: string }[];
  responseBody: string;
}

export interface HarReport {
  entries: HarEntrySummary[];
  totalTimeMs: number;
  maxTimeMs: number;
  totalBytes: number;
  errorCount: number;
}

export function analyzeHarJson(raw: string): { report?: HarReport; error?: string } {
  if (!raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw) as { log?: { entries?: Record<string, unknown>[] } };
    const rawEntries = parsed?.log?.entries;
    if (!Array.isArray(rawEntries)) {
      return { error: 'Not a valid HAR file: missing log.entries array.' };
    }

    let totalTimeMs = 0;
    let maxTimeMs = 1;
    let totalBytes = 0;
    let errorCount = 0;

    const entries: HarEntrySummary[] = rawEntries.map((e, i) => {
      const req = (e.request ?? {}) as Record<string, unknown>;
      const res = (e.response ?? {}) as Record<string, unknown>;
      const content = (res.content ?? {}) as Record<string, unknown>;
      const url = String(req.url ?? '');
      let path = url;
      try {
        const u = new URL(url);
        path = `${u.pathname}${u.search}`;
      } catch {
        // keep raw url
      }
      const status = Number(res.status ?? 0);
      const timeMs = Math.max(0, Math.round(Number(e.time ?? 0)));
      const sizeBytes = Math.max(0, Number(content.size ?? res.bodySize ?? 0));
      totalTimeMs += timeMs;
      if (timeMs > maxTimeMs) maxTimeMs = timeMs;
      totalBytes += sizeBytes;
      if (status >= 400) errorCount++;

      let responseBody = typeof content.text === 'string' ? content.text : '';
      if (responseBody && String(content.mimeType ?? '').includes('json')) {
        try {
          responseBody = JSON.stringify(JSON.parse(responseBody), null, 2);
        } catch {
          // keep raw
        }
      }

      return {
        id: i + 1,
        method: String(req.method ?? 'GET').toUpperCase(),
        url,
        path,
        status,
        mimeType: String(content.mimeType ?? 'unknown'),
        timeMs,
        sizeBytes,
        requestHeaders: Array.isArray(req.headers) ? (req.headers as { name: string; value: string }[]) : [],
        responseHeaders: Array.isArray(res.headers) ? (res.headers as { name: string; value: string }[]) : [],
        responseBody,
      };
    });

    return { report: { entries, totalTimeMs, maxTimeMs, totalBytes, errorCount } };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Invalid HAR JSON' };
  }
}

/* ---------------- 3. OpenAPI / Swagger JSON Inspector ---------------- */

export interface OpenApiEndpoint {
  id: string;
  method: string;
  path: string;
  summary: string;
  tags: string[];
  parameters: { name: string; in: string; required: boolean }[];
  responses: { code: string; description: string }[];
  rawOperation: string;
}

export interface OpenApiReport {
  specVersion: string;
  title: string;
  version: string;
  description: string;
  servers: string[];
  endpoints: OpenApiEndpoint[];
  schemaNames: string[];
}

const HTTP_METHODS = new Set(['get', 'post', 'put', 'patch', 'delete', 'head', 'options']);

export function analyzeOpenApiSpec(raw: string): { report?: OpenApiReport; error?: string } {
  if (!raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const specVersion = String(parsed.openapi ?? parsed.swagger ?? '');
    if (!specVersion) {
      return { error: 'Missing "openapi" (3.x) or "swagger" (2.0) version field.' };
    }
    const info = (parsed.info ?? {}) as Record<string, unknown>;
    const servers = Array.isArray(parsed.servers)
      ? (parsed.servers as Record<string, unknown>[]).map((s) => String(s.url ?? ''))
      : parsed.host
        ? [`https://${parsed.host}${parsed.basePath ?? ''}`]
        : [];

    const endpoints: OpenApiEndpoint[] = [];
    const paths = (parsed.paths ?? {}) as Record<string, Record<string, unknown>>;

    for (const [pathKey, methodsObj] of Object.entries(paths)) {
      if (!methodsObj || typeof methodsObj !== 'object') continue;
      for (const [mKey, opVal] of Object.entries(methodsObj)) {
        if (!HTTP_METHODS.has(mKey.toLowerCase()) || !opVal || typeof opVal !== 'object') continue;
        const op = opVal as Record<string, unknown>;
        const params = Array.isArray(op.parameters)
          ? (op.parameters as Record<string, unknown>[]).map((p) => ({
              name: String(p.name ?? ''),
              in: String(p.in ?? 'query'),
              required: Boolean(p.required),
            }))
          : [];
        const resObj = (op.responses ?? {}) as Record<string, Record<string, unknown>>;
        const responses = Object.entries(resObj).map(([code, r]) => ({
          code,
          description: String(r?.description ?? ''),
        }));
        endpoints.push({
          id: `${mKey.toUpperCase()} ${pathKey}`,
          method: mKey.toUpperCase(),
          path: pathKey,
          summary: String(op.summary ?? op.operationId ?? ''),
          tags: Array.isArray(op.tags) ? op.tags.map(String) : [],
          parameters: params,
          responses,
          rawOperation: JSON.stringify(op, null, 2),
        });
      }
    }

    const components = (parsed.components ?? {}) as Record<string, Record<string, unknown>>;
    const schemaSource = components.schemas ?? (parsed.definitions as Record<string, unknown>) ?? {};
    const schemaNames = Object.keys(schemaSource);

    return {
      report: {
        specVersion,
        title: String(info.title ?? 'Untitled API'),
        version: String(info.version ?? '1.0.0'),
        description: String(info.description ?? ''),
        servers,
        endpoints,
        schemaNames,
      },
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Invalid OpenAPI JSON' };
  }
}

/* ---------------- 4. AWS IAM Policy JSON Validator ---------------- */

export interface IamFinding {
  severity: 'error' | 'warning' | 'info';
  statement: string;
  message: string;
}

export function validateAwsIamPolicy(raw: string): {
  valid: boolean;
  statementCount: number;
  findings: IamFinding[];
  parseError?: string;
} {
  if (!raw.trim()) return { valid: true, statementCount: 0, findings: [] };
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(raw) as Record<string, unknown>;
  } catch (err) {
    return {
      valid: false,
      statementCount: 0,
      findings: [],
      parseError: err instanceof Error ? err.message : 'Invalid JSON',
    };
  }

  const findings: IamFinding[] = [];
  if (!parsed.Version) {
    findings.push({ severity: 'warning', statement: 'Root', message: 'Missing "Version". AWS recommends "2012-10-17".' });
  } else if (parsed.Version !== '2012-10-17' && parsed.Version !== '2008-10-17') {
    findings.push({ severity: 'error', statement: 'Root', message: `Invalid Version "${parsed.Version}". Expected "2012-10-17".` });
  }

  const rawStmt = parsed.Statement;
  if (!rawStmt) {
    findings.push({ severity: 'error', statement: 'Root', message: 'Missing required "Statement" block.' });
    return { valid: false, statementCount: 0, findings };
  }

  const statements = Array.isArray(rawStmt) ? rawStmt : [rawStmt];
  statements.forEach((item, idx) => {
    const s = (item ?? {}) as Record<string, unknown>;
    const sid = s.Sid ? `Sid "${s.Sid}"` : `Statement #${idx + 1}`;

    if (s.Effect !== 'Allow' && s.Effect !== 'Deny') {
      findings.push({ severity: 'error', statement: sid, message: `Missing or invalid "Effect" (must be "Allow" or "Deny").` });
    }

    const actions = toArr(s.Action ?? s.NotAction);
    const resources = toArr(s.Resource ?? s.NotResource);

    if (actions.length === 0) {
      findings.push({ severity: 'error', statement: sid, message: 'Statement must include "Action" or "NotAction".' });
    }
    if (resources.length === 0) {
      findings.push({ severity: 'warning', statement: sid, message: 'Missing "Resource" (required for identity-based policies).' });
    }

    if (s.Effect === 'Allow') {
      const hasStarAction = actions.some((a) => a === '*' || a.endsWith(':*'));
      const hasStarResource = resources.includes('*');
      if (actions.includes('*') && hasStarResource) {
        findings.push({
          severity: 'warning',
          statement: sid,
          message: 'High-risk wildcard: Effect "Allow" with Action "*" and Resource "*" grants full Administrator access.',
        });
      } else if (hasStarAction && hasStarResource) {
        findings.push({
          severity: 'warning',
          statement: sid,
          message: 'Broad wildcard: Wildcard service action paired with Resource "*". Scope to specific ARNs when possible.',
        });
      }
      if (s.Principal === '*' || (typeof s.Principal === 'object' && JSON.stringify(s.Principal).includes('"*"'))) {
        findings.push({
          severity: 'warning',
          statement: sid,
          message: 'Public access warning: Effect "Allow" with Principal "*" allows any AWS account or public caller unless restricted by Condition.',
        });
      }
    }

    for (const r of resources) {
      if (r !== '*' && !r.startsWith('arn:')) {
        findings.push({ severity: 'error', statement: sid, message: `Invalid ARN "${r}". Resources must be "*" or start with "arn:".` });
      }
    }
  });

  const hasErrors = findings.some((f) => f.severity === 'error');
  return { valid: !hasErrors, statementCount: statements.length, findings };
}

function toArr(v: unknown): string[] {
  if (!v) return [];
  return Array.isArray(v) ? v.map(String) : [String(v)];
}
