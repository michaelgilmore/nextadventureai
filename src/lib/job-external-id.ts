export const JOB_EXTERNAL_ID_MAX_LENGTH = 120;

export function normalizeExternalJobId(value: string | null | undefined): string | null {
  const normalized = value?.trim() ?? "";
  if (!normalized) return null;
  if (normalized.length > JOB_EXTERNAL_ID_MAX_LENGTH) {
    throw new Error(`Job ID must be ${JOB_EXTERNAL_ID_MAX_LENGTH} characters or fewer.`);
  }
  return normalized;
}
