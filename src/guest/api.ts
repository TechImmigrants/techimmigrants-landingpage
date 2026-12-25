import { sendForm } from "../lib/sendForm.ts";
import type { GuestRequest } from "./schema.ts";

export const sendGuestRequest = (body: GuestRequest & { website: string }) =>
  sendForm("/api/guest", body);
