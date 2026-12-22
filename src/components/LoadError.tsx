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
        مشکلی در بارگذاری پیش آمد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.
      </p>
      <Button variant="outline" onClick={() => window.location.reload()}>
        تلاش دوباره
      </Button>
    </div>
  );
}
