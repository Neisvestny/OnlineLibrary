import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/store/ui-store';

export function CommandPaletteTrigger(): JSX.Element {
  const { setCommandPaletteOpen } = useUIStore();

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="hidden gap-2 text-muted-foreground sm:inline-flex"
      onClick={() => setCommandPaletteOpen(true)}
      aria-label="Open command palette"
    >
      <Search className="h-4 w-4" />
      <span className="hidden md:inline">Search</span>
      <kbd className="pointer-events-none hidden rounded border bg-muted px-1.5 font-mono text-xs lg:inline">
        ⌘K
      </kbd>
    </Button>
  );
}
