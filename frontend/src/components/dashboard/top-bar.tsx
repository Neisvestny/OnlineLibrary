import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/ui-store';
import { useAuthStore } from '@/store/auth-store';
import { CommandPaletteTrigger } from '@/components/shared/command-palette-trigger';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { UserMenu } from '@/components/shared/user-menu';
import { Button } from '@/components/ui/button';
import { paths } from '@/routes/paths';

interface TopBarProps {
  title?: string;
  className?: string;
}

export function TopBar({ title = 'Dashboard', className }: TopBarProps): JSX.Element {
  const { toggleSidebar } = useUIStore();
  const { user } = useAuthStore();

  return (
    <header className={cn('shrink-0 bg-background', className)}>
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            type="button"
            onClick={toggleSidebar}
            variant="ghost"
            size="icon"
            className="shrink-0 md:hidden"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="truncate text-lg font-semibold text-foreground">{title}</h1>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <CommandPaletteTrigger />
          <ThemeToggle />
          {user ? (
            <UserMenu />
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                <Link to={paths.login}>Sign in</Link>
              </Button>
              <Button size="sm" asChild>
                <Link to={paths.register}>Create account</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
