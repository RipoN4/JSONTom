import { jsonrepair } from 'jsonrepair';
import yaml from 'js-yaml';
import Papa from 'papaparse';

/* ---------------- 1. LLM JSON Extractor ---------------- */

export interface ExtractedBlock {
  index: number;
  source: 'fence' | 'inline';
  repaired: boolean;
  formatted: string;
  compact: string;
}

export function extractLlmJsonBlocks(
  raw: string,
  autoRepair = true
): { blocks: ExtractedBlock[]; error?: string } {
  if (!raw.trim()) return { blocks: [] };
  const blocks: ExtractedBlock[] = [];
  const seen = new Set<string>();

  const tryAdd = (candidate: string, source: 'fence' | 'inline') => {
    const trimmed = candidate.trim();
    if (!trimmed) return;
    try {
      const parsed = JSON.parse(trimmed);
      const compact = JSON.stringify(parsed);
      if (seen.has(compact)) return;
      seen.add(compact);
      blocks.push({
        index: blocks.length + 1,
        source,
        repaired: false,
        formatted: JSON.stringify(parsed, null, 2),
        compact,
      });
    } catch {
      if (!autoRepair) return;
      try {
        const fixed = jsonrepair(trimmed);
        const parsed = JSON.parse(fixed);
        if (typeof parsed !== 'object' || parsed === null) return;
        const compact = JSON.stringify(parsed);
        if (seen.has(compact)) return;
        seen.add(compact);
        blocks.push({
          index: blocks.length + 1,
          source,
          repaired: true,
          formatted: JSON.stringify(parsed, null, 2),
          compact,
        });
      } catch {
        // ignore non-json prose
      }
    }
  };

  // Pass 1: Extract fenced ```json ... ``` or ``` ... ``` blocks
  const fenceRegex = /```(?:json|jsonc|json5)?\s*\n([\s\S]*?)```/gi;
  let m: RegExpExecArray | null;
  while ((m = fenceRegex.exec(raw)) !== null) {
    tryAdd(m[1], 'fence');
  }

  // Pass 2: Scan for top-level balanced { ... } or [ ... ] blocks outside/inside prose
  let depth = 0;
  let start = -1;
  let inStr = false;
  let esc = false;
  let openChar = '';
  let closeChar = '';

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"' && depth > 0) {
      inStr = true;
      continue;
    }
    if (depth === 0 && (ch === '{' || ch === '[')) {
      start = i;
      openChar = ch;
      closeChar = ch === '{' ? '}' : ']';
      depth = 1;
    } else if (depth > 0) {
      if (ch === openChar) depth++;
      else if (ch === closeChar) {
        depth--;
        if (depth === 0 && start !== -1) {
          tryAdd(raw.slice(start, i + 1), 'inline');
          start = -1;
        }
      }
    }
  }

  // Handle truncated trailing JSON block if autoRepair is on
  if (depth > 0 && start !== -1 && autoRepair) {
    tryAdd(raw.slice(start), 'inline');
  }

  return { blocks };
}

/* ---------------- 2. JSON Token Counter & Format Savings ---------------- */

export interface FormatTokenComparison {
  format: string;
  chars: number;
  tokens: number;
  savingsPercent: number;
  preview: string;
}

export interface TokenEstimateReport {
  prettyTokens: number;
  minifiedTokens: number;
  chars: number;
  bytes: number;
  comparisons: FormatTokenComparison[];
  costs: { model: string; inputPer1M: number; costPer1kCalls: string }[];
}

/** Accurate heuristic BPE token estimator for JSON/code (~3.4 chars/token for JSON punctuation-heavy text) */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  // Split into words, numbers, and punctuation chunks similar to cl100k/o200k BPE
  const chunks = text.match(/[a-zA-Z_]+|\d+|[^\s\w]|\s+/g) ?? [];
  let tokens = 0;
  for (const chunk of chunks) {
    if (/^\s+$/.test(chunk)) {
      tokens += Math.ceil(chunk.length / 4);
    } else if (chunk.length <= 4) {
      tokens += 1;
    } else {
      tokens += Math.ceil(chunk.length / 4);
    }
  }
  return tokens;
}

