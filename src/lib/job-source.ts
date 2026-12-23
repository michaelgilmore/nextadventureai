export const JOB_SOURCE_MAX_LENGTH = 80;

export function normalizeJobSource(value: string | null | undefined): string | null {
  const normalized = value?.trim() ?? "";
  if (!normalized) return null;
  if (normalized.length > JOB_SOURCE_MAX_LENGTH) {
    throw new Error(`Job source must be ${JOB_SOURCE_MAX_LENGTH} characters or fewer.`);
  }
  return normalized;
}

export function jobSourceLabel(value: string): string {
  const normalized = value.trim();
  const legacyLabels: Record<string, string> = {
    linkedin: "LinkedIn",
    web: "Web",
    pasted: "Pasted posting",
  };
  return legacyLabels[normalized.toLowerCase()] ?? normalized;
}
