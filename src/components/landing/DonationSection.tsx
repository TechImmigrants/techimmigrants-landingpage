import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function DonationSection() {
  return (
    <section id="donation" className="bg-card py-10">
      <div className="container mx-auto flex flex-wrap items-center justify-center gap-x-2 px-4 text-lg">
        <p className="text-foreground">از طرف شرکتی اومدی؟</p>
        <Button size="lg" variant="link" className="px-2 text-lg underline" asChild>
          <Link to="/partners">همکاری و اسپانسری</Link>
        </Button>
      </div>
    </section>
  );
}
