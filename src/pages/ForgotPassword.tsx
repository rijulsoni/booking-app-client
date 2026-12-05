import { usePageMeta } from "@/hooks/use-page-meta";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthShell from "@/components/AuthShell";
import api from "@/lib/api";
import { errorMessage } from "@/lib/auth";

const ForgotPassword = () => {
  usePageMeta("Reset your password");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setState("sending");
    try {
      await api.post("/password/forgot", { email });
      setState("sent");
    } catch (err) {
      setError(errorMessage(err, "Something went wrong. Please try again."));
      setState("idle");
    }
  };

  if (state === "sent") {
    return (
      <AuthShell title="Check your email">
        <div className="space-y-4 text-center">
          <MailCheck className="mx-auto h-10 w-10 text-hotel-blue" aria-hidden />
          <p className="text-gray-600">
            If an account exists for <span className="font-medium text-gray-900">{email}</span>, we've sent a link to reset the
            password. It works for one hour.
          </p>
          <Button asChild variant="outline" className="w-full">
            <Link to="/signin">Back to sign in</Link>
          </Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Forgot your password?" subtitle="Enter your email and we'll send you a link to choose a new one.">
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <Button type="submit" className="w-full bg-hotel-blue hover:bg-hotel-dark-blue" disabled={state === "sending"}>
          {state === "sending" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Send reset link
        </Button>
        <p className="text-center text-sm">
          <Link to="/signin" className="text-hotel-blue hover:underline">Back to sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
};

export default ForgotPassword;
