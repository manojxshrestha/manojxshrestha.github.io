/**
 * Navigator Component
 *
 * Navigation header with scroll-based visibility control.
 * Uses useScrollTrigger hook for optimized scroll handling.
 */

import ThemeToggle from '@components/theme/ThemeToggle';
import { RESERVED_ROUTES } from '@constants/router';
import { configuredSeriesSlugs, enabledSeriesSlugs, routers } from '@constants/site-config';
import { useIsTablet } from '@hooks/useMediaQuery';
import { useScrollTrigger } from '@hooks/useScrollTrigger';
import { Icon } from '@iconify/react';
import { cn, filterNavItems } from '@lib/utils';
import { memo, useEffect, useRef } from 'react';
import { defaultLocale, localizedPath, resolveNavName, stripLocaleFromPath } from '@/i18n';
import DropdownNav from './DropdownNav';
import LanguageSwitcher from './LanguageSwitcher';

interface NavigatorProps {
  currentPath: string;
  locale?: string;
}

// Pre-filter navigation items at module load (config is static)
const filteredRouters = filterNavItems(routers, configuredSeriesSlugs, enabledSeriesSlugs, RESERVED_ROUTES);

// Icon component for navigation items - uses @iconify/react for dynamic icons
function NavIcon({ name }: { name: string }) {
  return <Icon icon={name} className="mr-1.5 h-4 w-4" />;
}

// Button link component
interface ButtonLinkProps {
  url: string;
  label: string;
  isActive: boolean;
  children: React.ReactNode;
  external?: boolean;
}

function ButtonLink({ url, label, isActive, children, external }: ButtonLinkProps) {
  return (
    <a
      href={url}
      aria-label={label}
      aria-current={isActive ? 'page' : undefined}
      data-astro-prefetch={external ? false : 'hover'}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className={cn(
        'relative flex items-center px-3 py-2 text-base tracking-wider',
        'after:absolute after:bottom-1 after:left-1/2 after:block after:h-0.5 after:w-0 after:-translate-x-1/2 after:transition-all after:duration-300',
        'hover:after:w-9/12',
        isActive && 'after:w-9/12',
      )}
    >
      {children}
    </a>
  );
}

const Navigator = memo(function Navigator({ currentPath, locale = defaultLocale }: NavigatorProps) {
  const { isBeyond, direction } = useScrollTrigger({
    triggerDistance: 0.45,
    throttleMs: 80,
  });

  const isTablet = useIsTablet();
  const strippedPath = stripLocaleFromPath(currentPath);
  const isPostPageMobile = isTablet && strippedPath.startsWith('/post/');

  const firstScrollRef = useRef(true);

  // Apply with-background class based on scroll position
  useEffect(() => {
    document.getElementById('site-header')?.classList.toggle('with-background', isBeyond);
  }, [isBeyond]);

  // Handle header visibility based on scroll
  useEffect(() => {
    const siteHeader = document.getElementById('site-header');
    const mobileMenuContainer = document.getElementById('mobile-menu-container');

    // Skip first scroll
    if (firstScrollRef.current) {
      firstScrollRef.current = false;
      return;
    }

    // Post page mobile: keep header visible during scroll
    if (isPostPageMobile) {
      // Ensure header is visible
      siteHeader?.classList.remove('-translate-y-full');
      mobileMenuContainer?.classList.remove('-translate-y-full');
      if (siteHeader) siteHeader.inert = false;
      if (mobileMenuContainer) mobileMenuContainer.inert = false;
      return;
    }

    // Normal behavior: hide on scroll down, show on scroll up.
    // Pair the transform with `inert` so a visually hidden header is also
    // removed from keyboard tab order and the accessibility tree.
    if (direction === 'down') {
      siteHeader?.classList.add('-translate-y-full');
      mobileMenuContainer?.classList.add('-translate-y-full');
      if (siteHeader) siteHeader.inert = true;
      if (mobileMenuContainer) mobileMenuContainer.inert = true;
    } else if (direction === 'up') {
      siteHeader?.classList.remove('-translate-y-full');
      mobileMenuContainer?.classList.remove('-translate-y-full');
      if (siteHeader) siteHeader.inert = false;
      if (mobileMenuContainer) mobileMenuContainer.inert = false;
    }
  }, [direction, isPostPageMobile]);

  return (
    <nav aria-label="Primary" className="flex grow tablet:grow-0 items-center justify-center">
      {/* Desktop navigation - centered */}
      <div className="flex tablet:hidden items-center gap-4">
        {filteredRouters.map((item) => {
          const displayName = resolveNavName(item.nameKey, item.name, locale);
          if (item.children?.length) {
            return <DropdownNav key={item.path ?? item.name} item={item} currentPath={currentPath} locale={locale} />;
          }
          if (!item.path || !displayName) return null;
          const isExternal = item.path.startsWith('http://') || item.path.startsWith('https://');
          const localizedUrl = item.localeIndependent || isExternal ? item.path : localizedPath(item.path, locale);
          return (
            <ButtonLink
              key={item.path}
              url={localizedUrl}
              label={displayName}
              isActive={!isExternal && item.path === strippedPath}
              external={item.external || isExternal}
            >
              {item.icon && <NavIcon name={item.icon} />}
              {displayName}
            </ButtonLink>
          );
        })}
      </div>

      <div className="ml-4 flex items-center gap-2">
        <div className="tablet:hidden flex-center">
          <LanguageSwitcher locale={locale} />
        </div>
        <ThemeToggle />
      </div>
    </nav>
  );
});

export default Navigator;
