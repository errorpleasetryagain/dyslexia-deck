import { useEffect } from 'react';

type ShortcutMap = Record<string, () => void>;

function matchesShortcut(e: KeyboardEvent, shortcut: string): boolean {
  const parts = shortcut.toLowerCase().split('+');
  const key = parts[parts.length - 1];
  const needsMod = parts.includes('mod');

  const modPressed = e.metaKey || e.ctrlKey;
  const keyMatches = e.key.toLowerCase() === key;

  return needsMod === modPressed && keyMatches;
}

export function useKeyboard(shortcuts: ShortcutMap) {
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      for (const [shortcut, callback] of Object.entries(shortcuts)) {
        if (matchesShortcut(e, shortcut)) {
          e.preventDefault();
          callback();
          return;
        }
      }
    }

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [shortcuts]);
}
