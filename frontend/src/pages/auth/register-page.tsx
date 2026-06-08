import { useEffect, useState, useCallback, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Eye, EyeOff, Check, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { paths } from '@/routes/paths';
import { checkUsernameAvailable } from '@/api/auth';
import { useAuth } from '@/hooks/use-auth';
import { useAuthStore } from '@/store/auth-store';

const registerSchema = z
  .object({
    username: z
      .string()
      .min(1, 'Username is required')
      .min(3, 'Username must be at least 3 characters')
      .max(20, 'Username must be at most 20 characters')
      .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and dashes'),
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Enter a valid email address'),
    password: z
      .string()
      .min(1, 'Password is required')
      .min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

interface PasswordRequirement {
  label: string;
  met: boolean;
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { register: registerUser, isLoading: authLoading } = useAuth();
  const { isAuthenticated } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const checkUsernameTimeout = useRef<NodeJS.Timeout>();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const isLoading = authLoading || isSubmitting;
  const watchUsername = watch('username') ?? '';
  const watchPassword = watch('password') ?? '';
  const watchConfirmPassword = watch('confirmPassword') ?? '';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(paths.dashboard, { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const checkUsernameAvailability = useCallback(async (username: string | undefined) => {
    if (!username || username.length < 3) {
      setUsernameAvailable(null);
      return;
    }

    setUsernameChecking(true);
    if (checkUsernameTimeout.current) {
      clearTimeout(checkUsernameTimeout.current);
    }

    checkUsernameTimeout.current = setTimeout(async () => {
      try {
        const available = await checkUsernameAvailable(username);
        setUsernameAvailable(available);
      } catch {
        setUsernameAvailable(null);
      } finally {
        setUsernameChecking(false);
      }
    }, 400);
  }, []);

  useEffect(() => {
    checkUsernameAvailability(watchUsername);
  }, [watchUsername, checkUsernameAvailability]);

  useEffect(() => {
    return () => {
      if (checkUsernameTimeout.current) {
        clearTimeout(checkUsernameTimeout.current);
      }
    };
  }, []);

  const passwordRequirements: PasswordRequirement[] = [
    {
      label: 'At least 6 characters',
      met: watchPassword?.length >= 6,
    },
  ];

  const onSubmit = async (data: RegisterFormData) => {
    setApiError(null);
    try {
      await registerUser(data.username, data.email, data.password, data.confirmPassword);
      navigate(paths.dashboard, { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Registration failed. Please try again.';
      setApiError(message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background">

      {/* Decorative Left Panel - Hidden on Mobile */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-slate-800 via-blue-700 to-blue-900 dark:from-slate-900 dark:via-blue-900 dark:to-slate-800 text-white flex-col justify-between p-12 relative overflow-hidden">
        {/* Decorative Pattern */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <pattern id="books-pattern-register" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
              <rect x="2" y="4" width="3" height="12" fill="currentColor" />
              <rect x="6" y="3" width="3" height="14" fill="currentColor" />
              <rect x="10" y="5" width="3" height="10" fill="currentColor" />
              <rect x="14" y="2" width="3" height="16" fill="currentColor" />
            </pattern>
            <rect width="100" height="100" fill="url(#books-pattern-register)" />
          </svg>
        </div>

        {/* Content */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-white/20 backdrop-blur-sm p-3 rounded-lg">
              <BookOpen className="w-8 h-8" />
            </div>
            <h1 className="text-4xl font-bold">Library</h1>
          </div>
          <p className="text-xl text-white/90 leading-relaxed">
            Join thousands of book lovers. Build your personal library, track your reading progress, and connect with other readers.
          </p>
        </div>

        {/* Bottom Decoration */}
        <div className="relative z-10">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-3xl font-bold mb-2">10K+</div>
              <div className="text-sm text-white/80">Books</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">50K+</div>
              <div className="text-sm text-white/80">Readers</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">100K+</div>
              <div className="text-sm text-white/80">Reviews</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Registration Form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md max-h-[90vh] overflow-y-auto">
          {/* Mobile Header */}
          <div className="mb-8 md:hidden">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              <h1 className="text-3xl font-bold">Library</h1>
            </div>
          </div>

          {/* Title */}
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">Create your account</h2>
            <p className="text-muted-foreground">Join our community and start building your library</p>
          </div>

          {/* Error Alert */}
          {apiError && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
              <p className="text-sm font-medium text-red-800 dark:text-red-300">{apiError}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Username Field */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="username" className="text-sm font-medium">
                  Username
                </Label>
                {usernameChecking && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Checking...
                  </div>
                )}
                {!usernameChecking && usernameAvailable !== null && watchUsername.length >= 3 && (
                  <div className="flex items-center gap-1 text-xs">
                    {usernameAvailable ? (
                      <span className="text-green-600 dark:text-green-400 flex items-center gap-0.5">
                        <Check className="w-3 h-3" /> Available
                      </span>
                    ) : (
                      <span className="text-red-600 dark:text-red-400 flex items-center gap-0.5">
                        <X className="w-3 h-3" /> Taken
                      </span>
                    )}
                  </div>
                )}
              </div>
              <Input
                id="username"
                placeholder="Choose a username"
                {...register('username')}
                disabled={isLoading}
                className="h-11"
                autoComplete="username"
              />
              {errors.username && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400 mt-1">
                  {errors.username.message}
                </p>
              )}
              {!errors.username && watchUsername.length > 0 && watchUsername.length < 3 && (
                <p className="text-xs text-muted-foreground mt-1">
                  {3 - watchUsername.length} more character{3 - watchUsername.length !== 1 ? 's' : ''} needed
                </p>
              )}
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                {...register('email')}
                disabled={isLoading}
                className="h-11"
                autoComplete="email"
              />
              {errors.email && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400 mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
                  {...register('password')}
                  disabled={isLoading}
                  className="h-11 pr-10"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400 mt-1">
                  {errors.password.message}
                </p>
              )}

              {/* Password Requirements */}
              {watchPassword && watchPassword.length > 0 && (
                <div className="mt-3 space-y-1.5 bg-secondary/50 dark:bg-secondary/20 p-3 rounded-md">
                  {passwordRequirements.map((req, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs">
                      {req.met ? (
                        <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                      ) : (
                        <X className="w-4 h-4 text-muted-foreground" />
                      )}
                      <span className={req.met ? 'text-green-700 dark:text-green-300' : 'text-muted-foreground'}>
                        {req.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-sm font-medium">
                Confirm Password
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  {...register('confirmPassword')}
                  disabled={isLoading}
                  className="h-11 pr-10"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={isLoading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400 mt-1">
                  {errors.confirmPassword.message}
                </p>
              )}
              {watchPassword &&
                watchConfirmPassword &&
                watchPassword === watchConfirmPassword &&
                !errors.confirmPassword && (
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Passwords match
                  </p>
                )}
            </div>

            {/* Create Account Button */}
            <Button
              type="submit"
              disabled={isLoading || (usernameAvailable === false && watchUsername.length >= 3)}
              className="w-full h-11 text-base font-semibold mt-6"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Creating account...
                </div>
              ) : (
                'Create Account'
              )}
            </Button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => navigate(paths.login)}
                className="font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
              >
                Sign in
              </button>
            </p>
          </div>

          {/* Info */}
          <div className="mt-8 pt-6 border-t border-border">
            <p className="text-xs text-center text-muted-foreground leading-relaxed">
              By creating an account, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
