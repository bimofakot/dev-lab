import '../zodConfig';
import { z } from 'zod';
import type {
  AssertionResult,
  LabRequest,
  LabResponse,
  TrailEntry,
  VirtualState,
} from '../types/lab';
import { interpolateVariables, stripDangerousKeys } from '../utils/security';
import { DEFAULT_VARIABLES } from '../utils/storage';
import { createInitialVirtualState, executeVirtualRequest } from './virtualRouter';
import { LabRequestSchema } from '../data/missionSchema';

export const MAX_TRAIL_LENGTH = 30;
const TRAIL_STORAGE_PREFIX = 'massbim_lab_trail_v1:';

export interface ExecuteStepResult {
  entry: TrailEntry;
  nextState: VirtualState;
  newVariables?: Record<string, string>;
}

export interface StoredMissionTrail {
  trail: TrailEntry[];
  results: AssertionResult[];
  virtualState: VirtualState;
}

const LabResponseLightSchema = z.object({
  status: z.number().int(),
  statusText: z.string(),
  latencyMs: z.number(),
  sizeBytes: z.number(),
  headers: z.record(z.string(), z.string()),
  body: z.unknown(),
  timing: z.object({
    dnsMs: z.number(),
    tlsMs: z.number(),
    ttfbMs: z.number(),
    transferMs: z.number(),
  }),
  humanHint: z.string().optional(),
  replayedIdempotency: z.boolean().optional(),
});

const VirtualStateLightSchema = z.object({
  products: z.array(z.unknown()),
  orders: z.array(z.unknown()),
  shipments: z.array(z.unknown()),
  appointments: z.array(z.unknown()),
  payments: z.array(z.unknown()),
  exportJobs: z.record(z.string(), z.unknown()),
  idempotencyCache: z.record(z.string(), z.unknown()),
  rateLimitCounter: z.number(),
  activeTokens: z.record(z.string(), z.unknown()),
  refreshTokens: z.record(z.string(), z.unknown()),
  processedWebhookIds: z.array(z.string()).default([]),
  capstoneFixed: z.object({
    endpointMigrated: z.boolean(),
    authRefreshed: z.boolean(),
    payloadFixed: z.boolean(),
    webhookVerified: z.boolean(),
  }),
});

const TrailEntrySchema = z.object({
  rawRequest: LabRequestSchema,
  request: LabRequestSchema,
  response: LabResponseLightSchema,
  stateAfter: VirtualStateLightSchema,
});

const AssertionResultSchema = z.object({
  id: z.string(),
  label: z.string(),
  pass: z.boolean(),
  actual: z.string().optional(),
  expected: z.string().optional(),
  waitingFor: z.string().optional(),
});

const StoredMissionTrailSchema = z.object({
  trail: z.array(TrailEntrySchema).max(MAX_TRAIL_LENGTH),
  results: z.array(AssertionResultSchema),
  virtualState: VirtualStateLightSchema,
});

function resolveRequestVariables(
  rawRequest: LabRequest,
  variables: Record<string, string>
): LabRequest {
  const resolvedHeaders: Record<string, string> = {};
  for (const [key, value] of Object.entries(rawRequest.headers)) {
    const trimmedKey = key.trim();
    if (trimmedKey) {
      resolvedHeaders[trimmedKey] = interpolateVariables(value, variables);
    }
  }

  return {
    method: rawRequest.method,
    url: interpolateVariables(rawRequest.url.trim(), variables),
    headers: resolvedHeaders,
    body: interpolateVariables(rawRequest.body, variables),
  };
}

export function executeStep(
  rawRequest: LabRequest,
  variables: Record<string, string>,
  state: VirtualState
): ExecuteStepResult {
  const resolvedRequest = resolveRequestVariables(rawRequest, variables);
  const { response, nextState, newVariables } = executeVirtualRequest(
    rawRequest,
    variables,
    state
  );

  const entry: TrailEntry = {
    rawRequest: {
      ...rawRequest,
      headers: { ...rawRequest.headers },
    },
    request: resolvedRequest,
    response: response as LabResponse,
    stateAfter: nextState,
  };

  return {
    entry,
    nextState,
    newVariables,
  };
}

export function runSteps(
  steps: LabRequest[],
  initialVariables: Record<string, string> = DEFAULT_VARIABLES,
  initialState: VirtualState = createInitialVirtualState()
): TrailEntry[] {
  let currentVars = { ...initialVariables };
  let currentState = initialState;
  const trail: TrailEntry[] = [];

  for (const step of steps) {
    const result = executeStep(step, currentVars, currentState);
    trail.push(result.entry);
    currentState = result.nextState;
    if (result.newVariables) {
      currentVars = { ...currentVars, ...result.newVariables };
    }
  }

  return trail.slice(-MAX_TRAIL_LENGTH);
}

function getTrailStorageKey(itemCode: string): string {
  return `${TRAIL_STORAGE_PREFIX}${itemCode}`;
}

export function loadMissionTrail(itemCode: string): StoredMissionTrail | null {
  if (typeof window === 'undefined' || !window.sessionStorage) {
    return null;
  }

  try {
    const raw = window.sessionStorage.getItem(getTrailStorageKey(itemCode));
    if (!raw) {
      return null;
    }

    const parsedJson = JSON.parse(raw) as unknown;
    const cleaned = stripDangerousKeys(parsedJson);
    const validated = StoredMissionTrailSchema.safeParse(cleaned);
    if (!validated.success) {
      return null;
    }

    return {
      trail: validated.data.trail.slice(-MAX_TRAIL_LENGTH) as TrailEntry[],
      results: validated.data.results as AssertionResult[],
      virtualState: validated.data.virtualState as VirtualState,
    };
  } catch {
    return null;
  }
}

export function saveMissionTrail(
  itemCode: string,
  data: StoredMissionTrail
): void {
  if (typeof window === 'undefined' || !window.sessionStorage) {
    return;
  }

  try {
    const payload: StoredMissionTrail = {
      trail: data.trail.slice(-MAX_TRAIL_LENGTH),
      results: data.results,
      virtualState: data.virtualState,
    };
    window.sessionStorage.setItem(
      getTrailStorageKey(itemCode),
      JSON.stringify(payload)
    );
  } catch {
    // Mode privat atau kuota penuh: lanjutkan tanpa penyimpanan
  }
}

export function clearMissionTrail(itemCode: string): void {
  if (typeof window === 'undefined' || !window.sessionStorage) {
    return;
  }

  try {
    window.sessionStorage.removeItem(getTrailStorageKey(itemCode));
  } catch {
    // Abaikan kegagalan sessionStorage
  }
}
