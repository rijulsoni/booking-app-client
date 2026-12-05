import { useState } from "react";
import { MailWarning } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import { errorMessage } from "@/lib/auth";
import { cn } from "@/lib/utils";

/** Shown to signed-in guests whose email isn't confirmed yet. */
const VerifyEmailNotice = ({ email, className }: { email: string; className?: string }) => {
  const [sending, setSending] = useState(false);
  const resend = async () => {
    setSending(true);
    try {
      const { data } = await api.post<{ message: string }>("/email/resend_verification");
      toast.success(data.message);
    } catch (err) {
      toast.error(errorMessage(err, "Could not send the email. Try again in a few minutes."));
    } finally {
      setSending(false);
    }
  };
  return (
    <div role="status" className={cn("flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center", className)}>
      <MailWarning className="h-5 w-5 shrink-0" aria-hidden />
      <p className="flex-1">
        Please confirm your email address so we can reach you about your stays. We sent a link to <span className="font-medium">{email}</span>.
      </p>
      <Button size="sm" variant="outline" className="border-amber-300 bg-white" onClick={resend} disabled={sending}>
        {sending ? "Sending…" : "Resend email"}
      </Button>
    </div>
  );
};

export default VerifyEmailNotice;
