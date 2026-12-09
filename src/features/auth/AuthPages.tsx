import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2, MailCheck, Shield } from 'lucide-react';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { Button, Input } from '../../components/ui/Primitives';
import { useAppStore } from '../../stores/useAppStore';

/* ---------------- Shared Split-Screen Layout ---------------- */
function AuthSplitLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white dark:bg-[#0B131B]">
      {/* Left Form Panel */}
      <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-10 lg:p-16">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Back to VIRELEO Assist">
            <BrandLogo showProduct />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] dark:text-[#94A3B8] hover:text-[#123047] dark:hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </Link>
        </div>

        <div className="w-full max-w-md mx-auto my-12">
          <p className="text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9] mb-2">
            Frontend Demo · Simulated Authentication
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] dark:text-[#94A3B8]">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </div>

        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
          No real credentials are transmitted. Prepared for Supabase Auth integration in Phase 2.
        </p>
      </div>

      {/* Right Product Preview Panel */}
      <div className="hidden lg:flex lg:col-span-6 bg-[#123047] dark:bg-[#111C27] border-l border-[#1E2F40] text-white p-14 flex-col justify-between">
        <div>
          <p className="text-xs font-medium text-[#0D9AA9]">VIRELEO Assist Workspace</p>
          <h2 className="mt-3 font-display text-2xl font-bold leading-snug max-w-md">
            Resolve support requests accurately and turn buyer questions into pipeline.
          </h2>
        </div>

        <div className="space-y-4">
          <div className="p-5 rounded-lg bg-white/6 border border-white/12">
            <p className="text-xs text-[#0D9AA9] font-medium">Unified Conversation Inbox</p>
            <p className="mt-1.5 text-sm text-white/90">
              AI-drafted responses cite exact knowledge sources, while uncertain questions hand off cleanly to assigned agents with full internal notes.
            </p>
          </div>
          <div className="p-5 rounded-lg bg-white/6 border border-white/12">
            <p className="text-xs text-[#0D9AA9] font-medium">Role-Aware Governance</p>
            <p className="mt-1.5 text-sm text-white/90">
              Structured workspace permissions for Workspace Owners, Support Agents, and Platform Administrators, paired with workspace audit logs.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-white/65">
          <Shield className="w-4 h-4 text-[#0D9AA9]" />
          <span>Demo environment · Synthetic data isolated in browser state</span>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Sign In ---------------- */
const signInSchema = z.object({
  email: z.string().email('Enter a valid work email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export function SignInPage() {
  const navigate = useNavigate();
  const signInDemo = useAppStore((s) => s.signInDemo);
  const pushToast = useAppStore((s) => s.pushToast);

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: 'elena.rostova@kestrelapparel.example',
      password: 'demo-password-2026',
    },
  });

  const onSubmit = (values: z.infer<typeof signInSchema>) => {
    setAuthError(null);
    setLoading(true);
    setTimeout(() => {
      if (values.password === 'error123') {
        setAuthError('Simulated invalid credentials error. Try any other password of 6+ characters.');
        setLoading(false);
        return;
      }
      signInDemo(values.email);
      pushToast({
        type: 'success',
        title: 'Signed in to demo workspace',
        description: `Session started for ${values.email}`,
      });
      setLoading(false);
      navigate('/dashboard');
    }, 600);
  };

  return (
    <AuthSplitLayout
      title="Sign in to VIRELEO Assist"
      subtitle="Access your support inbox, chatbot studio, and CRM pipeline."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {authError && (
          <div className="p-3 rounded-md bg-[#DC2626]/8 border border-[#DC2626]/25 text-xs text-[#DC2626] dark:text-[#EF4444] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        <div>
          <label htmlFor="signin-email" className="block text-xs font-medium text-[#2D3741] dark:text-[#CBD5E1] mb-1.5">
            Work email
          </label>
          <Input id="signin-email" type="email" autoComplete="email" {...register('email')} />
          {errors.email && <p className="mt-1 text-xs text-[#DC2626]">{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="signin-password" className="block text-xs font-medium text-[#2D3741] dark:text-[#CBD5E1]">
              Password
            </label>
            <Link to="/auth/forgot-password" className="text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9] hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="signin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              className="pr-10"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#123047] dark:hover:text-white cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-[#DC2626]">{errors.password.message}</p>}
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {loading ? 'Signing in...' : 'Sign In (Simulated)'}
        </Button>

        <p className="text-center text-xs text-[#64748B] dark:text-[#94A3B8] pt-2">
          New to VIRELEO Assist?{' '}
          <Link to="/auth/sign-up" className="font-medium text-[#087E8B] dark:text-[#0D9AA9] hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthSplitLayout>
  );
}

/* ---------------- Create Account ---------------- */
const signUpSchema = z
  .object({
    fullName: z.string().min(2, 'Enter your full name.'),
    email: z.string().email('Enter a valid work email address.'),
    password: z.string().min(8, 'Use at least 8 characters.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export function SignUpPage() {
  const navigate = useNavigate();
  const signInDemo = useAppStore((s) => s.signInDemo);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
  });

  const onSubmit = (values: z.infer<typeof signUpSchema>) => {
    setLoading(true);
    setTimeout(() => {
      signInDemo(values.email, values.fullName);
      setLoading(false);
      navigate('/auth/verify-email', { state: { email: values.email } });
    }, 650);
  };

  return (
    <AuthSplitLayout
      title="Create your workspace account"
      subtitle="Set up your simulated VIRELEO Assist workspace in under two minutes."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="signup-name" className="block text-xs font-medium text-[#2D3741] dark:text-[#CBD5E1] mb-1.5">
            Full name
          </label>
          <Input id="signup-name" placeholder="Jordan Patel" {...register('fullName')} />
          {errors.fullName && <p className="mt-1 text-xs text-[#DC2626]">{errors.fullName.message}</p>}
        </div>

        <div>
          <label htmlFor="signup-email" className="block text-xs font-medium text-[#2D3741] dark:text-[#CBD5E1] mb-1.5">
            Work email
          </label>
          <Input id="signup-email" type="email" placeholder="jordan@company.example" {...register('email')} />
          {errors.email && <p className="mt-1 text-xs text-[#DC2626]">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="signup-pass" className="block text-xs font-medium text-[#2D3741] dark:text-[#CBD5E1] mb-1.5">
            Password
          </label>
          <div className="relative">
            <Input
              id="signup-pass"
              type={showPassword ? 'text' : 'password'}
              placeholder="Minimum 8 characters"
              className="pr-10"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-[#DC2626]">{errors.password.message}</p>}
        </div>

        <div>
          <label htmlFor="signup-confirm" className="block text-xs font-medium text-[#2D3741] dark:text-[#CBD5E1] mb-1.5">
            Confirm password
          </label>
          <Input id="signup-confirm" type={showPassword ? 'text' : 'password'} {...register('confirmPassword')} />
          {errors.confirmPassword && <p className="mt-1 text-xs text-[#DC2626]">{errors.confirmPassword.message}</p>}
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {loading ? 'Creating account...' : 'Create Account'}
        </Button>

        <p className="text-center text-xs text-[#64748B] dark:text-[#94A3B8] pt-2">
          Already have an account?{' '}
          <Link to="/auth/sign-in" className="font-medium text-[#087E8B] dark:text-[#0D9AA9] hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthSplitLayout>
  );
}

/* ---------------- Forgot Password ---------------- */
const forgotSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
});

export function ForgotPasswordPage() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = (values: z.infer<typeof forgotSchema>) => {
    setLoading(true);
    setTimeout(() => {
      setSubmittedEmail(values.email);
      setLoading(false);
    }, 550);
  };

  return (
    <AuthSplitLayout
      title="Reset your password"
      subtitle="Enter your work email to receive a simulated recovery link."
    >
      {submittedEmail ? (
        <div className="p-5 rounded-lg bg-[#F8FAFC] dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] space-y-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
                Recovery instructions queued (Simulated)
              </p>
              <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                In production, a single-use reset link would be delivered to <span className="font-medium text-[#2D3741] dark:text-white">{submittedEmail}</span>.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/auth/reset-password" className="flex-1">
              <Button className="w-full" size="sm">
                Continue to Reset Form
              </Button>
            </Link>
            <Button variant="secondary" size="sm" onClick={() => setSubmittedEmail(null)}>
              Try another email
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="forgot-email" className="block text-xs font-medium text-[#2D3741] dark:text-[#CBD5E1] mb-1.5">
              Work email
            </label>
            <Input id="forgot-email" type="email" placeholder="elena@company.example" {...register('email')} />
            {errors.email && <p className="mt-1 text-xs text-[#DC2626]">{errors.email.message}</p>}
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Send Reset Link
          </Button>
          <p className="text-center text-xs text-[#64748B] dark:text-[#94A3B8]">
            <Link to="/auth/sign-in" className="font-medium text-[#087E8B] dark:text-[#0D9AA9] hover:underline">
              Return to Sign In
            </Link>
          </p>
        </form>
      )}
    </AuthSplitLayout>
  );
}

/* ---------------- Reset Password ---------------- */
const resetSchema = z
  .object({
    password: z.string().min(8, 'New password must be at least 8 characters.'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [done, setDone] = useState(false);
  const [show, setShow] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = () => {
    setDone(true);
  };

  return (
    <AuthSplitLayout
      title="Choose a new password"
      subtitle="Update your simulated demo account password."
    >
      {done ? (
        <div className="p-5 rounded-lg bg-[#F8FAFC] dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] space-y-4">
          <div className="flex items-center gap-2.5 text-[#16A34A]">
            <CheckCircle2 className="w-5 h-5" />
            <span className="text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">Password updated</span>
          </div>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Your simulated password reset completed cleanly. You can now sign in.
          </p>
          <Button size="sm" onClick={() => navigate('/auth/sign-in')}>
            Proceed to Sign In
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="reset-pass" className="block text-xs font-medium text-[#2D3741] dark:text-[#CBD5E1] mb-1.5">
              New password
            </label>
            <div className="relative">
              <Input id="reset-pass" type={show ? 'text' : 'password'} className="pr-10" {...register('password')} />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] cursor-pointer"
              >
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-[#DC2626]">{errors.password.message}</p>}
          </div>

          <div>
            <label htmlFor="reset-confirm" className="block text-xs font-medium text-[#2D3741] dark:text-[#CBD5E1] mb-1.5">
              Confirm new password
            </label>
            <Input id="reset-confirm" type={show ? 'text' : 'password'} {...register('confirmPassword')} />
            {errors.confirmPassword && <p className="mt-1 text-xs text-[#DC2626]">{errors.confirmPassword.message}</p>}
          </div>

          <Button type="submit" className="w-full">
            Update Password
          </Button>
        </form>
      )}
    </AuthSplitLayout>
  );
}

/* ---------------- Email Verification ---------------- */
export function VerifyEmailPage() {
  const navigate = useNavigate();
  const pushToast = useAppStore((s) => s.pushToast);
  const [code, setCode] = useState('482910');
  const [verified, setVerified] = useState(false);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().length < 6) {
      pushToast({ type: 'error', title: 'Enter the 6-digit demo verification code' });
      return;
    }
    setVerified(true);
    pushToast({ type: 'success', title: 'Email verified (Simulated)' });
  };

  return (
    <AuthSplitLayout
      title="Verify your email address"
      subtitle="Enter the 6-digit demo code pre-filled below to continue to workspace onboarding."
    >
      {verified ? (
        <div className="p-5 rounded-lg bg-[#F8FAFC] dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] space-y-4">
          <div className="flex items-center gap-2.5">
            <MailCheck className="w-5 h-5 text-[#16A34A]" />
            <span className="text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">Email verified</span>
          </div>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Your account is ready. Proceed to configure your business profile, knowledge base, and assistant branding.
          </p>
          <Button onClick={() => navigate('/onboarding')}>
            Start Workspace Onboarding
          </Button>
        </div>
      ) : (
        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label htmlFor="verify-code" className="block text-xs font-medium text-[#2D3741] dark:text-[#CBD5E1] mb-1.5">
              Verification code (simulated)
            </label>
            <Input
              id="verify-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={6}
              className="font-mono tracking-[0.25em] text-center text-base"
            />
          </div>
          <Button type="submit" className="w-full">
            Verify & Continue
          </Button>
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
            <button
              type="button"
              onClick={() => pushToast({ type: 'info', title: 'Simulated verification code resent (482910)' })}
              className="hover:text-[#087E8B] cursor-pointer"
            >
              Resend demo code
            </button>
            <Link to="/auth/sign-in" className="hover:text-[#087E8B]">
              Back to Sign In
            </Link>
          </div>
        </form>
      )}
    </AuthSplitLayout>
  );
}
