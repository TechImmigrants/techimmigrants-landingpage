import type { SurveyResults } from "./results";

const ENDPOINT = "/api/member-survey";
const TIMEOUT_MS = 15_000;

export async function fetchResults(): Promise<SurveyResults> {
  const response = await fetch(ENDPOINT);
  // Static hosting answers unknown paths with the homepage, so check the type too.
  if (!response.ok || !response.headers.get("Content-Type")?.includes("json")) {
    throw new Error(`results unavailable (${response.status})`);
  }
  return response.json();
}

/** Resolves only when the server confirms the answers were stored. */
export async function sendAnswers(body: unknown) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    // Missing in Safari before 16, where the request simply has no time limit.
    signal: AbortSignal.timeout?.(TIMEOUT_MS),
  });
  if (response.status !== 201) throw new Error(`answers not saved (${response.status})`);
}
