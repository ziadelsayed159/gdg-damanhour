import { t } from '../i18n.ts';
import type { Locale } from '../types.ts';

interface FooterProps {
  locale: Locale;
  onToggleLocale: (next: Locale) => void;
  onOpenOrganizer: () => void;
}

export function Footer({ locale, onToggleLocale, onOpenOrganizer }: FooterProps) {
  return (
    <footer className="bg-[#FAFAFA] py-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="font-display text-base font-bold text-[#0F172A]">{t(locale, 'brand')}</p>
          <p className="text-xs sm:text-sm text-[#475569]">{t(locale, 'footerTagline')}</p>
          <p className="text-xs text-[#64748B]">{t(locale, 'footerLicense')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onOpenOrganizer}
            className="text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
          >
            {t(locale, 'navOrganizer')}
          </button>

          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-[#475569] hover:text-[#0F172A]"
          >
            GitHub
          </a>

          <div className="inline-flex items-center p-1 bg-[#F1F5F9] rounded-lg">
            <button
              type="button"
              onClick={() => onToggleLocale('en')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                locale === 'en' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onToggleLocale('ar')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                locale === 'ar' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569]'
              }`}
            >
              العربية
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
