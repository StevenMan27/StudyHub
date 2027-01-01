import { useState } from 'react';
import { Download, ExternalLink, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { DownloadAsset } from '../../types';
import { downloadFileBlob } from '../../utils/downloadFileBlob';
import { formatBytes } from '../../utils/formatBytes';
import { LoadingDownloadRing } from '../../components/states/LoadingSvgs';
import { ErrorPanel } from '../../components/states/ErrorPanel';
import { Badge } from '../../components/ui/Primitives';

export function DirectDownloadBox({
  assets,
  title,
  subtitle,
}: {
  assets: DownloadAsset[];
  title?: string;
  subtitle?: string;
}) {
  const { t } = useTranslation();
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [missingError, setMissingError] = useState<string | null>(null);

  const handleDownload = async (asset: DownloadAsset) => {
    setMissingError(null);
    if (asset.kind === 'external_drive') {
      await downloadFileBlob(asset);
      return;
    }

    setDownloadingId(asset.id);
    setProgress(12);
    const result = await downloadFileBlob(asset, (pct) => setProgress(pct));
    window.setTimeout(() => {
      setDownloadingId(null);
      setProgress(0);
    }, 350);

    if (!result.ok && (result.errorCode === 'missing_or_403' || result.errorCode === 'html_fallback')) {
      setMissingError(`${asset.displayName} (${result.message || '404'})`);
    }
  };

  if (missingError) {
    return (
      <ErrorPanel
        variant="missing_file"
        badge="403 / BERKAS TIDAK TERSEDIA"
        title="File Modul Tidak Dapat Diakses atau Hilang"
        description={`Gagal mengunduh berkas ${missingError}. Silakan cek ketersediaan file di Pusat Unduhan.`}
        primaryAction={{ label: 'Buka Pusat Unduhan', to: '/downloads' }}
        secondaryAction={{ label: 'Tutup Pesan', onClick: () => setMissingError(null) }}
      />
    );
  }

  return (
    <section
      aria-label={t('reader.downloadZoneTitle')}
      className="glass-surface mt-10 rounded-[26px] p-5 md:p-7"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-bold" style={{ color: 'var(--accent)' }}>
            {title || t('reader.downloadZoneTitle')}
          </p>
          <p className="mt-1 text-xs md:text-sm" style={{ color: 'var(--text-secondary)' }}>
            {subtitle || t('reader.downloadZoneSubtitle')}
          </p>
        </div>
        <Badge variant="accent">{assets.length} berkas</Badge>
      </div>

      {assets.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed p-5 text-sm"
          style={{ borderColor: 'var(--border-card)', color: 'var(--text-secondary)', background: 'var(--bg-surface)' }}
        >
          Belum ada berkas lampiran lokal untuk bagian ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {assets.map((asset) => {
            const isBusy = downloadingId === asset.id;
            const isDrive = asset.kind === 'external_drive';
            const extLabel = asset.extension.replace('.', '').toUpperCase() || 'FILE';
            return (
              <div
                key={asset.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center"
                style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-divider)' }}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-[10px] font-bold"
                    style={{
                      background: isDrive ? 'var(--accent-soft-bg)' : 'var(--bg-subtle)',
                      color: isDrive ? 'var(--accent-soft-fg)' : 'var(--text-primary)',
                    }}
                  >
                    {extLabel.length <= 5 ? extLabel : <FileText size={16} aria-hidden="true" />}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold" style={{ color: 'var(--text-primary)' }} title={asset.displayName}>
                      {asset.displayName}
                    </p>
                    <p className="font-mono text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {extLabel} · {formatBytes(asset.sizeBytes)}
                      {asset.sessionLabel ? ` · ${asset.sessionLabel}` : ''}
                      {isDrive ? ' · Google Drive' : ''}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleDownload(asset)}
                  className="btn-press inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold"
                  style={{
                    background: isDrive ? 'var(--accent)' : 'var(--cta-bg)',
                    color: isDrive ? 'var(--accent-fg)' : 'var(--cta-fg)',
                  }}
                >
                  {isBusy ? (
                    <>
                      <LoadingDownloadRing percent={progress} />
                      <span>Mengunduh {progress}%</span>
                    </>
                  ) : isDrive ? (
                    <>
                      <ExternalLink size={14} aria-hidden="true" />
                      <span>{t('actions.openDriveLink')}</span>
                    </>
                  ) : (
                    <>
                      <Download size={14} aria-hidden="true" />
                      <span>Unduh ({extLabel})</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
