import { Heart, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DonationSection() {
  const scrollToFeedback = () => {
    const element = document.querySelector("#feedback");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="donation" className="py-16 bg-gradient-to-b from-card to-background">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Heart className="h-10 w-10 text-primary" />
          </div>

          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            حمایت از تک ایمیگرنتس
          </h2>

          <p className="text-muted-foreground mb-8 leading-relaxed">
            تک ایمیگرنتس یک پروژه کاملاً داوطلبانه است. اگه شرکت یا مجموعه‌تون می‌خواد اسپانسر ما بشه، حمایتتون هزینه‌های نگهداری (سرور، ابزارها، تجهیزات ضبط) رو پوشش می‌ده و کمک می‌کنه مصاحبه‌های بیشتری تولید کنیم.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              variant="outline"
              className="gap-2"
              onClick={scrollToFeedback}
            >
              <Gift className="h-5 w-5" />
              فرصت‌های اسپانسری
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
