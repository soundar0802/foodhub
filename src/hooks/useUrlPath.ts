import { useCallback, useEffect, useRef, useState } from 'react';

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

const CHECKOUT_SEGMENT = 'checkout';

// The app can be deployed under a subpath (e.g. GitHub Pages serves this at
// /foodhub/), so routes must be pushed relative to that base — pushing a
// bare "/" or "/checkout" would strip the subpath from the URL entirely and
// break refresh/back-forward once there. The base is whatever's left of the
// current pathname after removing a trailing "/checkout", captured once at
// load since it doesn't change during the session.
function getBasePath(pathname: string): string {
  const trimmed = pathname.endsWith(`/${CHECKOUT_SEGMENT}`)
    ? pathname.slice(0, -CHECKOUT_SEGMENT.length - 1)
    : pathname.endsWith(`/${CHECKOUT_SEGMENT}/`)
    ? pathname.slice(0, -CHECKOUT_SEGMENT.length - 2)
    : pathname;
  return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
}

function readPath(basePath: string): string {
  if (typeof window === 'undefined' || !window.location) return '/';
  const { pathname } = window.location;
  const isCheckout = pathname === `${basePath}${CHECKOUT_SEGMENT}` || pathname === `${basePath}${CHECKOUT_SEGMENT}/`;
  return isCheckout ? '/checkout' : '/';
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
  const basePathRef = useRef(
    typeof window !== 'undefined' && window.location ? getBasePath(window.location.pathname) : '/',
  );
  const [path, setPath] = useState(() => readPath(basePathRef.current));

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    const onPopState = () => setPath(readPath(basePathRef.current));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (typeof window !== 'undefined' && window.history?.pushState) {
      const suffix = nextPath === '/checkout' ? CHECKOUT_SEGMENT : '';
      window.history.pushState(null, '', `${basePathRef.current}${suffix}`);
    }
    setPath(nextPath);
  }, []);

  return { path, navigate };
}
