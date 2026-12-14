import { useCallback, useEffect, useState } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const nextValue = value instanceof Function ? value(prev) : value;
        try {
          window.localStorage.setItem(key, JSON.stringify(nextValue));
        } catch {
          // If LocalStorage quota is exceeded (e.g. large image previewUrls), strip inline previewUrl fallback
          try {
            if (Array.isArray(nextValue)) {
              const sanitized = nextValue.map((conv: unknown) => {
                if (conv && typeof conv === 'object' && 'messages' in conv && Array.isArray((conv as { messages: unknown[] }).messages)) {
                  return {
                    ...(conv as Record<string, unknown>),
                    messages: (conv as { messages: Record<string, unknown>[] }).messages.map((msg) => {
                      if (msg.attachment && typeof msg.attachment === 'object') {
                        const { previewUrl: _omit, ...restAttachment } = msg.attachment as Record<string, unknown>;
                        return { ...msg, attachment: restAttachment };
                      }
                      return msg;
                    }),
                  };
                }
                return conv;
              });
              window.localStorage.setItem(key, JSON.stringify(sanitized));
            }
          } catch {
            // ignore storage errors gracefully
          }
        }
        return nextValue;
      });
    },
    [key]
  );

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === key && event.newValue) {
        try {
          setStoredValue(JSON.parse(event.newValue) as T);
        } catch {
          // ignore malformed external writes
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key]);

  return [storedValue, setValue] as const;
}
