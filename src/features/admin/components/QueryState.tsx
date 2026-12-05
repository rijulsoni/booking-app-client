import { AlertCircle, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/auth";

export const ErrorState = ({ error, onRetry }: { error: unknown; onRetry?: () => void }) => (
  <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-10 text-center">
    <AlertCircle className="h-6 w-6 text-red-600" aria-hidden />
    <p className="text-sm text-gray-700">{errorMessage(error, "Could not load data")}</p>
    {onRetry && (
      <Button variant="outline" size="sm" onClick={onRetry}>
        Try again
      </Button>
    )}
  </div>
);

export const EmptyState = ({ message }: { message: string }) => (
  <div className="flex flex-col items-center gap-2 p-10 text-center text-sm text-muted-foreground">
    <Inbox className="h-6 w-6" aria-hidden />
    {message}
  </div>
);
