export function getBaseUrl(): string {
  const base = import.meta.env.BASE_URL || '/';
  return base.endsWith('/') ? base : `${base}/`;
}

export function resolveStaticUrl(relativePath: string): string {
  const cleaned = relativePath.replace(/^\/+/, '');
  return `${getBaseUrl()}${cleaned}`;
}
