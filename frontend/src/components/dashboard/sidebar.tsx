import { NavLink, Link } from 'react-router-dom';
import { BookOpen, LogOut } from 'lucide-react';
import { UserAvatar } from '@/components/shared/user-avatar';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';
import { useUIStore } from '@/store/ui-store';
import { Button } from '@/components/ui/button';
import {
  DASHBOARD_NAV_ITEMS,
  HOME_NAV_ITEM,
  PUBLIC_GUEST_NAV_ITEMS,
} from '@/config/navigation';
import { paths } from '@/routes/paths';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

function getNavItems(isAuthenticated: boolean) {
  if (!isAuthenticated) {
    return [HOME_NAV_ITEM, ...PUBLIC_GUEST_NAV_ITEMS];
  }

  return [HOME_NAV_ITEM, ...DASHBOARD_NAV_ITEMS];
}

export function Sidebar({ isOpen = true, onClose }: SidebarProps): JSX.Element {
  const { user, clearAuth, isAuthenticated } = useAuthStore();
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const displayOpen = isOpen !== undefined ? isOpen : sidebarOpen;
  const navItems = getNavItems(isAuthenticated);

  const handleSignOut = (): void => {
    clearAuth();
    onClose?.();
  };

  const closeMobile = (): void => {
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
      onClose?.();
    }
  };

  return (
    <>
      {displayOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => {
            setSidebarOpen(false);
            onClose?.();
          }}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-border bg-background transition-transform duration-300 ease-in-out',
          'md:relative md:translate-x-0',
          displayOpen ? 'translate-x-0' : '-translate-x-full md:block',
        )}
      >
        <Link
          to={paths.home}
          className="flex h-16 shrink-0 items-center gap-2 border-b border-border px-6 transition-opacity hover:opacity-80 md:hidden"
          aria-label="Library — go to catalog"
          onClick={closeMobile}
        >
          <BookOpen className="h-6 w-6 text-primary" />
          <span className="text-lg font-bold text-foreground">Library</span>
        </Link>

        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id}>
                  <NavLink
                    to={item.href}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200',
                        isActive
                          ? 'bg-primary/10 text-primary'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                      )
                    }
                    onClick={closeMobile}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {user && (
          <div className="border-t border-border px-4 py-4">
            <div className="mb-3 flex items-center gap-3">
              <UserAvatar
                username={user.username}
                avatarUrl={user.avatarUrl}
                className="h-10 w-10"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Account
                </p>
                <p className="truncate text-sm font-medium text-foreground">{user.username}</p>
                {user.email ? (
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                ) : null}
              </div>
            </div>

            <Button
              onClick={handleSignOut}
              variant="outline"
              size="sm"
              className="w-full justify-start gap-2"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </Button>
          </div>
        )}
      </aside>
    </>
  );
}
