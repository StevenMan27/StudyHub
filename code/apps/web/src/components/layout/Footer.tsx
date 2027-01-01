import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { COURSES } from '../../data/courses.registry';
import { useTheme } from '../../features/theme/ThemeProvider';
import { useLanguage } from '../../features/i18n/LanguageContext';
import { BrandMark } from '../ui/BrandMark';

export function Footer() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { currentMeta } = useLanguage();

  return (
    <footer
      className="mt-16 border-t"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-divider)' }}
    >
      <div className="portal-container py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <BrandMark size={38} rounded="rounded-[12px]" />
              <div>
                <p className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                  {t('brand.name')}
                </p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {t('brand.tagline')}
                </p>
              </div>
            </div>
            <p className="mt-3 max-w-sm text-xs" style={{ color: 'var(--text-secondary)' }}>
              Tema aktif: <strong style={{ color: 'var(--text-primary)' }}>{theme.name}</strong>
              {' · '}
              Bahasa: <strong style={{ color: 'var(--text-primary)' }}>{currentMeta.nativeName}</strong> ({currentMeta.code.toUpperCase()})
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              {t('footer.quickNav')}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {COURSES.map((c) => (
                <Link
                  key={c.slug}
                  to={`/courses/${c.slug}`}
                  className="inline-flex min-h-[36px] items-center text-xs font-medium hover:underline"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {c.acronym}
                </Link>
              ))}
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              {t('footer.quizModes')}
            </p>
            <div className="mt-3 flex flex-col gap-1.5 text-xs">
              <Link to="/quiz?scope=module" className="inline-flex min-h-[36px] items-center hover:underline" style={{ color: 'var(--text-secondary)' }}>
                {t('quiz.scopeModule')}
              </Link>
              <Link to="/quiz?scope=week" className="inline-flex min-h-[36px] items-center hover:underline" style={{ color: 'var(--text-secondary)' }}>
                {t('quiz.scopeWeek')}
              </Link>
              <Link to="/quiz?scope=semester" className="inline-flex min-h-[36px] items-center hover:underline" style={{ color: 'var(--text-secondary)' }}>
                {t('quiz.scopeSemester')}
              </Link>
              <Link to="/downloads" className="inline-flex min-h-[36px] items-center hover:underline" style={{ color: 'var(--text-secondary)' }}>
                {t('nav.downloads')}
              </Link>
              <Link to="/progress" className="inline-flex min-h-[36px] items-center hover:underline" style={{ color: 'var(--text-secondary)' }}>
                {t('nav.progress')}
              </Link>
            </div>
          </div>
        </div>

        <div
          className="mt-8 border-t pt-5 text-xs"
          style={{ borderColor: 'var(--border-divider)', color: 'var(--text-secondary)' }}
        >
          {t('footer.copyright')}
        </div>
      </div>
    </footer>
  );
}
