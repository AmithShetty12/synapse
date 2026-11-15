import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useRegister } from '../hooks/useAuth';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/Button';
import { FieldError, Input, Label } from '../components/ui/Input';
import { InlineError } from '../components/ui/ErrorState';
import { getErrorMessage } from '../lib/axios';
import { AuthShell } from './LoginPage';

const schema = z.object({
  name: z.string().trim().min(1, 'Enter your name.'),
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Use at least 8 characters.'),
});

export default function RegisterPage() {
  const status = useAuthStore((s) => s.status);
  const navigate = useNavigate();
  const registerUser = useRegister();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  if (status === 'authenticated') {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = (data) => {
    registerUser.mutate(data, {
      onSuccess: () => navigate('/dashboard', { replace: true }),
    });
  };

  return (
    <AuthShell>
      <h1 className="mb-1 font-display text-2xl font-semibold text-text">Create your library</h1>
      <p className="mb-6 text-sm text-text-muted">Free, and it takes about a minute.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {registerUser.isError && <InlineError message={getErrorMessage(registerUser.error)} />}

        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" autoComplete="name" error={errors.name} {...register('name')} />
          <FieldError>{errors.name?.message}</FieldError>
        </div>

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
            autoComplete="new-password"
            error={errors.password}
            {...register('password')}
          />
          <FieldError>{errors.password?.message}</FieldError>
        </div>

        <Button type="submit" className="w-full" loading={registerUser.isPending}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-violet hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
