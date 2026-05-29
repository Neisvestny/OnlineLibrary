import { Link, useNavigate } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DASHBOARD_NAV_ITEMS, HOME_NAV_ITEM } from '@/config/navigation';
import { paths } from '@/routes/paths';
import { useAuthStore } from '@/store/auth-store';

export function UserMenu(): JSX.Element | null {
  const navigate = useNavigate();
  const { user, clearAuth } = useAuthStore();

  if (!user) {
    return null;
  }

  const handleSignOut = (): void => {
    clearAuth();
    navigate(paths.home);
  };

  const menuNavItems = DASHBOARD_NAV_ITEMS.filter((item) => item.id !== 'profile');
  const CatalogIcon = HOME_NAV_ITEM.icon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full" aria-label="Account menu">
          <UserAvatar
            username={user.username}
            avatarUrl={user.avatarUrl}
            className="h-8 w-8"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex items-center gap-3 py-1">
            <UserAvatar
              username={user.username}
              avatarUrl={user.avatarUrl}
              className="h-10 w-10"
            />
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{user.username}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to={paths.home} className="flex cursor-pointer items-center gap-2">
            <CatalogIcon className="h-4 w-4" />
            {HOME_NAV_ITEM.label}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to={paths.dashboard} className="flex cursor-pointer items-center gap-2">
            <User className="h-4 w-4" />
            Profile
          </Link>
        </DropdownMenuItem>
        {menuNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <DropdownMenuItem key={item.id} asChild>
              <Link to={item.href} className="flex cursor-pointer items-center gap-2">
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleSignOut}
          className="cursor-pointer text-destructive focus:text-destructive"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
