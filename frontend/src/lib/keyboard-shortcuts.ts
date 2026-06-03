export function isCommandPaletteShortcut(e: KeyboardEvent): boolean {
  const isMac = navigator.platform.toUpperCase().includes('MAC');
  return (isMac ? e.metaKey : e.ctrlKey) && e.key.toLowerCase() === 'k';
}
