import { usePageMeta } from "@/hooks/use-page-meta";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import AuthShell from "@/components/AuthShell";
import api from "@/lib/api";
import { errorMessage, hasSession } from "@/lib/auth";
import { useAppDispatch } from "@/redux/hooks";
import { fetchUser } from "@/redux/slices/userSlice";

const VerifyEmail = () => {
  usePageMeta("Verify your email");
  const [params] = useSearchParams();
  const dispatch = useAppDispatch();
  const [state, setState] = useState<"checking" | "done" | "failed">("checking");
  const [message, setMessage] = useState("");
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return; // StrictMode runs effects twice in development
    sent.current = true;
    api
      .post("/email/verify", { token: params.get("token") ?? "" })
      .then(() => {
        setState("done");
        if (hasSession()) dispatch(fetchUser());
      })
      .catch((err) => {
        setMessage(errorMessage(err, "This link is invalid or has expired."));
        setState("failed");
      });
  }, [params, dispatch]);

  return (
    <AuthShell title={state === "done" ? "Email confirmed" : state === "failed" ? "Couldn't confirm your email" : "Confirming your email…"}>
      <div className="space-y-4 text-center">
        {state === "checking" && <Loader2 className="mx-auto h-8 w-8 animate-spin text-hotel-blue" />}
        {state === "done" && (
          <>
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden />
            <p className="text-gray-600">Thanks! You can now book stays.</p>
            <Button asChild className="w-full bg-hotel-blue hover:bg-hotel-dark-blue">
              <Link to="/hotels">Find a stay</Link>
            </Button>
          </>
        )}
        {state === "failed" && (
          <>
            <XCircle className="mx-auto h-10 w-10 text-red-500" aria-hidden />
            <p className="text-gray-600">{message} Sign in and use “Resend email” on your profile to get a new link.</p>
            <Button asChild variant="outline" className="w-full">
              <Link to="/profile">Go to my profile</Link>
            </Button>
          </>
        )}
      </div>
    </AuthShell>
  );
};

export default VerifyEmail;
