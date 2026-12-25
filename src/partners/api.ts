import { sendForm } from "../lib/sendForm.ts";
import type { PartnerRequest } from "./schema.ts";

export const sendPartnerRequest = (body: PartnerRequest & { website: string }) =>
  sendForm("/api/partner", body);
