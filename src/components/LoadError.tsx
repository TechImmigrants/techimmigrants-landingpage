import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LoadErrorProps {
  title: string;
}

export function LoadError({ title }: LoadErrorProps) {
  return (
    <div role="alert" className="text-center py-16">
      <AlertCircle className="h-12 w-12 text-destructive/60 mx-auto mb-4" />
      <p className="text-foreground text-lg font-medium mb-2">{title}</p>
      <p className="text-muted-foreground text-sm mb-6">
        اینترنتت رو چک کن و دوباره امتحان کن.
      </p>
      <Button variant="outline" size="lg" onClick={() => window.location.reload()}>
        دوباره امتحان کن
      </Button>
    </div>
  );
}
