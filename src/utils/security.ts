import LZString from 'lz-string';
import type { LabRequest } from '../types/lab';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function stripDangerousKeys(value: unknown, removed: string[] = []): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => stripDangerousKeys(item, removed));
  }
  if (value !== null && typeof value === 'object') {
    const cleanObj: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (DANGEROUS_KEYS.has(key)) {
        removed.push(key);
        continue;
      }
      cleanObj[key] = stripDangerousKeys(val, removed);
    }
    return cleanObj;
  }
  return value;
}

export function sanitizeJsonPayload(raw: string):
  | { ok: true; value: unknown; removedKeys: string[] }
  | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: true, value: undefined, removedKeys: [] };
  }
  try {
    const parsed = JSON.parse(trimmed) as unknown;
    const removedKeys: string[] = [];
    const clean = stripDangerousKeys(parsed, removedKeys);
    return { ok: true, value: clean, removedKeys };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Format JSON tidak valid';
    return { ok: false, error: msg };
  }
}

export function interpolateVariables(input: string, vars: Record<string, string>): string {
  return input.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (match, key: string) => {
    return key in vars ? vars[key] : match;
  });
}

export function extractVariableNames(input: string): string[] {
  const matches = new Set<string>();
  const regex = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(input)) !== null) {
    matches.add(m[1]);
  }
  return Array.from(matches);
}

const MAX_SHARE_PAYLOAD_LENGTH = 4096;

export function encodeSharePayload(req: LabRequest): { ok: true; encoded: string } | { ok: false; reason: string } {
  const json = JSON.stringify(req);
  const compressed = LZString.compressToEncodedURIComponent(json);
  if (compressed.length > MAX_SHARE_PAYLOAD_LENGTH) {
    return { ok: false, reason: 'Ukuran konfigurasi melebihi batas 4 KB untuk URL share.' };
  }
  return { ok: true, encoded: compressed };
}

export function decodeSharePayload(encoded: string): LabRequest | null {
  if (!encoded || encoded.length > MAX_SHARE_PAYLOAD_LENGTH) {
    return null;
  }
  try {
    const decompressed = LZString.decompressFromEncodedURIComponent(encoded);
    if (!decompressed) return null;
    const parsed = JSON.parse(decompressed) as unknown;
    const clean = stripDangerousKeys(parsed) as Partial<LabRequest>;
    if (!clean || typeof clean.url !== 'string' || typeof clean.method !== 'string') {
      return null;
    }
    const allowedMethods = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']);
    if (!allowedMethods.has(clean.method)) return null;
    const headers: Record<string, string> = {};
    if (clean.headers && typeof clean.headers === 'object') {
      for (const [k, v] of Object.entries(clean.headers)) {
        if (typeof v === 'string') headers[k] = v;
      }
    }
    return {
      method: clean.method as LabRequest['method'],
      url: clean.url,
      headers,
      body: typeof clean.body === 'string' ? clean.body : '',
    };
  } catch {
    return null;
  }
}

export async function computeHmacSha256Hex(secret: string, message: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
    return Array.from(new Uint8Array(sig))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 0x811c9dc5;
  const combined = `${secret}:${message}`;
  for (let i = 0; i < combined.length; i++) {
    hash ^= combined.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(64, '0');
}

export function generateCodeSnippet(
  req: LabRequest,
  vars: Record<string, string>,
  lang: 'curl' | 'fetch' | 'axios' | 'python'
): string {
  const url = interpolateVariables(req.url, vars);
  const resolvedHeaders: Record<string, string> = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (k.trim()) resolvedHeaders[k] = interpolateVariables(v, vars);
  }
  const hasBody = ['POST', 'PUT', 'PATCH'].includes(req.method) && req.body.trim().length > 0;
  const bodyStr = hasBody ? interpolateVariables(req.body.trim(), vars) : '';

  if (lang === 'curl') {
    const parts = [`curl -X ${req.method} "${url}"`];
    for (const [k, v] of Object.entries(resolvedHeaders)) {
      parts.push(`  -H "${k}: ${v}"`);
    }
    if (hasBody) {
      parts.push(`  -d '${bodyStr.replace(/'/g, "'\\''")}'`);
    }
    return parts.join(' \\\n');
  }

  if (lang === 'fetch') {
    const headersLiteral = JSON.stringify(resolvedHeaders, null, 2).replace(/\n/g, '\n  ');
    const bodyLine = hasBody ? `,\n  body: JSON.stringify(${bodyStr})` : '';
    return `const response = await fetch("${url}", {\n  method: "${req.method}",\n  headers: ${headersLiteral}${bodyLine}\n});\nconst data = await response.json();\nconsole.log(response.status, data);`;
  }

  if (lang === 'axios') {
    const headersLiteral = JSON.stringify(resolvedHeaders, null, 2).replace(/\n/g, '\n  ');
    const dataLine = hasBody ? `,\n  data: ${bodyStr}` : '';
    return `import axios from "axios";\n\nconst { status, data } = await axios({\n  method: "${req.method.toLowerCase()}",\n  url: "${url}",\n  headers: ${headersLiteral}${dataLine}\n});\nconsole.log(status, data);`;
  }

  const pyHeaders = JSON.stringify(resolvedHeaders, null, 2);
  const pyBody = hasBody ? `\npayload = ${bodyStr}\n` : '';
  const pyDataArg = hasBody ? ',\n    json=payload' : '';
  return `import requests\n\nheaders = ${pyHeaders}${pyBody}\nresponse = requests.request(\n    "${req.method}",\n    "${url}",\n    headers=headers${pyDataArg}\n)\nprint(response.status_code, response.json())`;
}
