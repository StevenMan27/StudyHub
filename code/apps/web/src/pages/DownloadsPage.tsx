import { useMemo, useState } from 'react';
import { Download, ExternalLink, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { DownloadAsset } from '../types';
import { COURSES } from '../data/courses.registry';
import { getAllDownloads } from '../data/modules/buildWeekSlots';
import { downloadFileBlob } from '../utils/downloadFileBlob';
import { formatBytes } from '../utils/formatBytes';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { FilterChips } from '../components/animations/FilterChips';
import { LoadingDownloadRing } from '../components/states/LoadingSvgs';
import { ErrorPanel } from '../components/states/ErrorPanel';
import { Badge, EmptyState } from '../components/ui/Primitives';

type TypeFilter = 'all' | 'teori' | 'praktikum' | 'drive';

export default function DownloadsPage() {
  const { t } = useTranslation();
  const allAssets = useMemo(() => getAllDownloads(), []);

  const [courseFilter, setCourseFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [query, setQuery] = useState('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [missingError, setMissingError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allAssets.filter((item) => {
      if (courseFilter !== 'all' && item.courseSlug !== courseFilter) return false;
      if (typeFilter === 'teori' && item.moduleType !== 'teori') return false;
      if (typeFilter === 'praktikum' && item.moduleType !== 'praktikum') return false;
      if (typeFilter === 'drive' && item.kind !== 'external_drive') return false;
      if (q) {
        const hay = `${item.displayName} ${item.courseSlug} week ${item.weekNumber} ${item.extension} ${item.sessionLabel || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allAssets, courseFilter, typeFilter, query]);

  const totalBytes = useMemo(
    () => filtered.reduce((sum, item) => sum + (item.kind === 'local_static' ? item.sizeBytes : 0), 0),
    [filtered],
  );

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
      <div className="pt-20">
        <ErrorPanel
          variant="missing_file"
          badge="403 / BERKAS TIDAK TERSEDIA"
          title="File Modul Gagal Diunduh"
          description={`Berkas ${missingError} tidak dapat diakses pada server statis.`}
          primaryAction={{ label: 'Kembali ke Daftar', onClick: () => setMissingError(null) }}
          secondaryAction={{ label: t('actions.backHome'), to: '/' }}
        />
      </div>
    );
  }

  return (
    <div className="portal-container pt-24 lg:pt-28">
      <Breadcrumbs items={[{ label: t('nav.home'), to: '/' }, { label: t('nav.downloads') }]} />

      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-extrabold md:text-4xl" style={{ color: 'var(--text-primary)' }}>
            Pusat Unduhan Modul
          </h1>
          <p className="mt-2 max-w-2xl text-sm md:text-base" style={{ color: 'var(--text-secondary)' }}>
            Indeks terpusat {allAssets.length} berkas materi asli Semester 3 dengan Direct Download Fetch-Blob dan tautan Google Drive untuk APK.
          </p>
        </div>
        <div className="glass-surface inline-flex items-center gap-3 rounded-2xl px-4 py-3 text-xs font-semibold">
          <span style={{ color: 'var(--text-secondary)' }}>
            Terfilter: <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>{filtered.length}</strong> berkas
          </span>
          <span aria-hidden="true" style={{ color: 'var(--border-control)' }}>|</span>
          <span className="font-mono tabular-nums" style={{ color: 'var(--accent)' }}>
            {formatBytes(totalBytes)}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="solid-card mb-6 space-y-4 rounded-[22px] p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <label className="relative block flex-1 md:max-w-md">
            <span className="sr-only">Cari nama berkas</span>
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 start-3.5 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama file, ekstensi (.pdf, .pka, .sql)..."
              className="min-h-[44px] w-full rounded-xl border ps-10 pe-4 text-sm"
              style={{
                background: 'var(--bg-canvas)',
                borderColor: 'var(--border-control)',
                color: 'var(--text-primary)',
              }}
            />
          </label>

          <FilterChips<TypeFilter>
            layoutGroupId="downloads-type-filter"
            ariaLabel="Filter jenis berkas"
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { id: 'all', label: t('filters.all') },
              { id: 'teori', label: t('reader.theoryTab') },
              { id: 'praktikum', label: t('reader.practiceTab') },
              { id: 'drive', label: 'Google Drive' },
            ]}
          />
        </div>

        <FilterChips<string>
          layoutGroupId="downloads-course-filter"
          ariaLabel="Filter mata kuliah unduhan"
          value={courseFilter}
          onChange={setCourseFilter}
          options={[
            { id: 'all', label: t('filters.all') },
            ...COURSES.map((c) => ({ id: c.slug, label: c.acronym })),
          ]}
        />
      </div>

      {/* Results List */}
      {filtered.length === 0 ? (
        <EmptyState
          badge="Tidak Ditemukan"
          title="Tidak ada berkas sesuai filter"
          description="Coba bersihkan kata kunci pencarian atau pilih filter Semua mata kuliah."
          actionLabel="Reset Filter"
          onAction={() => {
            setCourseFilter('all');
            setTypeFilter('all');
            setQuery('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((asset) => {
            const isBusy = downloadingId === asset.id;
            const isDrive = asset.kind === 'external_drive';
            const extLabel = asset.extension.replace('.', '').toUpperCase() || 'FILE';
            const course = COURSES.find((c) => c.slug === asset.courseSlug);

            return (
              <div
                key={asset.id}
                className="solid-card flex flex-col justify-between gap-3 rounded-[20px] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-[10px] font-bold"
                    style={{
                      background: isDrive ? 'var(--accent-soft-bg)' : 'var(--bg-subtle)',
                      color: isDrive ? 'var(--accent-soft-fg)' : 'var(--text-primary)',
                    }}
                  >
                    {extLabel.slice(0, 5)}
                  </span>
                  <div className="min-w-0">
                    <p
                      className="truncate text-sm font-bold"
                      style={{ color: 'var(--text-primary)' }}
                      title={asset.displayName}
                    >
                      {asset.displayName}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge variant="neutral">{course?.acronym ?? asset.courseSlug.toUpperCase()}</Badge>
                      <Badge variant={asset.moduleType === 'teori' ? 'info' : 'accent'}>
                        W{asset.weekNumber} · {asset.moduleType === 'teori' ? 'Teori' : 'Praktikum'}
                      </Badge>
                      <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                        {isDrive ? 'Google Drive' : formatBytes(asset.sizeBytes)}
                      </span>
                    </div>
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
                      <span>{progress}%</span>
                    </>
                  ) : isDrive ? (
                    <>
                      <ExternalLink size={14} aria-hidden="true" />
                      <span>Buka Link</span>
                    </>
                  ) : (
                    <>
                      <Download size={14} aria-hidden="true" />
                      <span>Unduh</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
