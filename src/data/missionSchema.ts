import '../zodConfig';
import { z } from 'zod';
import type {
  CheckCondition,
  CurriculumItem,
  GraderOperator,
  GraderTarget,
  LabRequest,
  MissionCheck,
  MissionShortcut,
  ValueFromRef,
} from '../types/lab';

const DANGEROUS_PATH_SEGMENTS = new Set(['__proto__', 'constructor', 'prototype']);

export const GRADER_TARGETS = [
  'request.method',
  'request.host',
  'request.path',
  'request.query',
  'request.header',
  'request.rawHeader',
  'request.body',
  'response.status',
  'response.header',
  'response.body',
  'response.flag',
  'state',
] as const satisfies readonly GraderTarget[];

export const GRADER_OPERATORS = [
  'equals',
  'notEquals',
  'contains',
  'notContains',
  'oneOf',
  'exists',
  'absent',
  'gt',
  'gte',
  'lt',
  'lte',
  'lengthEquals',
] as const satisfies readonly GraderOperator[];

export const TARGETS_REQUIRING_NAME = new Set<GraderTarget>([
  'request.query',
  'request.header',
  'request.rawHeader',
  'response.header',
  'response.flag',
]);

export const TARGETS_REQUIRING_PATH = new Set<GraderTarget>([
  'request.body',
  'response.body',
  'state',
]);

export function hasDangerousPathSegment(pathValue: string): boolean {
  return pathValue
    .split('.')
    .some((segment) => DANGEROUS_PATH_SEGMENTS.has(segment));
}

const SafePathSchema = z
  .string()
  .min(1, 'Path tidak boleh kosong.')
  .refine(
    (val) => !hasDangerousPathSegment(val),
    'Path tidak boleh mengandung segmen __proto__, constructor, atau prototype.'
  );

export const HttpMethodSchema = z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']);

export const LabRequestSchema: z.ZodType<LabRequest> = z
  .object({
    method: HttpMethodSchema,
    url: z.string().min(1),
    headers: z.record(z.string(), z.string()),
    body: z.string(),
  })
  .strict();

const OpenApiMiniSpecSchema = z
  .object({
    method: HttpMethodSchema,
    path: z.string().min(1),
    summary: z.string().min(1),
    requiredHeaders: z.array(z.string()).optional(),
    queryParams: z
      .array(
        z
          .object({
            name: z.string().min(1),
            type: z.string().min(1),
            required: z.boolean().optional(),
            description: z.string().min(1),
          })
          .strict()
      )
      .optional(),
    requestBodyFields: z
      .array(
        z
          .object({
            name: z.string().min(1),
            type: z.string().min(1),
            required: z.boolean().optional(),
            example: z.string(),
            description: z.string().min(1),
          })
          .strict()
      )
      .optional(),
    responses: z
      .array(
        z
          .object({
            status: z.number().int().min(100).max(599),
            description: z.string().min(1),
          })
          .strict()
      )
      .min(1),
  })
  .strict();

export const GraderTargetSchema = z.enum(GRADER_TARGETS);
export const GraderOperatorSchema = z.enum(GRADER_OPERATORS);

export const ValueFromRefSchema: z.ZodType<ValueFromRef> = z
  .object({
    check: z.string().min(1),
    target: GraderTargetSchema,
    path: SafePathSchema.optional(),
    name: z.string().min(1).optional(),
    prefix: z.string().optional(),
  })
  .strict();

export const CheckConditionSchema: z.ZodType<CheckCondition> = z
  .object({
    target: GraderTargetSchema,
    name: z.string().min(1).optional(),
    path: SafePathSchema.optional(),
    op: GraderOperatorSchema,
    value: z.unknown().optional(),
    valueFrom: ValueFromRefSchema.optional(),
  })
  .strict();

export const MissionCheckSchema: z.ZodType<MissionCheck> = z
  .object({
    id: z.string().min(1),
    label: z.string().min(1),
    expected: z.string().min(1),
    after: z.string().min(1).optional(),
    all: z.array(CheckConditionSchema).min(1),
  })
  .strict();

