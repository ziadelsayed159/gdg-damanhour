import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { t } from '../i18n.ts';
import type { Locale } from '../types.ts';

export type ActiveSection = 'portal' | 'organizer';

interface TopBarProps {
  locale: Locale;
  activeView: ActiveSection;
  onNavigateSection: (sectionId: string) => void;
  onSwitchView: (view: ActiveSection) => void;
  onOpenFeaturedRsvp: () => void;
  onToggleLocale: (next: Locale) => void;
}

export function TopBar({
  locale,
  activeView,
  onNavigateSection,
  onSwitchView,
  onOpenFeaturedRsvp,
  onToggleLocale,
}: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'events', label: t(locale, 'navEvents') },
    { id: 'directory', label: t(locale, 'navDirectory') },
    { id: 'tracks', label: t(locale, 'navTracks') },
    { id: 'updates', label: t(locale, 'navUpdates') },
  ];

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    onSwitchView('portal');
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean text element wordmark */}
        <button
          type="button"
          onClick={() => {
            onSwitchView('portal');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A73E8]"
        >
          {t(locale, 'brand')}
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="hover:text-[#0F172A] hover:underline underline-offset-4 decoration-[#1A73E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onSwitchView(activeView === 'organizer' ? 'portal' : 'organizer');
            }}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 underline-offset-4 ${
              activeView === 'organizer'
                ? 'text-[#1A73E8] font-semibold underline decoration-[#1A73E8]'
                : 'hover:text-[#0F172A] hover:underline decoration-[#1A73E8]'
            }`}
          >
            {t(locale, 'navOrganizer')}
          </button>
        </nav>

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={
              activeView === 'organizer'
                ? () => onSwitchView('portal')
                : onOpenFeaturedRsvp
            }
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#1A73E8] hover:bg-[#1557B0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A73E8] min-h-[40px]"
          >
            {activeView === 'organizer' ? t(locale, 'ctaBackToPortal') : t(locale, 'ctaJoinNext')}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="text-start px-3 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F1F5F9] rounded-lg cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onSwitchView(activeView === 'organizer' ? 'portal' : 'organizer');
              }}
              className="text-start px-3 py-2.5 text-sm font-medium text-[#1A73E8] hover:bg-[#F1F5F9] rounded-lg cursor-pointer"
            >
              {t(locale, 'navOrganizer')}
            </button>
          </div>
          <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
            <div className="inline-flex items-center p-1 bg-[#F1F5F9] rounded-lg">
              <button
                type="button"
                onClick={() => onToggleLocale('en')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                  locale === 'en' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onToggleLocale('ar')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                  locale === 'ar' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569]'
                }`}
              >
                العربية
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (activeView === 'organizer') {
                  onSwitchView('portal');
                } else {
                  onOpenFeaturedRsvp();
                }
              }}
              className="px-4 py-2 text-xs font-medium text-white bg-[#1A73E8] rounded-lg whitespace-nowrap cursor-pointer"
            >
              {activeView === 'organizer' ? t(locale, 'ctaBackToPortal') : t(locale, 'ctaJoinNext')}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
