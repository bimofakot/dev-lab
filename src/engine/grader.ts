import type {
  AssertionResult,
  CheckCondition,
  CurriculumItem,
  GraderOperator,
  GraderTarget,
  LabRequest,
  MissionCheck,
  TrailEntry,
} from '../types/lab';
import { sanitizeJsonPayload } from '../utils/security';

const DANGEROUS_PATH_SEGMENTS = new Set(['__proto__', 'constructor', 'prototype']);
const DEFAULT_VIRTUAL_ORIGIN = 'https://api.sandbox.massbim.my.id';

export interface NextKeyStepResult {
  step: LabRequest;
  stepNumber: number;
  totalSteps: number;
}

export function readSafePath(root: unknown, pathStr: string): unknown {
  if (root === null || root === undefined || !pathStr) {
    return undefined;
  }

  const segments = pathStr.split('.');
  let current: unknown = root;

  for (const segment of segments) {
    if (!segment || DANGEROUS_PATH_SEGMENTS.has(segment)) {
      return undefined;
    }

    if (Array.isArray(current)) {
      if (!/^\d+$/.test(segment)) {
        return undefined;
      }
      const index = Number(segment);
      if (!Number.isInteger(index) || index < 0 || index >= current.length) {
        return undefined;
      }
      current = current[index];
    } else if (typeof current === 'object' && current !== null) {
      if (!Object.prototype.hasOwnProperty.call(current, segment)) {
        return undefined;
      }
      current = (current as Record<string, unknown>)[segment];
    } else {
      return undefined;
    }
  }

  return current;
}

