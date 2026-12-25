import { sendForm } from "../lib/sendForm.ts";
import type { Signup } from "./schema.ts";

export const sendSignup = (body: Signup & { consent: boolean; website: string }) =>
  sendForm("/api/join", body);
