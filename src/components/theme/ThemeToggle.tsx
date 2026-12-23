/**
 * ThemeToggle Component
 *
 * A sun/moon toggle for switching between light and dark themes.
 * Features View Transitions API for smooth theme changes.
 *
 * Inspired by https://codepen.io/aaroniker/pen/raaMMGx
 */

import { useIsDarkTheme } from '@hooks/useIsDarkTheme';
import { useTranslation } from '@hooks/useTranslation';
import { useCallback, useEffect, useRef } from 'react';
import './theme-toggle.css';

interface ThemeToggleProps {
  className?: string;
}

export default function ThemeToggle({ className }: ThemeToggleProps) {
  const { t } = useTranslation();
  // SSR-safe: server snapshot is false, client syncs from the <html> class
  // set by BootScripts, so there is no hydration mismatch.
  const isDark = useIsDarkTheme();
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const toggle = useCallback(() => {
    const newIsDark = !document.documentElement.classList.contains('dark');
    const rootElement = document.documentElement;
    const theme = newIsDark ? 'dark' : 'light';

    const applyTheme = () => {
      rootElement.classList.toggle('dark', newIsDark);
      rootElement.dataset.theme = theme; // For astro-mermaid autoTheme
      try {
        localStorage.setItem('theme', theme);
      } catch {
        // Storage may be unavailable (privacy mode / framed contexts).
      }
    };

    rootElement.classList.add('theme-transition');
    if (!document.startViewTransition) {
      applyTheme();
      timerRef.current = window.setTimeout(() => rootElement.classList.remove('theme-transition'), 100);
      return;
    }

    const transition = document.startViewTransition(applyTheme);
    transition.finished.finally(() => {
      rootElement.classList.remove('theme-transition');
    });
  }, []);

  return (
    <button
      className={`theme-toggle scale-80 cursor-pointer transition duration-300 hover:scale-90 ${className || ''}`}
      aria-label={t('common.toggleTheme')}
      aria-pressed={isDark}
      onClick={toggle}
      type="button"
    >
      <span className="toggle-indicator block" aria-hidden="true" />
    </button>
  );
}
