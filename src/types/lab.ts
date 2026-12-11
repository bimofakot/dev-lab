export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS';

export type HelpTier = 'micro-drill' | 'quick-fill' | 'socratic' | 'openapi';

export type FoundationKind =
  | 'flow'
  | 'naming'
  | 'url-pii'
  | 'headers-body'
  | 'json-iso'
  | 'status-rfc9457';

export interface LabRequest {
  method: HttpMethod;
  url: string;
  headers: Record<string, string>;
  body: string;
}

export interface LabResponse {
  status: number;
  statusText: string;
  latencyMs: number;
  sizeBytes: number;
  headers: Record<string, string>;
  body: unknown;
  timing: {
    dnsMs: number;
    tlsMs: number;
    ttfbMs: number;
    transferMs: number;
  };
  humanHint?: string;
  replayedIdempotency?: boolean;
}

export interface VirtualState {
  products: Array<{
    id: string;
    name: string;
    category: string;
    city: string;
    price: number;
    stock: number;
    available: boolean;
    etag: string;
  }>;
  orders: Array<{
    id: string;
    ownerId: string;
    customerName: string;
    items: Array<{ productId: string; qty: number }>;
    totalIdr: number;
    status: 'pending' | 'paid' | 'shipped' | 'cancelled';
    createdAt: string;
  }>;
  shipments: Array<{
    awb: string;
    courier: string;
    origin: string;
    destination: string;
    status: 'manifested' | 'in_transit' | 'delivered';
    weightGram: number;
    updatedAt: string;
  }>;
  appointments: Array<{
    id: string;
    patientName: string;
    clinic: string;
    scheduledAt: string;
    status: 'booked' | 'checked_in' | 'cancelled';
  }>;
  payments: Array<{
    id: string;
    method: 'QRIS' | 'VA_BCA' | 'VA_MANDIRI';
    amountIdr: number;
    status: 'waiting' | 'settled';
    createdAt: string;
  }>;
  exportJobs: Record<string, { id: string; status: 'queued' | 'processing' | 'ready'; progress: number; pollCount: number; downloadUrl?: string }>;
  idempotencyCache: Record<string, { bodyHash: string; response: LabResponse }>;
  rateLimitCounter: number;
  activeTokens: Record<string, { userId: string; role: 'cashier' | 'admin'; expired: boolean }>;
  refreshTokens: Record<string, { userId: string; role: 'cashier' | 'admin' }>;
  processedWebhookIds: string[];
  capstoneFixed: {
    endpointMigrated: boolean;
    authRefreshed: boolean;
    payloadFixed: boolean;
    webhookVerified: boolean;
  };
}

export type GraderTarget =
  | 'request.method'
  | 'request.host'
  | 'request.path'
  | 'request.query'
  | 'request.header'
  | 'request.rawHeader'
  | 'request.body'
  | 'response.status'
  | 'response.header'
  | 'response.body'
  | 'response.flag'
  | 'state';

export type GraderOperator =
  | 'equals'
  | 'notEquals'
  | 'contains'
  | 'notContains'
  | 'oneOf'
  | 'exists'
  | 'absent'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'lengthEquals';

export interface ValueFromRef {
  check: string;
  target: GraderTarget;
  path?: string;
  name?: string;
  prefix?: string;
}

export interface CheckCondition {
  target: GraderTarget;
  name?: string;
  path?: string;
  op: GraderOperator;
  value?: unknown;
  valueFrom?: ValueFromRef;
}

export interface MissionCheck {
  id: string;
  label: string;
  expected: string;
  after?: string;
  all: CheckCondition[];
}

export interface MissionShortcut {
  name: string;
  steps: LabRequest[];
}

export interface TrailEntry {
  rawRequest: LabRequest;
  request: LabRequest;
  response: LabResponse;
  stateAfter: VirtualState;
}

export interface AssertionResult {
  id: string;
  label: string;
  pass: boolean;
  actual?: string;
  expected?: string;
  waitingFor?: string;
}