export const MissionShortcutSchema: z.ZodType<MissionShortcut> = z
  .object({
    name: z.string().min(1),
    steps: z.array(LabRequestSchema).min(1),
  })
  .strict();

export const MissionDefinitionSchema = z
  .object({
    trackSlug: z.literal('rest-api'),
    itemCode: z.string().min(3),
    slug: z.string().min(3),
    chapterNumber: z.number().int().min(2).max(8),
    chapterTitle: z.string().min(1),
    orderInChapter: z.number().int().min(1),
    type: z.literal('mission'),
    helpTier: z.enum(['micro-drill', 'quick-fill', 'socratic', 'openapi']),
    title: z.string().min(3),
    subtitle: z.string().min(1),
    durationMinutes: z.number().int().positive(),
    xp: z.number().int().positive(),
    domainTag: z.string().min(1),
    scenario: z.string().min(1),
    learningObjectives: z.array(z.string().min(1)).min(1),
    initialRequest: LabRequestSchema,
    hints: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1)]).optional(),
    openApiSpec: OpenApiMiniSpecSchema.optional(),
    checks: z.array(MissionCheckSchema).min(1),
    key: z.array(LabRequestSchema).min(1),
    shortcuts: z.array(MissionShortcutSchema).min(1),
    productionTakeaway: z.string().min(1),
    relatedBlogSlug: z.string().min(3),
    glossaryTerms: z.array(z.string().min(1)),
  })
  .strict()
  .superRefine((mission, ctx) => {
    const seenCheckIds = new Set<string>();

    for (let i = 0; i < mission.checks.length; i++) {
      const check = mission.checks[i];
      const prefix = `[${mission.itemCode}] Check "${check.id}"`;

      if (seenCheckIds.has(check.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['checks', i, 'id'],
          message: `${prefix}: id check duplikat dalam misi.`,
        });
      }

      if (check.after !== undefined && !seenCheckIds.has(check.after)) {
        ctx.addIssue({
          code: 'custom',
          path: ['checks', i, 'after'],
          message: `${prefix}: "after" (${check.after}) harus merujuk id check yang sudah ada sebelumnya.`,
        });
      }

      for (let j = 0; j < check.all.length; j++) {
        const cond = check.all[j];

        if (TARGETS_REQUIRING_NAME.has(cond.target) && (!cond.name || cond.name.trim().length === 0)) {
          ctx.addIssue({
            code: 'custom',
            path: ['checks', i, 'all', j, 'name'],
            message: `${prefix}: target "${cond.target}" wajib mengisi field "name".`,
          });
        }

        if (!TARGETS_REQUIRING_NAME.has(cond.target) && cond.name !== undefined) {
          ctx.addIssue({
            code: 'custom',
            path: ['checks', i, 'all', j, 'name'],
            message: `${prefix}: target "${cond.target}" tidak menerima field "name".`,
          });
        }

        if (TARGETS_REQUIRING_PATH.has(cond.target) && (!cond.path || cond.path.trim().length === 0)) {
          ctx.addIssue({
            code: 'custom',
            path: ['checks', i, 'all', j, 'path'],
            message: `${prefix}: target "${cond.target}" wajib mengisi field "path".`,
          });
        }

        if (!TARGETS_REQUIRING_PATH.has(cond.target) && cond.path !== undefined) {
          ctx.addIssue({
            code: 'custom',
            path: ['checks', i, 'all', j, 'path'],
            message: `${prefix}: target "${cond.target}" tidak menerima field "path".`,
          });
        }

        if (cond.op !== 'exists' && cond.op !== 'absent' && cond.value === undefined && cond.valueFrom === undefined) {
          ctx.addIssue({
            code: 'custom',
            path: ['checks', i, 'all', j],
            message: `${prefix}: operator "${cond.op}" wajib memiliki "value" atau "valueFrom".`,
          });
        }

        if (cond.op === 'oneOf' && !Array.isArray(cond.value)) {
          ctx.addIssue({
            code: 'custom',
            path: ['checks', i, 'all', j, 'value'],
            message: `${prefix}: operator "oneOf" wajib memiliki "value" berupa array.`,
          });
        }

        if (cond.valueFrom) {
          if (!seenCheckIds.has(cond.valueFrom.check)) {
            ctx.addIssue({
              code: 'custom',
              path: ['checks', i, 'all', j, 'valueFrom', 'check'],
              message: `${prefix}: valueFrom.check "${cond.valueFrom.check}" harus merujuk id check yang sudah ada sebelumnya.`,
            });
          }

          if (
            TARGETS_REQUIRING_NAME.has(cond.valueFrom.target) &&
            (!cond.valueFrom.name || cond.valueFrom.name.trim().length === 0)
          ) {
            ctx.addIssue({
              code: 'custom',
              path: ['checks', i, 'all', j, 'valueFrom', 'name'],
              message: `${prefix}: valueFrom target "${cond.valueFrom.target}" wajib mengisi field "name".`,
            });
          }

          if (
            !TARGETS_REQUIRING_NAME.has(cond.valueFrom.target) &&
            cond.valueFrom.name !== undefined
          ) {
            ctx.addIssue({
              code: 'custom',
              path: ['checks', i, 'all', j, 'valueFrom', 'name'],
              message: `${prefix}: valueFrom target "${cond.valueFrom.target}" tidak menerima field "name".`,
            });
          }

          if (
            TARGETS_REQUIRING_PATH.has(cond.valueFrom.target) &&
            (!cond.valueFrom.path || cond.valueFrom.path.trim().length === 0)
          ) {
            ctx.addIssue({
              code: 'custom',
              path: ['checks', i, 'all', j, 'valueFrom', 'path'],
              message: `${prefix}: valueFrom target "${cond.valueFrom.target}" wajib mengisi field "path".`,
            });
          }

          if (
            !TARGETS_REQUIRING_PATH.has(cond.valueFrom.target) &&
            cond.valueFrom.path !== undefined
          ) {
            ctx.addIssue({
              code: 'custom',
              path: ['checks', i, 'all', j, 'valueFrom', 'path'],
              message: `${prefix}: valueFrom target "${cond.valueFrom.target}" tidak menerima field "path".`,
            });
          }
        }
      }

      seenCheckIds.add(check.id);
    }
  });

