import { useCallback, useEffect, useState } from 'react';

// This project's tsconfig has no "dom" lib (native RN doesn't have `window`),
// so `window` isn't declared. It exists at runtime under react-native-web —
// declare just the shape this hook needs instead of pulling in the DOM lib.
declare const window:
  | undefined
  | {
      location: { pathname: string };
      history: { pushState: (data: unknown, unused: string, url?: string) => void };
      addEventListener: (type: 'popstate', listener: () => void) => void;
      removeEventListener: (type: 'popstate', listener: () => void) => void;
    };

function readPath(): string {
  if (typeof window === 'undefined' || !window.location) return '/';
  return window.location.pathname || '/';
}

export interface UrlRouter {
  path: string;
  navigate: (nextPath: string) => void;
}

/**
 * Minimal URL router for react-native-web. On web it syncs `path` with
 * `window.location` via the History API so routes like /checkout are
 * addressable and back/forward work; on native (no `window`) it just tracks
 * path in memory, since there's no address bar to reflect it in.
 */
export function useUrlPath(): UrlRouter {
  const [path, setPath] = useState(readPath);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    const onPopState = () => setPath(readPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (typeof window !== 'undefined' && window.history?.pushState) {
      window.history.pushState(null, '', nextPath);
    }
    setPath(nextPath);
  }, []);

  return { path, navigate };
}
