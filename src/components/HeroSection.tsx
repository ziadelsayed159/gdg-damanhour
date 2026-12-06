import { ArrowDownRight, ArrowUpLeft, Globe, Code2 } from 'lucide-react';
import { useState } from 'react';
import { t } from '../i18n.ts';
import type { CommunityEvent, Locale } from '../types.ts';

interface HeroSectionProps {
  locale: Locale;
  featuredEvent: CommunityEvent | undefined;
  onToggleLocale: (next: Locale) => void;
  onReserveFeatured: () => void;
  onBrowseCalendar: () => void;
}

export function HeroSection({
  locale,
  featuredEvent,
  onToggleLocale,
  onReserveFeatured,
  onBrowseCalendar,
}: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const stats = [
    { value: t(locale, 'statBuildersValue'), label: t(locale, 'statBuildersLabel') },
    { value: t(locale, 'statEventsValue'), label: t(locale, 'statEventsLabel') },
    { value: t(locale, 'statTracksValue'), label: t(locale, 'statTracksLabel') },
    { value: t(locale, 'statOpenSourceValue'), label: t(locale, 'statOpenSourceLabel') },
  ];

  return (
    <section className="border-b border-[#E2E8F0] bg-white">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-12 sm:pb-16">
        {/* Utility Strip: Regional Marker + Bilingual RTL Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#E2E8F0]">
          <p className="text-xs sm:text-sm text-[#475569] font-medium">
            {t(locale, 'regionMarker')}
          </p>

          <div className="flex items-center gap-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] transition-colors whitespace-nowrap"
            >
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(locale, 'heroGithubLink')}</span>
            </a>

            <div
              role="group"
              aria-label="Language switch"
              className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg"
            >
              <Globe className="w-3.5 h-3.5 text-[#475569] mx-1.5" aria-hidden="true" />
              <button
                type="button"
                onClick={() => onToggleLocale('en')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  locale === 'en'
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onToggleLocale('ar')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  locale === 'ar'
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                العربية
              </button>
            </div>
          </div>
        </div>

        {/* 2-Column Matched Hero Split */}
        <div className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <h1
                className="font-display font-bold tracking-tight text-[#0F172A] leading-[1.12]"
                style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.25rem)', textWrap: 'balance' }}
              >
                {t(locale, 'heroHeadline')}
              </h1>
              <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-xl">
                {t(locale, 'heroSubhead')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onReserveFeatured}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1A73E8] hover:bg-[#1557B0] rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[44px]"
              >
                <span>{t(locale, 'heroPrimaryCta')}</span>
                {locale === 'ar' ? (
                  <ArrowUpLeft className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={onBrowseCalendar}
                className="inline-flex items-center px-5 py-3 text-sm font-medium text-[#0F172A] bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[44px]"
              >
                {t(locale, 'heroSecondaryCta')}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] lg:min-h-[360px] rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F1F5F9]">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/hero_community_event_1796557626883.jpg"
                  alt={
                    locale === 'ar'
                      ? 'مطورون وطلاب يشاركون في لقاء مجتمع GDG دمنهور'
                      : 'Developers collaborating at a GDG Damanhour community meetup'
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F1F5F9] to-[#E2E8F0]">
                  <span className="font-display text-xl font-semibold text-[#0F172A]">
                    {t(locale, 'brand')}
                  </span>
                  <span className="text-sm text-[#475569] mt-1">{t(locale, 'heroCaptionTitle')}</span>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white">
                <p className="font-display text-base sm:text-lg font-semibold">
                  {featuredEvent
                    ? locale === 'ar'
                      ? featuredEvent.titleAr
                      : featuredEvent.title
                    : t(locale, 'heroCaptionTitle')}
                </p>
                <p className="text-xs sm:text-sm text-white/85 mt-0.5 font-mono-tabular">
                  {featuredEvent
                    ? `${featuredEvent.date} · ${locale === 'ar' ? featuredEvent.locationAr : featuredEvent.location}`
                    : t(locale, 'heroCaptionMeta')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Proof Strip */}
        <div className="mt-10 pt-8 border-t border-[#E2E8F0] grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div key={stat.label} className="space-y-1">
              <p className="font-display font-mono-tabular text-2xl sm:text-3xl font-bold text-[#0F172A]">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm text-[#475569]">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