export type MissionDefinition = z.infer<typeof MissionDefinitionSchema> & CurriculumItem;

export function formatMissionValidationError(raw: unknown, error: z.ZodError): string {
  const rawRecord = raw !== null && typeof raw === 'object' ? (raw as Record<string, unknown>) : null;
  const itemCode = typeof rawRecord?.itemCode === 'string' && rawRecord.itemCode.trim()
    ? rawRecord.itemCode
    : '(itemCode tidak diketahui)';
  const rawChecks = Array.isArray(rawRecord?.checks) ? rawRecord.checks : null;

  const details = error.issues.map((issue) => {
    const pathStr = issue.path.length > 0 ? issue.path.join('.') : 'root';
    let checkIdHint = '';
    if (issue.path[0] === 'checks' && typeof issue.path[1] === 'number' && rawChecks) {
      const checkObj = rawChecks[issue.path[1]] as Record<string, unknown> | undefined;
      if (checkObj && typeof checkObj.id === 'string' && checkObj.id.trim()) {
        checkIdHint = ` (check "${checkObj.id}")`;
      }
    }
    return `[${itemCode}]${checkIdHint} ${pathStr}: ${issue.message}`;
  });

  return details.join('; ');
}

export function validateMissionDefinition(
  raw: unknown
): { ok: true; data: MissionDefinition } | { ok: false; error: string } {
  const parsed = MissionDefinitionSchema.safeParse(raw);
  if (parsed.success) {
    return { ok: true, data: parsed.data };
  }
  return { ok: false, error: formatMissionValidationError(raw, parsed.error) };
}
