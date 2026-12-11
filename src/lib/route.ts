import { useEffect, useState } from 'react';

/** Hash-Routen, damit Direktlinks auch auf GitHub Pages funktionieren: #/kapitel/1, #/woerter, #/dolmetscher, #/notfall, #/bestaetigung */
export type Route =
  | { seite: 'start' } | { seite: 'kapitel'; nummer: number }
  | { seite: 'woerter' } | { seite: 'dolmetscher' } | { seite: 'notfall' } | { seite: 'bestaetigung' };

export function lesen(hash = location.hash): Route {
  const teile = hash.replace(/^#\/?/, '').split('/');
  if (teile[0] === 'kapitel' && Number(teile[1]) > 0) return { seite: 'kapitel', nummer: Number(teile[1]) };
  if (teile[0] === 'woerter' || teile[0] === 'dolmetscher' || teile[0] === 'notfall' || teile[0] === 'bestaetigung') return { seite: teile[0] };
  return { seite: 'start' };
}

export function hashVon(r: Route): string {
  if (r.seite === 'kapitel') return `#/kapitel/${r.nummer}`;
  if (r.seite === 'start') return '#/';
  return `#/${r.seite}`;
}

export function useRoute(): [Route, (r: Route) => void] {
  const [route, setRoute] = useState<Route>(() => lesen());
  useEffect(() => {
    const f = () => { setRoute(lesen()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return [route, (r) => { location.hash = hashVon(r); }];
}
