import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CarFront, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';

export const SignupPage: React.FC = () => {
  const { signup, loginWithGoogle, googleLoginEnabled } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Full name is required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await signup(fullName.trim(), email.trim(), password);
      if (res.needsConfirmation) {
        setConfirmationSent(true);
        showToast({
          type: 'success',
          title: 'Account created!',
          description: 'Please check your email inbox to confirm your account.',
        });
      } else {
        showToast({
          type: 'success',
          title: 'Welcome to Where Did I Park?',
          description: 'Your account is ready.',
        });
        navigate('/dashboard');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to create account.';
      setError(msg);
      showToast({ type: 'error', title: 'Sign up failed', description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <PublicNavbar />

      <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-electric-600 text-white shadow-sm">
            <CarFront className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Create your account
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Start saving your parking slots and vehicle locations.
          </p>
        </div>

        <Card>
          <CardContent className="space-y-5">
            {confirmationSent ? (
              <div className="space-y-4 text-center">
                <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                  We sent a confirmation link to <strong>{email}</strong>. Click it to activate
                  your account, then sign in.
                </div>
                <Link to="/login">
                  <Button className="w-full">Go to Login</Button>
                </Link>
              </div>
            ) : (
              <>
                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                  >
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Full name
                    </label>
                    <Input
                      id="signup-name"
                      name="full_name"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="Aarav Sharma"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-email"
                      className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Email address
                    </label>
                    <Input
                      id="signup-email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      spellCheck={false}
                      required
                      placeholder="you@university.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-password"
                      className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Password
                    </label>
                    <span
                      id="signup-pw-hint"
                      className="mb-1.5 block text-xs text-slate-500 dark:text-slate-400"
                    >
                      Minimum 6 characters
                    </span>
                    <div className="relative">
                      <Input
                        id="signup-password"
                        name="new-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        minLength={6}
                        aria-describedby="signup-pw-hint"
                        required
                        placeholder="Create a strong password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pr-11"
                      />
                      <button
                        type="button"
                        aria-pressed={showPassword}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-confirm"
                      className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Confirm password
                    </label>
                    <div className="relative">
                      <Input
                        id="signup-confirm"
                        name="confirm-password"
                        type={showConfirm ? 'text' : 'password'}
                        autoComplete="new-password"
                        minLength={6}
                        required
                        placeholder="Re-enter your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="pr-11"
                      />
                      <button
                        type="button"
                        aria-pressed={showConfirm}
                        aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                        onClick={() => setShowConfirm((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                      >
                        {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                    {submitting ? 'Creating account...' : 'Create Account'}
                  </Button>
                </form>

                {googleLoginEnabled && (
                  <>
                    <div className="relative flex items-center py-1">
                      <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                      <span className="mx-3 shrink text-xs font-semibold uppercase text-slate-400">
                        Or
                      </span>
                      <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                    </div>
                    <Button
                      variant="secondary"
                      className="w-full"
                      onClick={() =>
                        loginWithGoogle().catch((err) =>
                          showToast({
                            type: 'error',
                            title: 'Google Login Error',
                            description: err.message,
                          })
                        )
                      }
                    >
                      Sign up with Google
                    </Button>
                  </>
                )}

                <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                  Already have an account?{' '}
                  <Link to="/login" className="font-semibold text-electric-600 hover:underline">
                    Login
                  </Link>
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
