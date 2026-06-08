import {
  BookMarked,
  Heart,
  Home,
  LogIn,
  MessageSquare,
  Search,
  User,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import { paths } from '@/routes/paths';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  /** NavLink `end` — only exact path matches as active */
  end?: boolean;
}

export const HOME_NAV_ITEM: NavItem = {
  id: 'home',
  label: 'Catalog',
  href: paths.home,
  icon: Home,
  end: true,
};

export const PUBLIC_GUEST_NAV_ITEMS: NavItem[] = [
  { id: 'login', label: 'Sign in', href: paths.login, icon: LogIn },
  { id: 'register', label: 'Create account', href: paths.register, icon: UserPlus },
];

/** Full dashboard sidebar navigation */
export const DASHBOARD_NAV_ITEMS: NavItem[] = [
  { id: 'profile', label: 'Profile', href: paths.dashboard, icon: User, end: true },
  { id: 'likes', label: 'My Likes', href: paths.dashboardLikes, icon: Heart },
  { id: 'reading-list', label: 'Reading List', href: paths.dashboardReadingList, icon: BookMarked },
  { id: 'comments', label: 'Comment History', href: paths.dashboardComments, icon: MessageSquare },
  { id: 'search', label: 'Book Search', href: paths.dashboardSearch, icon: Search },
];