export function analyzeJsonTokens(raw: string): { report?: TokenEstimateReport; error?: string } {
  if (!raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    const pretty = JSON.stringify(parsed, null, 2);
    const minified = JSON.stringify(parsed);
    const yamlStr = yaml.dump(parsed, { indent: 2, lineWidth: 120, noRefs: true });

    const prettyTokens = estimateTokens(pretty);
    const minifiedTokens = estimateTokens(minified);
    const yamlTokens = estimateTokens(yamlStr);

    const comparisons: FormatTokenComparison[] = [
      {
        format: 'Pretty JSON (2sp)',
        chars: pretty.length,
        tokens: prettyTokens,
        savingsPercent: 0,
        preview: pretty,
      },
      {
        format: 'Minified JSON',
        chars: minified.length,
        tokens: minifiedTokens,
        savingsPercent: prettyTokens > 0 ? Math.round(((prettyTokens - minifiedTokens) / prettyTokens) * 100) : 0,
        preview: minified,
      },
      {
        format: 'YAML (Compact Prompt)',
        chars: yamlStr.length,
        tokens: yamlTokens,
        savingsPercent: prettyTokens > 0 ? Math.round(((prettyTokens - yamlTokens) / prettyTokens) * 100) : 0,
        preview: yamlStr,
      },
    ];

    // If array of objects, also compare CSV token count!
    if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'object' && parsed[0] !== null) {
      const csvStr = Papa.unparse(parsed);
      const csvTokens = estimateTokens(csvStr);
      comparisons.push({
        format: 'CSV (Ultra-Compact)',
        chars: csvStr.length,
        tokens: csvTokens,
        savingsPercent: prettyTokens > 0 ? Math.round(((prettyTokens - csvTokens) / prettyTokens) * 100) : 0,
        preview: csvStr,
      });
    }

    const baseTokens = estimateTokens(raw);
    const models = [
      { model: 'GPT-4o / GPT-4.1', inputPer1M: 2.5 },
      { model: 'GPT-4o mini', inputPer1M: 0.15 },
      { model: 'Claude Sonnet', inputPer1M: 3.0 },
      { model: 'Gemini 2.5 Flash', inputPer1M: 0.15 },
      { model: 'Gemini 2.5 Pro', inputPer1M: 1.25 },
    ];

    const costs = models.map((m) => {
      const per1k = (baseTokens * 1000 * m.inputPer1M) / 1_000_000;
      return {
        model: m.model,
        inputPer1M: m.inputPer1M,
        costPer1kCalls: per1k < 0.01 ? `$${per1k.toFixed(4)}` : `$${per1k.toFixed(2)}`,
      };
    });

    return {
      report: {
        prettyTokens,
        minifiedTokens,
        chars: raw.length,
        bytes: new TextEncoder().encode(raw).length,
        comparisons,
        costs,
      },
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

/* ---------------- 3. LLM Structured Output Schema Builder ---------------- */

export function generateLlmStructuredSchema(
  raw: string,
  options: { provider: 'openai' | 'gemini' | 'anthropic'; schemaName: string; includeDescriptions: boolean }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const name = (options.schemaName || 'structured_response').replace(/[^a-zA-Z0-9_-]/g, '_');

    if (options.provider === 'gemini') {
      const buildGemini = (val: unknown, keyHint?: string): Record<string, unknown> => {
        const desc = options.includeDescriptions && keyHint ? { description: `Value for ${keyHint}` } : {};
        if (val === null) return { type: 'STRING', nullable: true, ...desc };
        if (typeof val === 'string') return { type: 'STRING', ...desc };
        if (typeof val === 'boolean') return { type: 'BOOLEAN', ...desc };
        if (typeof val === 'number') return { type: Number.isInteger(val) ? 'INTEGER' : 'NUMBER', ...desc };
        if (Array.isArray(val)) {
          return {
            type: 'ARRAY',
            ...desc,
            items: val.length > 0 ? buildGemini(val[0]) : { type: 'STRING' },
          };
        }
        const entries = Object.entries(val as Record<string, unknown>);
        const properties: Record<string, unknown> = {};
        const required: string[] = [];
        for (const [k, v] of entries) {
          properties[k] = buildGemini(v, k);
          required.push(k);
        }
        return { type: 'OBJECT', ...desc, properties, required };
      };
      return {
        output: JSON.stringify(
          { generationConfig: { responseMimeType: 'application/json', responseSchema: buildGemini(parsed) } },
          null,
          2
        ),
      };
    }

    const buildStrictJsonSchema = (val: unknown, keyHint?: string): Record<string, unknown> => {
      const desc = options.includeDescriptions && keyHint ? { description: `Value for ${keyHint}` } : {};
      if (val === null) return { type: ['string', 'null'], ...desc };
      if (typeof val === 'string') return { type: 'string', ...desc };
      if (typeof val === 'boolean') return { type: 'boolean', ...desc };
      if (typeof val === 'number') return { type: Number.isInteger(val) ? 'integer' : 'number', ...desc };
      if (Array.isArray(val)) {
        return {
          type: 'array',
          ...desc,
          items: val.length > 0 ? buildStrictJsonSchema(val[0]) : { type: 'string' },
        };
      }
      const entries = Object.entries(val as Record<string, unknown>);
      const properties: Record<string, unknown> = {};
      const required: string[] = [];
      for (const [k, v] of entries) {
        properties[k] = buildStrictJsonSchema(v, k);
        required.push(k);
      }
      return {
        type: 'object',
        ...desc,
        properties,
        required,
        additionalProperties: false,
      };
    };

    const schema = buildStrictJsonSchema(parsed);

    if (options.provider === 'anthropic') {
      return {
        output: JSON.stringify(
          {
            name,
            description: `Extract structured ${name} payload`,
            input_schema: schema,
          },
          null,
          2
        ),
      };
    }

    return {
      output: JSON.stringify(
        {
          response_format: {
            type: 'json_schema',
            json_schema: {
              name,
              strict: true,
              schema,
            },
          },
        },
        null,
        2
      ),
    };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

/* ---------------- Shared Name Helpers ---------------- */

function toPascal(s: string): string {
  const cleaned = s.replace(/[^a-zA-Z0-9]+/g, ' ').trim().split(/\s+/).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('');
  if (!cleaned) return 'Item';
  return /^\d/.test(cleaned) ? `T${cleaned}` : cleaned;
}

function toCamel(s: string): string {
  const p = toPascal(s);
  return p.charAt(0).toLowerCase() + p.slice(1);
}

function toSnake(s: string): string {
  return s.replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').toLowerCase() || 'field';
}

function singularize(name: string): string {
  if (name.endsWith('ies') && name.length > 4) return `${name.slice(0, -3)}y`;
  if (name.endsWith('s') && name.length > 2) return name.slice(0, -1);
  return `${name}Item`;
}

function uniqueName(base: string, used: Set<string>): string {
  let n = toPascal(base);
  let i = 2;
  while (used.has(n)) n = `${toPascal(base)}${i++}`;
  used.add(n);
  return n;
}

/* ---------------- 4. JSON -> Dart / Flutter ---------------- */

export function jsonToDart(
  raw: string,
  options: { rootName: string; includeCopyWith: boolean; nullableFields: boolean }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const defs: string[] = [];
    const used = new Set<string>();
    const root = toPascal(options.rootName || 'RootModel');
    dartType(parsed, root, defs, used, options);
    return { output: defs.join('\n\n') };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function dartType(
  val: unknown,
  hint: string,
  defs: string[],
  used: Set<string>,
  opts: { includeCopyWith: boolean; nullableFields: boolean }
): { type: string; isObj: boolean; isList: boolean; elemType?: string; elemIsObj?: boolean } {
  if (val === null) return { type: 'dynamic', isObj: false, isList: false };
  if (typeof val === 'string') return { type: 'String', isObj: false, isList: false };
  if (typeof val === 'boolean') return { type: 'bool', isObj: false, isList: false };
  if (typeof val === 'number') return { type: Number.isInteger(val) ? 'int' : 'double', isObj: false, isList: false };
  if (Array.isArray(val)) {
    if (val.length === 0) return { type: 'List<dynamic>', isObj: false, isList: true, elemType: 'dynamic', elemIsObj: false };
    const elem = dartType(val[0], singularize(hint), defs, used, opts);
    return { type: `List<${elem.type}>`, isObj: false, isList: true, elemType: elem.type, elemIsObj: elem.isObj };
  }
  if (typeof val === 'object') {
    const name = uniqueName(hint, used);
    const entries = Object.entries(val as Record<string, unknown>);
    const q = opts.nullableFields ? '?' : '';

    const fields = entries.map(([k, v]) => {
      const info = dartType(v, toPascal(k), defs, used, opts);
      const fieldName = toCamel(k);
      const fieldType = info.type === 'dynamic' ? 'dynamic' : `${info.type}${q}`;
      return { jsonKey: k, fieldName, fieldType, info };
    });

    const decls = fields.map((f) => `  final ${f.fieldType} ${f.fieldName};`).join('\n');
    const ctorParams = fields
      .map((f) => `    ${opts.nullableFields ? '' : 'required '}this.${f.fieldName},`)
      .join('\n');

    const fromJsonLines = fields
      .map((f) => {
        const access = `json['${f.jsonKey}']`;
        if (f.info.isObj) {
          return opts.nullableFields
            ? `      ${f.fieldName}: ${access} != null ? ${f.info.type}.fromJson(${access} as Map<String, dynamic>) : null,`
            : `      ${f.fieldName}: ${f.info.type}.fromJson(${access} as Map<String, dynamic>),`;
        }
        if (f.info.isList) {
          if (f.info.elemIsObj) {
            return `      ${f.fieldName}: (${access} as List<dynamic>${q})${q}.map((e) => ${f.info.elemType}.fromJson(e as Map<String, dynamic>)).toList(),`;
          }
          return `      ${f.fieldName}: (${access} as List<dynamic>${q})${q}.map((e) => e as ${f.info.elemType}).toList(),`;
        }
        if (f.info.type === 'double') {
          return `      ${f.fieldName}: (${access} as num${q})${q}.toDouble(),`;
        }
        return `      ${f.fieldName}: ${access} as ${f.fieldType},`;
      })
      .join('\n');

    const toJsonLines = fields
      .map((f) => {
        if (f.info.isObj) return `      '${f.jsonKey}': ${f.fieldName}${q}.toJson(),`;
        if (f.info.isList && f.info.elemIsObj) return `      '${f.jsonKey}': ${f.fieldName}${q}.map((e) => e.toJson()).toList(),`;
        return `      '${f.jsonKey}': ${f.fieldName},`;
      })
      .join('\n');

    const copyWithBlock = opts.includeCopyWith
      ? `\n\n  ${name} copyWith({\n${fields.map((f) => `    ${f.info.type === 'dynamic' ? 'dynamic' : `${f.info.type}?`} ${f.fieldName},`).join('\n')}\n  }) {\n    return ${name}(\n${fields.map((f) => `      ${f.fieldName}: ${f.fieldName} ?? this.${f.fieldName},`).join('\n')}\n    );\n  }`
      : '';

    const cls = `class ${name} {\n${decls}\n\n  const ${name}({\n${ctorParams}\n  });\n\n  factory ${name}.fromJson(Map<String, dynamic> json) {\n    return ${name}(\n${fromJsonLines}\n    );\n  }\n\n  Map<String, dynamic> toJson() {\n    return {\n${toJsonLines}\n    };\n  }${copyWithBlock}\n}`;
    defs.unshift(cls);
    return { type: name, isObj: true, isList: false };
  }
  return { type: 'dynamic', isObj: false, isList: false };
}

/* ---------------- 5. JSON -> Swift (Codable) ---------------- */

export function jsonToSwift(
  raw: string,
  options: { rootName: string; sendable: boolean; letProps: boolean }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const defs: string[] = [];
    const used = new Set<string>();
    const root = toPascal(options.rootName || 'ApiResponse');
    swiftType(parsed, root, defs, used, options);
    return { output: `import Foundation\n\n${defs.join('\n\n')}` };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function swiftType(
  val: unknown,
  hint: string,
  defs: string[],
  used: Set<string>,
  opts: { sendable: boolean; letProps: boolean }
): string {
  if (val === null) return 'String?';
  if (typeof val === 'string') return 'String';
  if (typeof val === 'boolean') return 'Bool';
  if (typeof val === 'number') return Number.isInteger(val) ? 'Int' : 'Double';
  if (Array.isArray(val)) {
    if (val.length === 0) return '[String]';
    return `[${swiftType(val[0], singularize(hint), defs, used, opts)}]`;
  }
  if (typeof val === 'object') {
    const name = uniqueName(hint, used);
    const kw = opts.letProps ? 'let' : 'var';
    const proto = opts.sendable ? 'Codable, Sendable, Equatable' : 'Codable';
    const entries = Object.entries(val as Record<string, unknown>);
    const propLines: string[] = [];
    const codingCases: string[] = [];
    let needsCodingKeys = false;

    for (const [k, v] of entries) {
      const swiftProp = toCamel(k);
      const t = swiftType(v, toPascal(k), defs, used, opts);
      propLines.push(`    ${kw} ${swiftProp}: ${t}`);
      if (swiftProp !== k) {
        needsCodingKeys = true;
        codingCases.push(`        case ${swiftProp} = "${k}"`);
      } else {
        codingCases.push(`        case ${swiftProp}`);
      }
    }

    const codingKeysBlock = needsCodingKeys
      ? `\n\n    enum CodingKeys: String, CodingKey {\n${codingCases.join('\n')}\n    }`
      : '';

    defs.unshift(`struct ${name}: ${proto} {\n${propLines.join('\n')}${codingKeysBlock}\n}`);
    return name;
  }
  return 'String';
}

/* ---------------- 6. JSON -> PHP Array & PHP 8.2 DTO ---------------- */

export function jsonToPhp(
  raw: string,
  options: { mode: 'array' | 'dto'; rootName: string; shortArray: boolean }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    if (options.mode === 'array') {
      const body = emitPhpArray(parsed, 0, options.shortArray);
      return { output: `<?php\n\n$data = ${body};\n` };
    }
    const defs: string[] = [];
    const used = new Set<string>();
    const root = toPascal(options.rootName || 'PayloadDto');
    phpDtoType(parsed, root, defs, used);
    return { output: `<?php\n\ndeclare(strict_types=1);\n\n${defs.join('\n\n')}\n` };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function emitPhpArray(val: unknown, depth: number, short: boolean): string {
  const pad = '    '.repeat(depth);
  const inner = '    '.repeat(depth + 1);
  const open = short ? '[' : 'array(';
  const close = short ? ']' : ')';

  if (val === null) return 'null';
  if (typeof val === 'boolean') return val ? 'true' : 'false';
  if (typeof val === 'number') return String(val);
  if (typeof val === 'string') return `'${val.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

  if (Array.isArray(val)) {
    if (val.length === 0) return `${open}${close}`;
    const items = val.map((v) => `${inner}${emitPhpArray(v, depth + 1, short)},`);
    return `${open}\n${items.join('\n')}\n${pad}${close}`;
  }
  const entries = Object.entries(val as Record<string, unknown>);
  if (entries.length === 0) return `${open}${close}`;
  const lines = entries.map(
    ([k, v]) => `${inner}'${k.replace(/'/g, "\\'")}' => ${emitPhpArray(v, depth + 1, short)},`
  );
  return `${open}\n${lines.join('\n')}\n${pad}${close}`;
}

function phpDtoType(val: unknown, hint: string, defs: string[], used: Set<string>): string {
  if (val === null) return 'mixed';
  if (typeof val === 'string') return 'string';
  if (typeof val === 'boolean') return 'bool';
  if (typeof val === 'number') return Number.isInteger(val) ? 'int' : 'float';
  if (Array.isArray(val)) return 'array';
  if (typeof val === 'object') {
    const name = uniqueName(hint, used);
    const entries = Object.entries(val as Record<string, unknown>);
    const params = entries.map(([k, v]) => {
      const t = phpDtoType(v, toPascal(k), defs, used);
      return `        public ${t} $${toCamel(k)},`;
    });
    const fromLines = entries.map(([k, v]) => {
      const isObj = v !== null && typeof v === 'object' && !Array.isArray(v);
      const t = phpDtoType(v, toPascal(k), [], new Set(used));
      return isObj
        ? `            ${toCamel(k)}: ${t}::fromArray($data['${k}']),`
        : `            ${toCamel(k)}: $data['${k}'],`;
    });
    defs.unshift(
      `final readonly class ${name}\n{\n    public function __construct(\n${params.join('\n')}\n    ) {}\n\n    public static function fromArray(array $data): self\n    {\n        return new self(\n${fromLines.join('\n')}\n        );\n    }\n}`
    );
    return name;
  }
  return 'mixed';
}

/* ---------------- 7. JSON -> C++ (nlohmann/json) ---------------- */

export function jsonToCpp(
  raw: string,
  options: { rootName: string; namespaceName: string }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const defs: string[] = [];
    const used = new Set<string>();
    const root = toPascal(options.rootName || 'Payload');
    cppType(parsed, root, defs, used);
    const ns = options.namespaceName.trim();
    const header = `#include <string>\n#include <vector>\n#include <optional>\n#include <nlohmann/json.hpp>\n`;
    if (ns) {
      return { output: `${header}\nnamespace ${ns} {\n\n${defs.join('\n\n')}\n\n} // namespace ${ns}\n` };
    }
    return { output: `${header}\n${defs.join('\n\n')}\n` };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function cppType(val: unknown, hint: string, defs: string[], used: Set<string>): string {
  if (val === null) return 'std::optional<std::string>';
  if (typeof val === 'string') return 'std::string';
  if (typeof val === 'boolean') return 'bool';
  if (typeof val === 'number') return Number.isInteger(val) ? 'int64_t' : 'double';
  if (Array.isArray(val)) {
    if (val.length === 0) return 'std::vector<nlohmann::json>';
    return `std::vector<${cppType(val[0], singularize(hint), defs, used)}>`;
  }
  if (typeof val === 'object') {
    const name = uniqueName(hint, used);
    const entries = Object.entries(val as Record<string, unknown>);
    const fields = entries.map(([k, v]) => {
      const fieldName = toSnake(k);
      const t = cppType(v, toPascal(k), defs, used);
      return { fieldName, t };
    });
    const fieldLines = fields.map((f) => `    ${f.t} ${f.fieldName};`).join('\n');
    const macroFields = fields.map((f) => f.fieldName).join(', ');
    defs.push(`struct ${name} {\n${fieldLines}\n};\nNLOHMANN_DEFINE_TYPE_NON_INTRUSIVE(${name}, ${macroFields})`);
    return name;
  }
  return 'nlohmann::json';
}
