/** Resolve public assets against Vite's base path (/? local, /Sorico/ on Pages). */
export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}
