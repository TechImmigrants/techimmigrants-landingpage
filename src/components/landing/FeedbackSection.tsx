import { useState } from "react";
import { Send, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { sendFailure } from "@/lib/sendForm";
import { cn } from "@/lib/utils";
import { sendFeedback } from "@/feedback/api";
import { feedbackErrors } from "@/feedback/content";
import { MAX_MESSAGE, type ReferralId } from "@/feedback/schema";

const persianNumber = new Intl.NumberFormat("fa-IR");

const referralOptions: { value: ReferralId; label: string }[] = [
  { value: "youtube", label: "یوتیوب" },
  { value: "telegram", label: "تلگرام" },
  { value: "twitter", label: "توئیتر / ایکس" },
  { value: "friend", label: "معرفی دوستان" },
  { value: "linkedin", label: "لینکدین" },
  { value: "other", label: "سایر" },
];

export function FeedbackSection() {
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [feedback, setFeedback] = useState("");
  const [referral, setReferral] = useState<ReferralId | "">("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const message = feedback.trim();
    if (!message) {
      setError("لطفاً اول نظرت رو بنویس.");
      return;
    }

    setError("");
    setSent(false);
    setIsSubmitting(true);
    try {
      await sendFeedback({ rating: rating || null, message, referral: referral || null, website });
      setSent(true);
      setRating(0);
      setFeedback("");
      setReferral("");
    } catch (cause) {
      console.error(cause);
      setError(feedbackErrors[sendFailure(cause)]);
    } finally {
      // Cleared either way, so a browser that autofilled it doesn't block a retry.
      setWebsite("");
      setIsSubmitting(false);
    }
  };

  return (
    <section id="feedback" className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              کمک کن این وب‌سایت بهتر بشه
            </h2>
            <p className="text-muted-foreground">
              چی خوب بود؟ چی می‌تونه بهتر بشه؟
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-card rounded-xl p-6 border border-border space-y-6"
          >
            {/* Rating */}
            <div role="group" aria-labelledby="feedback-rating">
              <p id="feedback-rating" className="text-sm font-medium text-foreground mb-2">
                امتیاز کلی (اختیاری)
              </p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1.5 transition-transform hover:scale-110 motion-reduce:transform-none"
                    aria-label={`${persianNumber.format(star)} از ${persianNumber.format(5)}`}
                    aria-pressed={rating === star}
                  >
                    <Star
                      className={cn(
                        "h-8 w-8 transition-colors",
                        (hoverRating || rating) >= star
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-muted-foreground/60"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Feedback Text */}
            <div>
              <label
                htmlFor="feedback-message"
                className="block text-sm font-medium text-foreground mb-2"
              >
                نظرت چیه؟ چه چیزی رو پیشنهاد می‌کنی؟
              </label>
              <Textarea
                id="feedback-message"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="هر نظر یا پیشنهادی داری اینجا بنویس..."
                rows={4}
                maxLength={MAX_MESSAGE}
                readOnly={isSubmitting}
                required
              />
            </div>

            {/* Referral Source */}
            <div>
              <label
                htmlFor="feedback-referral"
                className="block text-sm font-medium text-foreground mb-2"
              >
                از کجا با تک ایمیگرنتس آشنا شدی؟ (اختیاری)
              </label>
              <select
                id="feedback-referral"
                value={referral}
                onChange={(e) => setReferral(e.target.value as ReferralId | "")}
                className="h-11 w-full rounded-md border border-input bg-background px-3 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="">انتخاب کن…</option>
                {referralOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Honeypot: hidden from people and assistive technology */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="feedback-website">Website</label>
              <input
                id="feedback-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <p role="status" className="text-sm font-medium text-foreground empty:hidden">
              {sent ? "ممنون از بازخوردت! نظرت برای ما خیلی ارزشمنده." : ""}
            </p>

            <Button type="submit" size="lg" className="w-full gap-2" disabled={isSubmitting}>
              <Send className="h-4 w-4" />
              {isSubmitting ? "در حال ارسال..." : "ارسال بازخورد"}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
