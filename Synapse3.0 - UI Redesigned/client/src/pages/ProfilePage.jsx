import { Camera, LogOut, User } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { InlineError } from '../components/ui/ErrorState';
import { FieldError, Input, Label } from '../components/ui/Input';
import { useLogout } from '../hooks/useAuth';
import { useAuthStore } from '../store/authStore';
import { usersApi } from '../api/users';
import { getErrorMessage } from '../lib/axios';

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useLogout();
  const queryClient = useQueryClient();

  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState({});

  const updateProfile = useMutation({
    mutationFn: usersApi.updateProfile,
    onSuccess: (data) => {
      setUser(data.user);
      queryClient.setQueryData(['auth', 'me'], { user: data.user });
      toast.success('Profile updated.');
    },
  });

  const changePassword = useMutation({
    mutationFn: usersApi.changePassword,
    onSuccess: () => {
      toast.success('Password updated.');
      setCurrentPassword('');
      setNewPassword('');
    },
  });

  const uploadAvatar = useMutation({
    mutationFn: usersApi.uploadAvatar,
    onSuccess: (data) => {
      setUser({ ...user, avatarUrl: data.avatarUrl });
      queryClient.setQueryData(['auth', 'me'], { user: { ...user, avatarUrl: data.avatarUrl } });
      toast.success('Avatar updated.');
    },
  });

  function handleNameSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile.mutate({ name: name.trim() });
  }

  function handlePasswordSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (!currentPassword) errs.currentPassword = 'Enter your current password.';
    if (newPassword.length < 8) errs.newPassword = 'Use at least 8 characters.';
    setPasswordErrors(errs);
    if (Object.keys(errs).length) return;
    changePassword.mutate({ currentPassword, newPassword });
  }

  function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    if (file) uploadAvatar.mutate(file);
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="mb-8">
        <p className="mb-2 font-mono-tight text-[10px] uppercase tracking-[0.18em] text-coral">Workspace identity</p>
        <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-text">Profile & settings</h2>
        <p className="mt-2 text-sm text-text-muted">Keep your account details current. Your library stays yours.</p>
      </div>
      <Card className="p-5">
        <h2 className="mb-4 flex items-center gap-2 font-display text-base font-semibold text-text"><Camera size={16} className="text-teal" /> Avatar</h2>
        <div className="flex items-center gap-4">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="h-16 w-16 rounded-full object-cover" />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-soft text-violet-strong">
              <User size={26} />
            </span>
          )}
            <label className="cursor-pointer rounded-lg border border-border-strong px-3 py-2 text-sm font-medium text-text transition-colors hover:border-violet hover:text-violet">
            {uploadAvatar.isPending ? 'Uploading…' : 'Change avatar'}
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} disabled={uploadAvatar.isPending} />
          </label>
        </div>
        {uploadAvatar.isError && <div className="mt-3"><InlineError message={getErrorMessage(uploadAvatar.error)} /></div>}
      </Card>

      <Card className="p-5">
        <h2 className="mb-4 font-display text-base font-semibold text-text">Name</h2>
        <form onSubmit={handleNameSubmit} className="flex gap-2">
          <Input value={name} onChange={(e) => setName(e.target.value)} />
          <Button type="submit" loading={updateProfile.isPending}>
            Save
          </Button>
        </form>
        {updateProfile.isError && <div className="mt-3"><InlineError message={getErrorMessage(updateProfile.error)} /></div>}
      </Card>

      <Card className="p-5">
        <h2 className="mb-4 font-display text-base font-semibold text-text">Email</h2>
        <p className="text-sm text-text-muted">{user?.email}</p>
      </Card>

      <Card className="p-5">
        <h2 className="mb-4 font-display text-base font-semibold text-text">Change password</h2>
        <form onSubmit={handlePasswordSubmit} className="space-y-3">
          {changePassword.isError && <InlineError message={getErrorMessage(changePassword.error)} />}
          <div>
            <Label htmlFor="current-password">Current password</Label>
            <Input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              error={passwordErrors.currentPassword}
            />
            <FieldError>{passwordErrors.currentPassword}</FieldError>
          </div>
          <div>
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              error={passwordErrors.newPassword}
            />
            <FieldError>{passwordErrors.newPassword}</FieldError>
          </div>
          <Button type="submit" variant="secondary" loading={changePassword.isPending}>
            Update password
          </Button>
        </form>
      </Card>

      <Button variant="danger" onClick={() => logout.mutate()} className="w-full">
        <LogOut size={15} /> Log out
      </Button>
    </div>
  );
}
