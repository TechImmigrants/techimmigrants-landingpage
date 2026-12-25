import { sendForm } from "../lib/sendForm.ts";
import type { Feedback } from "./schema.ts";

export const sendFeedback = (body: Feedback & { website: string }) =>
  sendForm("/api/feedback", body);
