import { create } from 'zustand';

export type BookViewMode = 'grid' | 'list';

interface UIState {
  sidebarOpen: boolean;
  commandPaletteOpen: boolean;
  bookViewMode: BookViewMode;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setBookViewMode: (mode: BookViewMode) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  commandPaletteOpen: false,
  bookViewMode: 'grid',
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
  setBookViewMode: (bookViewMode) => set({ bookViewMode }),
}));
