// Privacy rules for anything shown publicly. Small groups could identify a
// person, so they are never published, and counts are rounded down so that one
// new answer cannot be spotted by comparing two visits.

export const MIN_TOTAL = 50;
export const MIN_GROUP = 10;
export const ROUND_TO = 5;

export const resultFields = [
  "country", "stage", "role", "experience", "workplace", "equipment",
  "gear", "help", "channels",
] as const;

export type ResultField = (typeof resultFields)[number];

export interface ResultGroup {
  id: string;
  count: number;
}

export interface ResultBreakdown {
  answered: number;
  groups: ResultGroup[];
}

export interface SurveyResults {
  total: number;
  minTotal: number;
  ready: boolean;
  breakdowns: Partial<Record<ResultField, ResultBreakdown>>;
}

export interface CountRow {
  field: string;
  id: string;
  count: number;
}

const roundDown = (count: number) => Math.floor(count / ROUND_TO) * ROUND_TO;

export function buildResults(
  total: number,
  answered: Partial<Record<ResultField, number>>,
  rows: readonly CountRow[],
): SurveyResults {
  const ready = total >= MIN_TOTAL;
  const results: SurveyResults = {
    total: roundDown(total),
    minTotal: MIN_TOTAL,
    ready,
    breakdowns: {},
  };
  if (!ready) return results;

  for (const field of resultFields) {
    const answeredCount = answered[field] ?? 0;
    const groups = rows
      .filter((row) => row.field === field && row.count >= MIN_GROUP)
      .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id))
      .map(({ id, count }) => ({ id, count: roundDown(count) }));
    if (groups.length && answeredCount >= MIN_TOTAL) {
      results.breakdowns[field] = { answered: roundDown(answeredCount), groups };
    }
  }
  return results;
}

export function share(count: number, answered: number) {
  return answered > 0 ? Math.min(100, Math.round((count / answered) * 100)) : 0;
}
