import { useEffect, useRef } from 'react';

export function useAutoSave(
  content: string,
  filePath: string | null,
  saveFn: (path: string, content: string) => Promise<void>,
  delay: number = 500,
) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contentRef = useRef(content);
  contentRef.current = content;

  useEffect(() => {
    if (!filePath) return;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      saveFn(filePath, contentRef.current);
    }, delay);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [content, filePath, saveFn, delay]);
}
