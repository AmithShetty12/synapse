import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useLogin } from '../hooks/useAuth';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/Button';
import { FieldError, Input, Label } from '../components/ui/Input';
import { InlineError } from '../components/ui/ErrorState';
import { SynapseMark } from '../components/ui/SynapseMark';
import { getErrorMessage } from '../lib/axios';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

export default function LoginPage() {
  const status = useAuthStore((s) => s.status);
  const navigate = useNavigate();
  const location = useLocation();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  if (status === 'authenticated') {
    return <Navigate to={location.state?.from?.pathname || '/dashboard'} replace />;
  }

  const onSubmit = (data) => {
    login.mutate(data, {
      onSuccess: () => navigate(location.state?.from?.pathname || '/dashboard', { replace: true }),
    });
  };

  return (
    <AuthShell>
      <h1 className="mb-1 font-display text-2xl font-semibold text-text">Welcome back</h1>
      <p className="mb-6 text-sm text-text-muted">Log in to pick up where your reading left off.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {login.isError && <InlineError message={getErrorMessage(login.error)} />}

        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" error={errors.email} {...register('email')} />
          <FieldError>{errors.email?.message}</FieldError>
        </div>

        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            error={errors.password}
            {...register('password')}
          />
          <FieldError>{errors.password?.message}</FieldError>
        </div>

        <Button type="submit" className="w-full" loading={login.isPending}>
          Log in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-muted">
        New to Synapse?{' '}
        <Link to="/register" className="font-medium text-violet hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export function AuthShell({ children }) {
  return (
    <div className="surface-grid flex min-h-[100dvh] items-center justify-center bg-ink px-4 py-10 lg:px-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[1.25rem] border border-border bg-ink-raised shadow-[0_30px_80px_-55px_var(--text)] lg:grid-cols-[.9fr_1.1fr]">
        <div className="surface-grid relative hidden min-h-[620px] overflow-hidden bg-text p-10 lg:block">
          <div className="relative z-10 flex items-center gap-2">
            <SynapseMark size={30} />
            <span className="font-display text-xl font-semibold text-ink">Synapse</span>
          </div>
          <div className="relative z-10 mt-28 max-w-xs">
            <p className="font-mono-tight text-[10px] uppercase tracking-[0.18em] text-coral">A note to your future self</p>
            <p className="mt-4 font-display text-4xl font-semibold leading-tight tracking-[-0.03em] text-ink">
              Keep the question.
              <br />
              <span className="text-coral">Lose the noise.</span>
            </p>
            <p className="mt-5 text-sm leading-relaxed text-ink/65">A quiet place to follow the evidence, one connected idea at a time.</p>
          </div>
          <div className="absolute bottom-12 right-10 h-56 w-56 rounded-full border border-coral/30">
            <div className="absolute left-8 top-10 h-4 w-4 rounded-full bg-coral" />
            <div className="absolute bottom-12 right-7 h-3 w-3 rounded-full bg-teal" />
            <div className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet" />
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 220 220" fill="none" aria-hidden="true">
              <path d="M42 53L110 110L184 170M110 110L184 50" stroke="var(--coral)" strokeOpacity=".6" />
            </svg>
          </div>
        </div>
        <div className="w-full p-7 sm:p-10 lg:flex lg:flex-col lg:justify-center">
        <div className="mb-8 flex items-center justify-center gap-2 lg:hidden">
          <SynapseMark size={30} />
          <span className="font-display text-xl font-semibold text-text">Synapse</span>
        </div>
        {children}
        </div>
      </div>
    </div>
  );
}
