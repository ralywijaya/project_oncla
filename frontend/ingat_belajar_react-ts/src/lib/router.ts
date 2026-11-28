import { useEffect, useState } from "react";

export const APP_ROUTES = ["/", "/kelas", "/tugas", "/hasil", "/akun"] as const;
export const PUBLIC_ROUTES = ["/welcome", "/masuk", "/daftar", "/lupa-sandi", "/ganti-sandi", "/lupa-nama"] as const;
export const ROUTES = [...APP_ROUTES, ...PUBLIC_ROUTES] as const;
export type Route = (typeof ROUTES)[number];

function read(): Route {
  const path = window.location.hash.replace(/^#/, "") || "/";
  return (ROUTES as readonly string[]).includes(path) ? (path as Route) : "/";
}

/** Router mini berbasis hash (#/kelas) — tanpa dependensi tambahan. */
export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(read);
  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

export function go(route: Route): void {
  window.location.hash = route;
}

export function isPublic(route: Route): boolean {
  return (PUBLIC_ROUTES as readonly string[]).includes(route);
}
