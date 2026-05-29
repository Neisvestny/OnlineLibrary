import { Link, Outlet } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { Sidebar } from '@/components/dashboard/sidebar';
import { TopBar } from '@/components/dashboard/top-bar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useUIStore } from '@/store/ui-store';
import { paths } from '@/routes/paths';

interface AppShellLayoutProps {
  title: string;
}

export function AppShellLayout({ title }: AppShellLayoutProps): JSX.Element {
  const { sidebarOpen } = useUIStore();

  return (
    <div className="flex h-screen flex-col bg-background md:flex-row">
      <Sidebar isOpen={sidebarOpen} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex h-16 shrink-0 border-b border-border">
          <Link
            to={paths.home}
            className="hidden h-16 w-64 shrink-0 items-center gap-2 border-r border-border px-6 transition-opacity hover:opacity-80 md:flex"
            aria-label="Library — go to catalog"
          >
            <BookOpen className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold text-foreground">Library</span>
          </Link>

          <TopBar title={title} className="min-w-0 flex-1 border-b-0" />
        </div>

        <ScrollArea className="flex-1">
          <div className="px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