export interface OpenApiMiniSpec {
  method: HttpMethod;
  path: string;
  summary: string;
  requiredHeaders?: string[];
  queryParams?: Array<{ name: string; type: string; required?: boolean; description: string }>;
  requestBodyFields?: Array<{ name: string; type: string; required?: boolean; example: string; description: string }>;
  responses: Array<{ status: number; description: string }>;
}

export interface CurriculumItem {
  trackSlug: 'rest-api';
  itemCode: string;
  slug: string;
  chapterNumber: number;
  chapterTitle: string;
  orderInChapter: number;
  type: 'foundation' | 'mission';
  foundationKind?: FoundationKind;
  helpTier: HelpTier;
  title: string;
  subtitle: string;
  durationMinutes: number;
  xp: number;
  domainTag: string;
  scenario: string;
  learningObjectives: string[];
  initialRequest: LabRequest;
  hints?: [string, string, string];
  openApiSpec?: OpenApiMiniSpec;
  checks?: MissionCheck[];
  key?: LabRequest[];
  shortcuts?: MissionShortcut[];
  productionTakeaway: string;
  relatedBlogSlug: string;
  glossaryTerms: string[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  category: 'HTTP' | 'REST' | 'Keamanan' | 'Produksi' | 'Format Data';
  shortDefinition: string;
  example?: string;
}

export interface QuickCheckQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface BlogSection {
  id: string;
  heading: string;
  paragraphs: string[];
  glossaryHighlights?: string[];
  tryInLab?: {
    label: string;
    targetMissionSlug?: string;
    request: LabRequest;
  };
  quickCheck?: QuickCheckQuestion;
}

export interface BlogPost {
  slug: string;
  chapterNumber: number;
  title: string;
  excerpt: string;
  author: string;
  publishedAt: string;
  lastVerifiedAt: string;
  readingTimeMinutes: number;
  tags: string[];
  relatedMissionSlugs: string[];
  sections: BlogSection[];
}

export interface RequestHistoryEntry {
  id: string;
  timestamp: string;
  method: HttpMethod;
  url: string;
  status: number;
  latencyMs: number;
  request: LabRequest;
  responsePreview: string;
}

export interface CompletedProgressRecord {
  xp: number;
  completedAt: string;
  usedQuickFill?: boolean;
  firstTryBonus?: boolean;
  baseXpAwarded?: number;
}

export interface DailyStreakState {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  freezesRemaining: number;
  freezeUsedDates?: string[];
}

export interface TrackRankInfo {
  tier: number;
  title: string;
  nextTitle: string | null;
  completedChapters: number;
  totalChapters: number;
}

export type ThemeMode = 'system' | 'light' | 'dark';

export type OnboardingExperience = 'beginner' | 'experienced';

export interface OnboardingState {
  experience?: OnboardingExperience;
  introCompletedAt?: string;
}

export type DailyGoalTarget = 1 | 2 | 3;

export interface DailyGoalState {
  targetSteps: DailyGoalTarget;
  dateKey: string | null;
  completedToday: number;
}

export interface EarnedBadgeRecord {
  earnedAt: string;
}

export interface ProgressStoreV3 {
  schemaVersion: 3;
  curriculumVersion: string;
  theme: 'light' | 'dark';
  themeMode?: ThemeMode;
  completedItems: Record<string, CompletedProgressRecord>;
  placementResult?: {
    score: number;
    total: number;
    recommendedChapter: number;
    completedAt: string;
  };
  onboarding?: OnboardingState;
  dailyGoal?: DailyGoalState;
  earnedBadges?: Record<string, EarnedBadgeRecord>;
  requestHistory: RequestHistoryEntry[];
  variables: Record<string, string>;
  trackRanks?: Record<string, number>;
  streak?: DailyStreakState;
}

export type SandboxSchemaId = 'umkm-pos' | 'qris-payment' | 'logistics-resi';

export interface WebhookEventTemplate {
  id: string;
  eventType: string;
  title: string;
  description: string;
  payload: Record<string, unknown>;
}
