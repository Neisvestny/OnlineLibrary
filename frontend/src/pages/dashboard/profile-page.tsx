import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { useProfile, useUpdateUsername, useUpdateAvatar, useUpdatePassword } from '@/hooks/use-user';
import { parseAvatarUrl } from '@/lib/avatar';
import { UserAvatar } from '@/components/shared/user-avatar';
import { formatDate } from '@/lib/utils';
import { ErrorState } from '@/components/shared/error-state';

const updateUsernameSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
});

const updatePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type UpdateUsernameFormData = z.infer<typeof updateUsernameSchema>;
type UpdatePasswordFormData = z.infer<typeof updatePasswordSchema>;

interface FeedbackState {
  type: 'success' | 'error' | null;
  message: string;
}

export function ProfilePage() {
  const { data: profile, isLoading, isError, error, refetch } = useProfile();
  const updateUsernameMutation = useUpdateUsername();
  const updateAvatarMutation = useUpdateAvatar();
  const updatePasswordMutation = useUpdatePassword();

  const [avatarUrlInput, setAvatarUrlInput] = useState('');
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [avatarFeedback, setAvatarFeedback] = useState<FeedbackState>({
    type: null,
    message: '',
  });
  const [usernameFeedback, setUsernameFeedback] = useState<FeedbackState>({
    type: null,
    message: '',
  });
  const [passwordFeedback, setPasswordFeedback] = useState<FeedbackState>({
    type: null,
    message: '',
  });

  const usernameForm = useForm<UpdateUsernameFormData>({
    resolver: zodResolver(updateUsernameSchema),
    defaultValues: { username: '' },
  });

  const passwordForm = useForm<UpdatePasswordFormData>({
    resolver: zodResolver(updatePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (profile?.username) {
      usernameForm.reset({ username: profile.username });
    }
  }, [profile?.username, usernameForm]);

  useEffect(() => {
    if (profile) {
      setAvatarUrlInput(profile.avatarUrl ?? '');
      setAvatarPreviewUrl(profile.avatarUrl);
    }
  }, [profile]);

  const handleAvatarUrlChange = (value: string) => {
    setAvatarUrlInput(value);
    setAvatarFeedback({ type: null, message: '' });

    if (!value.trim()) {
      setAvatarPreviewUrl(null);
      return;
    }

    try {
      setAvatarPreviewUrl(parseAvatarUrl(value));
    } catch {
      setAvatarPreviewUrl(null);
    }
  };

  const onSubmitAvatar = async () => {
    setAvatarFeedback({ type: null, message: '' });
    try {
      const avatarUrl = avatarUrlInput.trim() ? parseAvatarUrl(avatarUrlInput) : null;
      await updateAvatarMutation.mutateAsync({ avatarUrl });
      setAvatarFeedback({ type: 'success', message: 'Avatar updated successfully' });
      setTimeout(() => setAvatarFeedback({ type: null, message: '' }), 3000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update avatar';
      setAvatarFeedback({ type: 'error', message: errorMessage });
    }
  };

  const onRemoveAvatar = async () => {
    setAvatarFeedback({ type: null, message: '' });
    try {
      await updateAvatarMutation.mutateAsync({ avatarUrl: null });
      setAvatarUrlInput('');
      setAvatarPreviewUrl(null);
      setAvatarFeedback({ type: 'success', message: 'Avatar removed' });
      setTimeout(() => setAvatarFeedback({ type: null, message: '' }), 3000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove avatar';
      setAvatarFeedback({ type: 'error', message: errorMessage });
    }
  };

  const onSubmitUsername = async (data: UpdateUsernameFormData) => {
    setUsernameFeedback({ type: null, message: '' });
    try {
      await updateUsernameMutation.mutateAsync(data);
      setUsernameFeedback({ type: 'success', message: 'Username updated successfully' });
      setTimeout(() => setUsernameFeedback({ type: null, message: '' }), 3000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update username';
      setUsernameFeedback({ type: 'error', message: errorMessage });
    }
  };

  const onSubmitPassword = async (data: UpdatePasswordFormData) => {
    setPasswordFeedback({ type: null, message: '' });
    try {
      await updatePasswordMutation.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      setPasswordFeedback({ type: 'success', message: 'Password updated successfully' });
      passwordForm.reset();
      setTimeout(() => setPasswordFeedback({ type: null, message: '' }), 3000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update password';
      setPasswordFeedback({ type: 'error', message: errorMessage });
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="mx-auto max-w-2xl">
        <ErrorState
          error={error instanceof Error ? error.message : 'Failed to load profile'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Manage your account and security settings</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="account" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="account">Account</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
            </TabsList>

            <TabsContent value="account" className="mt-6 space-y-6">
              <div className="rounded-lg border border-border p-4">
                <h3 className="text-sm font-semibold text-foreground mb-1">Profile picture</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Paste a link to an image (http or https). File upload is not used.
                </p>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <UserAvatar
                    username={profile?.username ?? ''}
                    avatarUrl={avatarPreviewUrl}
                    className="h-20 w-20"
                    fallbackClassName="text-lg"
                  />
                  <div className="flex-1 space-y-3">
                    <div>
                      <Label htmlFor="avatarUrl">Image URL</Label>
                      <Input
                        id="avatarUrl"
                        type="url"
                        className="mt-2"
                        placeholder="https://your-image-host.com/avatar.jpg"
                        value={avatarUrlInput}
                        onChange={(e) => handleAvatarUrlChange(e.target.value)}
                        disabled={updateAvatarMutation.isPending}
                      />
                    </div>
                    {avatarFeedback.type && <FeedbackMessage feedback={avatarFeedback} />}
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        onClick={onSubmitAvatar}
                        disabled={updateAvatarMutation.isPending}
                      >
                        {updateAvatarMutation.isPending ? 'Saving...' : 'Save avatar'}
                      </Button>
                      {(profile?.avatarUrl || avatarUrlInput.trim()) && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={onRemoveAvatar}
                          disabled={updateAvatarMutation.isPending}
                        >
                          Remove avatar
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-4">
                <div>
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">
                    Username
                  </Label>
                  <p className="mt-1 text-base font-medium text-foreground">
                    {profile?.username}
                  </p>
                </div>
                <Separator />
                <div>
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">
                    Email
                  </Label>
                  <p className="mt-1 text-base font-medium text-foreground">
                    {profile?.email}
                  </p>
                </div>
                <Separator />
                <div>
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">
                    Member since
                  </Label>
                  <p className="mt-1 text-base font-medium text-foreground">
                    {profile?.createdAt ? formatDate(profile.createdAt) : 'Unknown'}
                  </p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="security" className="mt-6 space-y-8">
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-1">Change username</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Minimum 3 characters. Must be unique.
                </p>
                <form
                  onSubmit={usernameForm.handleSubmit(onSubmitUsername)}
                  className="space-y-4"
                >
                  <div>
                    <Label htmlFor="username">New username</Label>
                    <Input
                      id="username"
                      className="mt-2"
                      placeholder="Enter new username"
                      disabled={updateUsernameMutation.isPending}
                      {...usernameForm.register('username')}
                    />
                    {usernameForm.formState.errors.username && (
                      <p className="mt-2 text-sm text-destructive">
                        {usernameForm.formState.errors.username.message}
                      </p>
                    )}
                  </div>

                  {usernameFeedback.type && (
                    <FeedbackMessage feedback={usernameFeedback} />
                  )}

                  <Button type="submit" disabled={updateUsernameMutation.isPending}>
                    {updateUsernameMutation.isPending ? 'Saving...' : 'Save username'}
                  </Button>
                </form>
              </div>

              <Separator />

              <div>
                <h3 className="text-sm font-semibold text-foreground mb-1">Change password</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Enter your current password, then choose a new one (min. 6 characters).
                </p>
                <form
                  onSubmit={passwordForm.handleSubmit(onSubmitPassword)}
                  className="space-y-4"
                >
                  <div>
                    <Label htmlFor="currentPassword">Current password</Label>
                    <Input
                      id="currentPassword"
                      type="password"
                      className="mt-2"
                      autoComplete="current-password"
                      disabled={updatePasswordMutation.isPending}
                      {...passwordForm.register('currentPassword')}
                    />
                    {passwordForm.formState.errors.currentPassword && (
                      <p className="mt-2 text-sm text-destructive">
                        {passwordForm.formState.errors.currentPassword.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="newPassword">New password</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      className="mt-2"
                      autoComplete="new-password"
                      disabled={updatePasswordMutation.isPending}
                      {...passwordForm.register('newPassword')}
                    />
                    {passwordForm.formState.errors.newPassword && (
                      <p className="mt-2 text-sm text-destructive">
                        {passwordForm.formState.errors.newPassword.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="confirmPassword">Confirm new password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      className="mt-2"
                      autoComplete="new-password"
                      disabled={updatePasswordMutation.isPending}
                      {...passwordForm.register('confirmPassword')}
                    />
                    {passwordForm.formState.errors.confirmPassword && (
                      <p className="mt-2 text-sm text-destructive">
                        {passwordForm.formState.errors.confirmPassword.message}
                      </p>
                    )}
                  </div>

                  {passwordFeedback.type && (
                    <FeedbackMessage feedback={passwordFeedback} />
                  )}

                  <Button type="submit" disabled={updatePasswordMutation.isPending}>
                    {updatePasswordMutation.isPending ? 'Saving...' : 'Save password'}
                  </Button>
                </form>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

function FeedbackMessage({ feedback }: { feedback: FeedbackState }) {
  if (!feedback.type) return null;

  return (
    <div
      className={`flex items-center gap-2 rounded-lg p-3 ${
        feedback.type === 'success'
          ? 'bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300'
          : 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300'
      }`}
    >
      {feedback.type === 'success' ? (
        <CheckCircle2 className="h-5 w-5 shrink-0" />
      ) : (
        <AlertCircle className="h-5 w-5 shrink-0" />
      )}
      <span className="text-sm font-medium">{feedback.message}</span>
    </div>
  );
}
