import { sendForm } from "../lib/sendForm.ts";
import type { SurveyResults } from "./results";

const ENDPOINT = "/api/member-survey";

export async function fetchResults(): Promise<SurveyResults> {
  const response = await fetch(ENDPOINT);
  // Static hosting answers unknown paths with the homepage, so check the type too.
  if (!response.ok || !response.headers.get("Content-Type")?.includes("json")) {
    throw new Error(`results unavailable (${response.status})`);
  }
  return response.json();
}

export const sendAnswers = (body: unknown) => sendForm(ENDPOINT, body);
