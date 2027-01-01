import { useCallback, useEffect, useRef } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ThemeProvider } from '../features/theme/ThemeProvider';
import { LanguageProvider } from '../features/i18n/LanguageContext';
import { AuthProvider } from '../features/auth/AuthContext';
import { FloatingNavbar } from '../components/layout/FloatingNavbar';
import { Footer } from '../components/layout/Footer';
import { BackToTop } from '../components/layout/BackToTop';
import { ErrorBoundary } from './ErrorBoundary';
import { AppRoutes } from './routes';

gsap.registerPlugin(ScrollTrigger);

function PortalShell() {
  const { pathname } = useLocation();
  const lenisRef = useRef<Lenis | null>(null);
  const hasMobileBar = !pathname.startsWith('/quiz/play/');

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const onScrollLock = (event: Event) => {
      const custom = event as CustomEvent<boolean>;
      if (custom.detail) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };
    window.addEventListener('sem3-scroll-lock', onScrollLock);

    return () => {
      window.removeEventListener('sem3-scroll-lock', onScrollLock);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
    ScrollTrigger.refresh();
  }, [pathname]);

  const handleScrollTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 0.7 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="relative flex min-h-dvh flex-col">
      <FloatingNavbar />
      <main
        id="main-content"
        className={`portal-main-pad flex-1 ${hasMobileBar ? 'has-mobile-bar' : ''}`}
      >
        <ErrorBoundary>
          <AppRoutes />
        </ErrorBoundary>
      </main>
      <Footer />
      <BackToTop onScrollTop={handleScrollTop} />
    </div>
  );
}

export default function App() {
  const rawBase = import.meta.env.BASE_URL || '/';
  const basename = rawBase === '/' ? '/' : rawBase.replace(/\/+$/, '');

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <BrowserRouter basename={basename}>
              <PortalShell />
            </BrowserRouter>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
