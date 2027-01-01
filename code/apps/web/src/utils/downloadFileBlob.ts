import type { DownloadAsset } from '../types';
import { resolveStaticUrl } from './baseUrl';

export interface DownloadResult {
  ok: boolean;
  errorCode?: 'missing_or_403' | 'html_fallback' | 'network';
  message?: string;
}

export async function downloadFileBlob(
  asset: DownloadAsset,
  onProgress?: (percent: number) => void,
): Promise<DownloadResult> {
  if (asset.kind === 'external_drive') {
    window.open(asset.url, '_blank', 'noopener,noreferrer');
    return { ok: true };
  }

  const url = resolveStaticUrl(`modules/${asset.relativeModulePath}`);
  try {
    const response = await fetch(url, { cache: 'no-cache' });
    if (response.status === 403 || response.status === 404) {
      return {
        ok: false,
        errorCode: 'missing_or_403',
        message: `HTTP ${response.status}`,
      };
    }
    if (!response.ok) {
      return {
        ok: false,
        errorCode: 'network',
        message: `HTTP ${response.status}`,
      };
    }

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const isHtmlRequested = asset.extension === '.html' || asset.extension === '.htm';
    if (!isHtmlRequested && contentType.includes('text/html')) {
      return {
        ok: false,
        errorCode: 'html_fallback',
        message: 'Server returned HTML fallback instead of binary module file.',
      };
    }

    const totalHeader = Number(response.headers.get('content-length') || asset.sizeBytes || 0);
    let blob: Blob;

    if (response.body && totalHeader > 0 && onProgress) {
      const reader = response.body.getReader();
      const chunks: BlobPart[] = [];
      let received = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          received += value.byteLength;
          onProgress(Math.min(99, Math.round((received / totalHeader) * 100)));
        }
      }
      blob = new Blob(chunks, { type: contentType || 'application/octet-stream' });
      onProgress(100);
    } else {
      blob = await response.blob();
      onProgress?.(100);
    }

    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = asset.displayName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    return { ok: true };
  } catch (err) {
    // Fallback direct anchor for restricted local environments
    const fallback = document.createElement('a');
    fallback.href = url;
    fallback.download = asset.displayName;
    fallback.rel = 'noopener';
    document.body.appendChild(fallback);
    fallback.click();
    fallback.remove();
    return {
      ok: false,
      errorCode: 'network',
      message: err instanceof Error ? err.message : 'Network error',
    };
  }
}
