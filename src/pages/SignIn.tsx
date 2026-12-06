import { usePageMeta } from "@/hooks/use-page-meta";
import { useAppDispatch } from "@/redux/hooks";
import { useEffect, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import AuthShell from "@/components/AuthShell";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store/store";
import { fetchUser, loginUser } from "@/redux/slices/userSlice";
import QuickSignIn from "@/components/auth/QuickSignIn";

const formSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().default(false),
});

const SignIn = () => {
  usePageMeta("Sign in");
  const { userInfo, error } = useSelector((state: RootState) => state.user);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from ?? "/";
  const dispatch = useAppDispatch();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    const { email, password, rememberMe } = values;
    dispatch(loginUser({ email, password, remember_me: rememberMe }));
  };

  useEffect(() => {
    if (isLoading) {
      if (userInfo) {
        toast.success("Sign in successful!");
        setIsLoading(false);
        navigate(redirectTo, { replace: true });
      } else if (error) {
        toast.error(error);
        setIsLoading(false);
      }
    }
  }, [userInfo, error, isLoading, navigate, redirectTo]);

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your trips and pick up where you left off."
      footer={<>New to StayAweigh? <Link to="/register" className="auth-shell__text-link">Create an account</Link></>}
    >
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="auth-form">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" autoComplete="email" placeholder="you@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <span className="auth-form__password">
                        <FormControl>
                          <Input type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" {...field} />
                        </FormControl>
                        <button type="button" className="auth-form__password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>
                          {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                      </span>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="rememberMe"
                  render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                          <FormLabel className="cursor-pointer font-normal">Remember me</FormLabel>
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="auth-form__submit w-full"
                  disabled={isLoading}
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isLoading ? "Signing in..." : "Sign In"}
                </Button>
              </form>
            </Form>
            <p className="auth-form__forgot"><Link to="/forgot-password">Forgot password?</Link></p>
            <QuickSignIn
              onSignedIn={async () => {
                await dispatch(fetchUser());
                toast.success("Sign in successful!");
                navigate(redirectTo, { replace: true });
              }}
            />
    </AuthShell>
  );
};

export default SignIn;
