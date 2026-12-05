import { usePageMeta } from "@/hooks/use-page-meta";
import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthShell from "@/components/AuthShell";
import api from "@/lib/api";
import { errorMessage } from "@/lib/auth";

const ResetPassword = () => {
  usePageMeta("Choose a new password");
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return setError("Use at least 6 characters.");
    if (password !== confirm) return setError("The two passwords don't match.");
    setError(null);
    setSaving(true);
    try {
      await api.post("/password/reset", { token, password, password_confirmation: confirm });
      toast.success("Password changed. Sign in with your new password.");
      navigate("/signin", { replace: true });
    } catch (err) {
      setError(errorMessage(err, "Could not change the password."));
    } finally {
      setSaving(false);
    }
  };

  if (!token) {
    return (
      <AuthShell title="Link not valid">
        <p className="mb-4 text-center text-gray-600">This reset link is incomplete. Ask for a new one.</p>
        <Button asChild className="w-full bg-hotel-blue hover:bg-hotel-dark-blue">
          <Link to="/forgot-password">Send a new link</Link>
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Choose a new password" subtitle="You'll be signed out on every device.">
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="password">New password</Label>
          <Input id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">Repeat new password</Label>
          <Input id="confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error} {error.includes("expired") && <Link to="/forgot-password" className="underline">Send a new link</Link>}
          </p>
        )}
        <Button type="submit" className="w-full bg-hotel-blue hover:bg-hotel-dark-blue" disabled={saving}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Change password
        </Button>
      </form>
    </AuthShell>
  );
};

export default ResetPassword;
