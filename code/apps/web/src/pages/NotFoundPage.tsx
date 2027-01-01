import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Error404Svg } from '../components/states/ErrorSvgs';
import { CssSearchBar } from '../features/search/CssSearchBar';

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="portal-container flex min-h-[72vh] items-center justify-center pt-24 lg:pt-28">
      <section className="glass-surface w-full max-w-2xl rounded-[30px] p-6 text-center md:p-10">
        <Error404Svg />

        <div
          className="mt-4 inline-flex items-center rounded-full px-3.5 py-1 font-mono text-xs font-semibold"
          style={{ background: 'var(--accent-soft-bg)', color: 'var(--accent-soft-fg)' }}
        >
          404 · HALAMAN TIDAK DITEMUKAN
        </div>

        <h1 className="mt-4 text-2xl font-extrabold md:text-3xl" style={{ color: 'var(--text-primary)' }}>
          Alamat Modul Tidak Tersedia
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm md:text-base" style={{ color: 'var(--text-secondary)' }}>
          Halaman yang Anda buka mungkin telah dipindahkan atau alamat minggu belum terisi. Gunakan pencarian di bawah untuk menemukan materi Semester 3.
        </p>

        <div className="mx-auto mt-6 flex max-w-lg justify-center">
          <CssSearchBar wide expandedDefault />
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="btn-press inline-flex min-h-[46px] items-center rounded-xl px-6 text-sm font-bold"
            style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
          >
            {t('actions.backHome')}
          </Link>
          <Link
            to="/courses"
            className="btn-press inline-flex min-h-[46px] items-center rounded-xl border px-6 text-sm font-semibold"
            style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)', borderColor: 'var(--border-control)' }}
          >
            {t('actions.openCatalog')}
          </Link>
        </div>
      </section>
    </div>
  );
}
