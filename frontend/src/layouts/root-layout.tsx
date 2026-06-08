import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { CommandPalette } from '@/components/shared/command-palette';
import { ToastProvider } from '@/components/shared/toast-provider';
import { useThemeStore } from '@/store/theme-store';
import { useAuthStore } from '@/store/auth-store';
import { useProfile } from '@/hooks/use-user';

export function RootLayout(): JSX.Element {
  const { theme } = useThemeStore();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useProfile({ enabled: isAuthenticated });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <>
      <Outlet />
      <CommandPalette />
      <ToastProvider />
    </>
  );
}
