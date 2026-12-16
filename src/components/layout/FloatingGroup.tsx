/**
 * FloatingGroup Component
 *
 * Floating action buttons for navigation and utilities.
 * - Background music toggle (if enabled)
 * - WhatsApp link
 * - Scroll to top
 */

import { LazyMotionProvider } from '@components/common/LazyMotionProvider';
import { bgmConfig } from '@constants/site-config';
import { useMediaQuery, usePrefersReducedMotion } from '@hooks/useMediaQuery';
import { useTranslation } from '@hooks/useTranslation';
import { Icon } from '@iconify/react';
import { cn } from '@lib/utils';
import { useStore } from '@nanostores/react';
import { $bgmPanelOpen, toggleBgmPanel } from '@store/bgm';
import { $isDrawerOpen } from '@store/modal';
import { bgmWidgetEnabled } from '@store/settings';
import { m } from 'motion/react';

interface FloatingButtonProps {
  onClick: () => void;
  ariaLabel: string;
  title: string;
  children: React.ReactNode;
  className?: string;
  /** Optional data attribute for identifying BGM toggle button */
  dataBgmToggle?: boolean;
  /** Optional preload callback for controls that reveal lazy UI. */
  onIntent?: () => void;
  buttonRef?: React.Ref<HTMLButtonElement>;
  ariaControls?: string;
  ariaExpanded?: boolean;
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}

function FloatingButton({
  onClick,
  ariaLabel,
  title,
  children,
  className,
  dataBgmToggle,
  onIntent,
  buttonRef,
  ariaControls,
  ariaExpanded,
}: FloatingButtonProps) {
  return (
    <button
      type="button"
      ref={buttonRef}
      onClick={onClick}
      onPointerEnter={onIntent}
      onPointerDown={onIntent}
      onFocus={onIntent}
      className={cn(
        'group/floating-button relative tablet:flex tablet:size-11 tablet:items-center tablet:justify-center rounded-full bg-background/80 p-2 opacity-80 shadow-lg backdrop-blur-sm transition-all duration-200 hover:bg-background hover:opacity-100',
        className,
      )}
      aria-label={ariaLabel}
      aria-controls={ariaControls}
      aria-expanded={ariaExpanded}
      data-bgm-toggle={dataBgmToggle || undefined}
    >
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-[calc(100%+10px)] tablet:hidden -translate-y-1/2 whitespace-nowrap rounded bg-[#333] px-2 py-1 text-sm text-white opacity-0 transition-opacity group-hover/floating-button:opacity-100 group-focus-visible/floating-button:opacity-100"
      >
        {title}
        <span className="absolute top-1/2 left-full -translate-y-1/2 border-y-[6px] border-y-transparent border-l-[#333] border-l-[6px]" />
      </span>
    </button>
  );
}

export default function FloatingGroup() {
  const { t } = useTranslation();
  const isMobile = useMediaQuery('(max-width: 992px)');
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDrawerOpen = useStore($isDrawerOpen);
  const isBgmPanelOpen = useStore($bgmPanelOpen);
  const isBgmWidgetEnabled = useStore(bgmWidgetEnabled);

  // Hide when drawer is open
  const isHidden = isDrawerOpen;

  return (
    <LazyMotionProvider>
      <m.div
        className="fixed right-4 tablet:right-0 bottom-4 tablet:bottom-0 tablet:left-0 z-50 flex tablet:flex-row flex-col tablet:justify-end gap-2 tablet:gap-2 tablet:bg-background tablet:pt-3 tablet:pr-[max(1rem,env(safe-area-inset-right))] tablet:pb-[calc(0.75rem+env(safe-area-inset-bottom))] tablet:pl-[max(1rem,env(safe-area-inset-left))] text-primary tablet:shadow-lg"
        inert={isHidden}
        aria-hidden={isHidden}
        animate={{
          x: isHidden && !isMobile ? 200 : 0,
          opacity: isHidden ? 0 : 1,
          pointerEvents: isHidden ? 'none' : 'auto',
        }}
        transition={{ duration: prefersReducedMotion || isMobile ? 0 : 0.3, ease: 'easeInOut' }}
      >
        <fieldset id="floating-toolbar-controls" className="m-0 min-w-0 border-0 p-0" aria-label={t('floating.pageControls')}>
          <div className="flex tablet:flex-row flex-col tablet:items-center gap-2">
            {bgmConfig.enabled && bgmConfig.audio.length > 0 && isBgmWidgetEnabled && (
              <FloatingButton onClick={toggleBgmPanel} ariaLabel={t('floating.bgm')} title={t('floating.bgm')} dataBgmToggle>
                <Icon icon={isBgmPanelOpen ? 'ri:music-2-fill' : 'ri:music-2-line'} className="h-5 w-5" />
              </FloatingButton>
            )}
            <FloatingButton
              onClick={() => window.open('https://wa.me/manojxshrestha', '_blank', 'noopener,noreferrer')}
              ariaLabel={t('floating.whatsapp')}
              title={t('floating.whatsapp')}
            >
              <Icon icon="ri:whatsapp-fill" className="h-5 w-5 text-green-500" />
            </FloatingButton>
            <FloatingButton onClick={scrollToTop} ariaLabel={t('floating.backToTop')} title={t('floating.backToTop')}>
              <Icon icon="ri:arrow-up-s-line" className="h-5 w-5" />
            </FloatingButton>
          </div>
        </fieldset>
      </m.div>
    </LazyMotionProvider>
  );
}
