import { Link } from "react-router-dom";
import { MapPin, MessageCircle, Mic, Youtube, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { persianCommunityStats } from "@/content/communityData";

export function CommunitySection() {
  return (
    <section id="community" className="py-16 bg-gradient-to-b from-primary/5 to-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            جامعه‌ی تک ایمیگرنتس
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            کنار هزاران ایرانی دیگه‌ای باش که توی مسیر مهاجرت و کار توی تکنولوژی هستن. سؤال بپرس و تجربه‌ت رو به اشتراک بذار.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* Telegram Card */}
          <div className="bg-card rounded-2xl p-8 border border-border shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
              <MessageCircle className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-3">
              گروه تلگرام
            </h2>
            <p className="text-muted-foreground mb-6">
              اینجا سؤال می‌پرسی، تجربه‌ت رو می‌گی و با آدم‌های هم‌فکر آشنا می‌شی. هر هفته هم مطالب مفید و خبر مصاحبه‌های جدید رو می‌ذاریم.
            </p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
              <Users className="h-4 w-4" />
              <span>بیش از {persianCommunityStats.telegramGroupMembers} عضو</span>
            </div>
            <Button size="lg" className="w-full gap-2 transition-transform hover:scale-[1.02]" asChild>
              <a
                href="https://t.me/techimmigrants"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-5 w-5" />
                عضو گروه تلگرام شو
              </a>
            </Button>
          </div>

          {/* YouTube Card */}
          <div className="bg-card rounded-2xl p-8 border border-border shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <div className="w-16 h-16 bg-destructive/10 rounded-2xl flex items-center justify-center mb-6">
              <Youtube className="h-8 w-8 text-destructive" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-3">
              کانال یوتیوب
            </h2>
            <p className="text-muted-foreground mb-6">
              همه‌ی مصاحبه‌ها توی کانال یوتیوب ما منتشر می‌شن. سابسکرایب کن تا از مصاحبه‌های جدید و لایوها باخبر بشی.
            </p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
              <Youtube className="h-4 w-4" />
              <span>بیش از {persianCommunityStats.youtubeVideos} ویدیو منتشر شده</span>
            </div>
            <Button size="lg" variant="outline" className="w-full gap-2 transition-transform hover:scale-[1.02]" asChild>
              <a
                href="https://youtube.com/@techimmigrants"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Youtube className="h-5 w-5" />
                کانال یوتیوب رو ببین
              </a>
            </Button>
          </div>
        </div>

        <div className="mt-6 max-w-4xl mx-auto bg-card rounded-2xl p-8 border border-border shadow-sm flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex-1">
            <h2 className="text-xl font-bold text-foreground mb-3">بگو چی به دردت می‌خوره</h2>
            <p className="text-muted-foreground">
              توی ۲ دقیقه بگو کجایی و چی کمکت می‌کنه، تا دعوت‌ها و پیشنهادهای مرتبط‌تری برای اعضا بیاریم.
            </p>
          </div>
          <Button size="lg" className="gap-2" asChild>
            <Link to="/survey">
              <MapPin className="h-5 w-5" />
              توی نظرسنجی شرکت کن
            </Link>
          </Button>
        </div>

        <div className="mt-6 max-w-4xl mx-auto bg-card rounded-2xl p-8 border border-border shadow-sm flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex-1">
            <h2 className="text-xl font-bold text-foreground mb-3">مهمون لایو بعدی باش</h2>
            <p className="text-muted-foreground">
              اگه تجربه‌ی مهاجرت یا کار توی تکنولوژی داری، بیا توی لایو برای بقیه تعریفش کن.
            </p>
          </div>
          <Button size="lg" variant="outline" className="gap-2" asChild>
            <Link to="/guest">
              <Mic className="h-5 w-5" />
              درخواست بده
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
