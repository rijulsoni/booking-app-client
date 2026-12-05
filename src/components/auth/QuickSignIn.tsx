import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Mail, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import api from "@/lib/api";
import { errorMessage, markSignedIn } from "@/lib/auth";

interface AuthOptions {
  email_code: boolean;
  google: boolean;
  google_client_id: string | null;
  phone: boolean;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: { client_id: string; callback: (response: { credential: string }) => void }) => void;
          renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}

const GOOGLE_SCRIPT = "https://accounts.google.com/gsi/client";

/** The Google button, only when the API has a Google client ID configured. */
const GoogleButton = ({ clientId, onCredential }: { clientId: string; onCredential: (credential: string) => void }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const render = () => {
      if (!window.google || !ref.current) return;
      window.google.accounts.id.initialize({ client_id: clientId, callback: (response) => onCredential(response.credential) });
      window.google.accounts.id.renderButton(ref.current, { theme: "outline", size: "large", width: ref.current.offsetWidth || 320, text: "continue_with" });
    };
    if (window.google) return render();
    const script = document.createElement("script");
    script.src = GOOGLE_SCRIPT;
    script.async = true;
    script.onload = render;
    document.head.appendChild(script);
  }, [clientId, onCredential]);
  return <div ref={ref} className="flex min-h-[44px] w-full justify-center" />;
};

type Method = "email" | "phone";

/**
 * Password-free ways in: a 6-digit code by email (always), by SMS (when Twilio is set up)
 * and Google (when a Google client ID is set). Calls onSignedIn once the session cookie is set.
 */
const QuickSignIn = ({ onSignedIn }: { onSignedIn: () => void }) => {
  const options = useQuery({ queryKey: ["auth-options"], queryFn: async () => (await api.get<AuthOptions>("/auth/options")).data, staleTime: Infinity });
  const [method, setMethod] = useState<Method | null>(null);
  const [address, setAddress] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const done = () => {
    markSignedIn();
    onSignedIn();
  };

  const signInWithGoogle = async (credential: string) => {
    try {
      await api.post("/login/google", { credential });
      done();
    } catch (err) {
      toast.error(errorMessage(err, "Google sign-in failed."));
    }
  };

  const send = async () => {
    setBusy(true);
    try {
      const { data } = await api.post<{ message: string }>(method === "phone" ? "/login/phone" : "/login/code", method === "phone" ? { phone: address } : { email: address });
      toast.success(data.message);
      setSent(true);
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't send the code."));
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    setBusy(true);
    try {
      await api.post(method === "phone" ? "/login/phone/verify" : "/login/code/verify", method === "phone" ? { phone: address, code } : { email: address, code });
      done();
    } catch (err) {
      toast.error(errorMessage(err, "That code didn't work."));
      setCode("");
    } finally {
      setBusy(false);
    }
  };

  const reset = (next: Method | null) => {
    setMethod(next);
    setAddress("");
    setCode("");
    setSent(false);
  };

  return (
    <div className="mt-6">
      <div className="relative mb-5 text-center text-xs uppercase tracking-wide text-gray-500">
        <span className="relative z-10 bg-white px-3">or</span>
        <span className="absolute inset-x-0 top-1/2 border-t" aria-hidden />
      </div>

      {method ? (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (sent) verify();
            else send();
          }}
        >
          {!sent ? (
            <div>
              <Label htmlFor="quick-address">{method === "phone" ? "Mobile number on your account" : "Email"}</Label>
              <Input
                id="quick-address"
                className="mt-1.5"
                type={method === "phone" ? "tel" : "email"}
                autoComplete={method === "phone" ? "tel" : "email"}
                inputMode={method === "phone" ? "tel" : "email"}
                placeholder={method === "phone" ? "98765 43210" : "you@example.com"}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                autoFocus
              />
            </div>
          ) : (
            <div>
              <Label htmlFor="quick-code">6-digit code sent to {address}</Label>
              <Input
                id="quick-code"
                className="mt-1.5 text-center text-lg tracking-[0.4em]"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                required
                autoFocus
              />
            </div>
          )}
          <Button type="submit" className="w-full" disabled={busy || (sent ? code.length !== 6 : !address)}>
            {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {sent ? "Sign in" : "Send code"}
          </Button>
          <div className="flex justify-between text-sm">
            <button type="button" className="text-gray-600 hover:text-gray-900" onClick={() => reset(null)}>Back</button>
            {sent && <button type="button" className="text-hotel-blue hover:underline" onClick={send} disabled={busy}>Send a new code</button>}
          </div>
        </form>
      ) : (
        <div className="space-y-3">
          {options.data?.google && options.data.google_client_id && (
            <GoogleButton clientId={options.data.google_client_id} onCredential={signInWithGoogle} />
          )}
          <Button type="button" variant="outline" className="w-full" onClick={() => reset("email")}>
            <Mail className="mr-2 h-4 w-4" /> Email me a sign-in code
          </Button>
          {options.data?.phone && (
            <Button type="button" variant="outline" className="w-full" onClick={() => reset("phone")}>
              <Smartphone className="mr-2 h-4 w-4" /> Text me a sign-in code
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default QuickSignIn;
