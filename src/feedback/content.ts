import type { SendFailure } from "../lib/sendForm.ts";

export const feedbackErrors: Record<SendFailure, string> = {
  failed: "پیامت ذخیره نشد. هنوز همین‌جاست، لطفاً چند لحظه‌ی دیگه دوباره بفرست.",
  unanswered:
    "سایت به‌موقع خبر نداد، پس معلوم نیست پیامت رسیده یا نه. هنوز همین‌جاست و اشکالی نداره دوباره بفرستی.",
};
