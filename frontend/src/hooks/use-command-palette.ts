import { useUIStore } from '@/store/ui-store';

export function useCommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen } = useUIStore();

  return {
    isOpen: commandPaletteOpen,
    open: () => setCommandPaletteOpen(true),
    close: () => setCommandPaletteOpen(false),
    toggle: () => setCommandPaletteOpen(!commandPaletteOpen),
  };
}