export function parseRequestUrl(rawUrl: string): URL | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `${DEFAULT_VIRTUAL_ORIGIN}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
    return new URL(withProtocol);
  } catch {
    return null;
  }
}

function normalizePathname(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/';
}

function getHeaderCaseInsensitive(
  headers: Record<string, string>,
  targetName: string
): string | undefined {
  const lower = targetName.trim().toLowerCase();
  for (const [key, value] of Object.entries(headers)) {
    if (key.trim().toLowerCase() === lower) {
      return value;
    }
  }
  return undefined;
}

function parseJsonBody(rawBody: string): unknown {
  const checked = sanitizeJsonPayload(rawBody);
  if (!checked.ok) {
    return undefined;
  }
  return checked.value;
}

export function extractTargetValue(
  entry: TrailEntry,
  target: GraderTarget,
  name?: string,
  path?: string
): unknown {
  switch (target) {
    case 'request.method':
      return entry.request.method;

    case 'request.host': {
      const parsed = parseRequestUrl(entry.request.url);
      return parsed ? parsed.hostname : undefined;
    }

    case 'request.path': {
      const parsed = parseRequestUrl(entry.request.url);
      return parsed ? normalizePathname(parsed.pathname) : undefined;
    }

    case 'request.query': {
      if (!name) return undefined;
      const parsed = parseRequestUrl(entry.request.url);
      if (!parsed || !parsed.searchParams.has(name)) {
        return undefined;
      }
      return parsed.searchParams.get(name) ?? undefined;
    }

    case 'request.header':
      return name ? getHeaderCaseInsensitive(entry.request.headers, name) : undefined;

    case 'request.rawHeader':
      return name ? getHeaderCaseInsensitive(entry.rawRequest.headers, name) : undefined;

    case 'request.body': {
      if (!path) return undefined;
      const bodyObj = parseJsonBody(entry.request.body);
      return readSafePath(bodyObj, path);
    }

    case 'response.status':
      return entry.response.status;

    case 'response.header':
      return name ? getHeaderCaseInsensitive(entry.response.headers, name) : undefined;

    case 'response.body':
      return path ? readSafePath(entry.response.body, path) : undefined;

    case 'response.flag':
      if (name === 'replayedIdempotency') {
        return entry.response.replayedIdempotency ?? false;
      }
      return undefined;

    case 'state':
      return path ? readSafePath(entry.stateAfter, path) : undefined;
  }
}

export function evaluateOperator(
  actual: unknown,
  op: GraderOperator,
  expected?: unknown
): boolean {
  if (op === 'absent') {
    return actual === undefined;
  }

  // Per plan D3: nilai undefined gagal untuk seluruh operator selain absent
  if (actual === undefined) {
    return false;
  }

  switch (op) {
    case 'exists':
      return true;

    case 'equals':
      return actual === expected;

    case 'notEquals':
      return actual !== expected;

    case 'contains':
      if (typeof actual === 'string') {
        return typeof expected === 'string' && actual.includes(expected);
      }
      if (Array.isArray(actual)) {
        return actual.includes(expected);
      }
      return false;

    case 'notContains':
      if (typeof actual === 'string') {
        return typeof expected === 'string' && !actual.includes(expected);
      }
      if (Array.isArray(actual)) {
        return !actual.includes(expected);
      }
      return false;

    case 'oneOf':
      return Array.isArray(expected) && expected.includes(actual);

    case 'gt':
      return (
        typeof actual === 'number' &&
        !Number.isNaN(actual) &&
        typeof expected === 'number' &&
        !Number.isNaN(expected) &&
        actual > expected
      );

    case 'gte':
      return (
        typeof actual === 'number' &&
        !Number.isNaN(actual) &&
        typeof expected === 'number' &&
        !Number.isNaN(expected) &&
        actual >= expected
      );

    case 'lt':
      return (
        typeof actual === 'number' &&
        !Number.isNaN(actual) &&
        typeof expected === 'number' &&
        !Number.isNaN(expected) &&
        actual < expected
      );

    case 'lte':
      return (
        typeof actual === 'number' &&
        !Number.isNaN(actual) &&
        typeof expected === 'number' &&
        !Number.isNaN(expected) &&
        actual <= expected
      );

    case 'lengthEquals':
      if (typeof expected !== 'number' || !Number.isInteger(expected) || expected < 0) {
        return false;
      }
      if (Array.isArray(actual) || typeof actual === 'string') {
        return actual.length === expected;
      }
      if (typeof actual === 'object' && actual !== null) {
        return Object.keys(actual).length === expected;
      }
      return false;
  }
}

function evaluateConditionOnStep(
  condition: CheckCondition,
  stepIndex: number,
  trail: TrailEntry[],
  passedIndicesByCheckId: Map<string, number[]>
): { pass: boolean; actualValue: unknown } {
  const entry = trail[stepIndex];
  const actualValue = extractTargetValue(
    entry,
    condition.target,
    condition.name,
    condition.path
  );

  if (condition.valueFrom) {
    const ref = condition.valueFrom;
    const sourceIndices = (passedIndicesByCheckId.get(ref.check) ?? []).filter(
      (idx) => idx < stepIndex
    );

    for (const srcIdx of sourceIndices) {
      const captured = extractTargetValue(
        trail[srcIdx],
        ref.target,
        ref.name,
        ref.path
      );
      if (captured === undefined) {
        continue;
      }
      const expectedValue =
        ref.prefix !== undefined ? `${ref.prefix}${String(captured)}` : captured;
      if (evaluateOperator(actualValue, condition.op, expectedValue)) {
        return { pass: true, actualValue };
      }
    }

    return { pass: false, actualValue };
  }

  return {
    pass: evaluateOperator(actualValue, condition.op, condition.value),
    actualValue,
  };
}

function formatActualValue(value: unknown): string {
  if (value === undefined) return 'tidak ada';
  if (value === null) return 'null';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function summarizeStepActual(check: MissionCheck, entry: TrailEntry): string {
  const firstCond = check.all[0];
  if (!firstCond) return 'Terpenuhi';
  const val = extractTargetValue(entry, firstCond.target, firstCond.name, firstCond.path);
  return `${firstCond.target}=${formatActualValue(val)}`;
}

export function gradeMission(
  item: CurriculumItem,
  trail: TrailEntry[],
  previousResults?: AssertionResult[]
): AssertionResult[] {
  const checks = item.checks ?? [];
  if (checks.length === 0) {
    return [];
  }

  const prevPassMap = new Map<string, boolean>();
  if (previousResults) {
    for (const prev of previousResults) {
      if (prev.pass) {
        prevPassMap.set(prev.id, true);
      }
    }
  }

  const checksById = new Map<string, MissionCheck>();
  for (const check of checks) {
    checksById.set(check.id, check);
  }

  const passedIndicesByCheckId = new Map<string, number[]>();
  const results: AssertionResult[] = [];

  for (const check of checks) {
    const previouslyPassed = prevPassMap.get(check.id) === true;
    const passingIndices: number[] = [];

    let afterMet = true;
    let earliestRefIndex = -1;

    if (check.after !== undefined) {
      const refIndices = passedIndicesByCheckId.get(check.after) ?? [];
      const refPreviouslyPassed = prevPassMap.get(check.after) === true;

      if (refPreviouslyPassed) {
        // Prasyarat sudah lulus sebelum pemotongan batas 30 langkah
        earliestRefIndex = -1;
        afterMet = true;
      } else if (refIndices.length > 0) {
        earliestRefIndex = refIndices[0];
        afterMet = true;
      } else {
        afterMet = false;
      }
    }

    let lastFailureActual: string | undefined;

    for (let stepIdx = 0; stepIdx < trail.length; stepIdx++) {
      if (check.after !== undefined) {
        if (!afterMet) {
          continue;
        }
        if (earliestRefIndex >= 0 && stepIdx <= earliestRefIndex) {
          continue;
        }
      }

      let allMatch = true;
      let stepFailureDetail: string | undefined;

      for (const cond of check.all) {
        const evaluated = evaluateConditionOnStep(
          cond,
          stepIdx,
          trail,
          passedIndicesByCheckId
        );
        if (!evaluated.pass) {
          allMatch = false;
          stepFailureDetail = `${cond.target}=${formatActualValue(evaluated.actualValue)}`;
          break;
        }
      }

      if (allMatch) {
        passingIndices.push(stepIdx);
      } else if (stepFailureDetail) {
        lastFailureActual = stepFailureDetail;
      }
    }

    passedIndicesByCheckId.set(check.id, passingIndices);

    const passedInTrail = passingIndices.length > 0;
    const pass = previouslyPassed || passedInTrail;

    if (pass) {
      const lastPassIdx = passingIndices[passingIndices.length - 1];
      results.push({
        id: check.id,
        label: check.label,
        pass: true,
        actual:
          lastPassIdx !== undefined
            ? summarizeStepActual(check, trail[lastPassIdx])
            : 'Terpenuhi di langkah sebelumnya',
        expected: check.expected,
      });
    } else {
      const waitingFor =
        check.after !== undefined && !afterMet
          ? checksById.get(check.after)?.label ?? check.after
          : undefined;

      results.push({
        id: check.id,
        label: check.label,
        pass: false,
        actual:
          trail.length === 0
            ? 'Belum ada request'
            : waitingFor
              ? 'Menunggu langkah sebelumnya'
              : lastFailureActual ?? 'Belum terpenuhi',
        expected: check.expected,
        ...(waitingFor ? { waitingFor } : {}),
      });
    }
  }

  return results;
}

function parseKeyPathname(rawUrl: string): string | null {
  const replacedBase = rawUrl
    .trim()
    .replace(/^\{\{\s*base_url\s*\}\}/i, DEFAULT_VIRTUAL_ORIGIN);
  const parsed = parseRequestUrl(replacedBase);
  return parsed ? normalizePathname(parsed.pathname) : null;
}

function matchesKeyStep(keyStep: LabRequest, executedRequest: LabRequest): boolean {
  if (keyStep.method !== executedRequest.method) {
    return false;
  }

  const keyPath = parseKeyPathname(keyStep.url);
  const execUrl = parseRequestUrl(executedRequest.url);
  if (!keyPath || !execUrl) {
    return false;
  }
  const execPath = normalizePathname(execUrl.pathname);

  if (keyPath === execPath) {
    return true;
  }

  const keySegs = keyPath.split('/');
  const execSegs = execPath.split('/');
  if (keySegs.length !== execSegs.length) {
    return false;
  }

  for (let i = 0; i < keySegs.length; i++) {
    let decodedKeySeg = keySegs[i];
    try {
      decodedKeySeg = decodeURIComponent(keySegs[i]);
    } catch {
      // Gunakan segmen asli bila gagal decode
    }

    if (/^\{\{\s*[a-zA-Z0-9_]+\s*\}\}$/.test(decodedKeySeg)) {
      if (!execSegs[i]) return false;
      continue;
    }

    if (keySegs[i] !== execSegs[i]) {
      return false;
    }
  }

  return true;
}

export function nextKeyStep(
  item: CurriculumItem,
  trail: TrailEntry[]
): NextKeyStepResult | null {
  const keySteps = item.key ?? [];
  if (keySteps.length === 0) {
    return null;
  }

  let matchedCount = 0;
  for (const entry of trail) {
    if (matchedCount >= keySteps.length) {
      break;
    }
    if (matchesKeyStep(keySteps[matchedCount], entry.request)) {
      matchedCount += 1;
    }
  }

  const nextIndex = Math.min(matchedCount, keySteps.length - 1);
  return {
    step: keySteps[nextIndex],
    stepNumber: nextIndex + 1,
    totalSteps: keySteps.length,
  };
}
