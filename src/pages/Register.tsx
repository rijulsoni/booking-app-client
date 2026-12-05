import { usePageMeta } from "@/hooks/use-page-meta";
import { useAppDispatch } from "@/redux/hooks";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useSelector } from "react-redux";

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
import { signupUser, resetError } from "@/redux/slices/userSlice";
import { RootState } from "@/redux/store/store";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Password must be at least 6 characters"),
  agreeToTerms: z.boolean().refine((val) => val === true, {
    message: "You must agree to the terms and conditions",
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const Register = () => {
  usePageMeta("Create an account");
  const { status, error } = useSelector((state: RootState) => state.user);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      agreeToTerms: false,
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    dispatch(resetError());
    try {
      const { name, email, password, confirmPassword } = values;
      await dispatch(
        signupUser({ name, email, password, password_confirmation: confirmPassword })
      ).unwrap();
      toast.success("Account created! We sent you an email: confirm your address to start booking. You can sign in now.", { duration: 8000 });
      form.reset();
      navigate("/signin");
    } catch {
      // the error message is shown from the store below
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (error && status === "failed") {
      toast.error(
        error.includes("already exists") || error.includes("Email has already been taken")
          ? "Email already taken. Please try another email address."
          : error || "Registration failed. Please try again."
      );
      dispatch(resetError());
    }
  }, [error, status, dispatch]);

  return (
    <AuthShell
      title="Create your account"
      subtitle="Save your details and keep your upcoming stays together."
      footer={<>Already have an account? <Link to="/signin" className="auth-shell__text-link">Sign in</Link></>}
    >
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="auth-form auth-form--register">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="auth-form__field">
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input autoComplete="name" placeholder="Your full name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="auth-form__field">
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
                    <FormItem className="auth-form__field">
                      <FormLabel>Password</FormLabel>
                      <span className="auth-form__password">
                        <FormControl>
                          <Input type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="At least 6 characters" {...field} />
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
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem className="auth-form__field">
                      <FormLabel>Confirm Password</FormLabel>
                      <span className="auth-form__password">
                        <FormControl>
                          <Input type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" placeholder="Enter password again" {...field} />
                        </FormControl>
                        <button type="button" className="auth-form__password-toggle" onClick={() => setShowConfirmPassword((visible) => !visible)} aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"} aria-pressed={showConfirmPassword}>
                          {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                      </span>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="agreeToTerms"
                  render={({ field }) => (
                  <FormItem className="auth-form__terms flex flex-row items-start space-x-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel className="font-normal">
                          I agree to the{" "}
                          <Link to="/terms" className="text-hotel-blue hover:text-hotel-dark-blue">
                            terms of service
                          </Link>{" "}
                          and{" "}
                          <Link to="/privacy" className="text-hotel-blue hover:text-hotel-dark-blue">
                            privacy policy
                          </Link>
                        </FormLabel>
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="auth-form__submit w-full"
                  disabled={isLoading || status === "loading"}
                >
                  {(isLoading || status === "loading") && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isLoading || status === "loading" ? "Creating account..." : "Register"}
                </Button>
              </form>
            </Form>
    </AuthShell>
  );
};

export default Register;
