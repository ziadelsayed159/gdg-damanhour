import { useCallback, useEffect, useState } from 'react';
import { DirectorySection } from './components/DirectorySection.tsx';
import { EventDrawer } from './components/EventDrawer.tsx';
import { EventsSection } from './components/EventsSection.tsx';
import { Footer } from './components/Footer.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { OrganizerDashboard } from './components/OrganizerDashboard.tsx';
import { PostsSection } from './components/PostsSection.tsx';
import { TopBar, type ActiveSection } from './components/TopBar.tsx';
import { TracksSection } from './components/TracksSection.tsx';
import { t } from './i18n.ts';
import type { BootstrapPayload, CommunityEvent, Locale } from './types.ts';

export default function App() {
  const [locale, setLocale] = useState<Locale>('en');
  const [activeView, setActiveView] = useState<ActiveSection>('portal');
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CommunityEvent | null>(null);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  const fetchBootstrap = useCallback(async () => {
    setError(false);
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error('Failed to load');
      const payload = (await res.json()) as BootstrapPayload;
      setData(payload);
      setSelectedEvent((prev) =>
        prev ? payload.events.find((e) => e.id === prev.id) ?? null : null,
      );
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBootstrap();
  }, [fetchBootstrap]);

  const scrollToSection = (sectionId: string) => {
    requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const featuredEvent = data?.events.find((e) => e.featured) ?? data?.events[0];

  const handleRsvpSuccess = (updatedEvent: CommunityEvent) => {
    setData((prev) =>
      prev
        ? {
            ...prev,
            events: prev.events.map((e) => (e.id === updatedEvent.id ? updatedEvent : e)),
          }
        : prev,
    );
    setSelectedEvent(updatedEvent);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#0F172A]">
      <TopBar
        locale={locale}
        activeView={activeView}
        onNavigateSection={scrollToSection}
        onSwitchView={setActiveView}
        onOpenFeaturedRsvp={() => {
          if (featuredEvent) setSelectedEvent(featuredEvent);
        }}
        onToggleLocale={setLocale}
      />

      <main className="flex-1">
        {loading ? (
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-20 space-y-6">
            <div className="h-10 w-2/3 bg-[#E2E8F0]/60 rounded-lg animate-pulse" />
            <div className="h-5 w-1/2 bg-[#E2E8F0]/50 rounded-lg animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="h-64 bg-[#E2E8F0]/40 rounded-xl animate-pulse" />
              <div className="h-64 bg-[#E2E8F0]/40 rounded-xl animate-pulse" />
            </div>
            <p className="text-sm text-[#475569]">{t(locale, 'loadingText')}</p>
          </div>
        ) : error || !data ? (
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-24 text-center space-y-4">
            <p className="text-base font-medium text-[#0F172A]">{t(locale, 'errorLoadText')}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                void fetchBootstrap();
              }}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1A73E8] hover:bg-[#1557B0] rounded-lg cursor-pointer"
            >
              {t(locale, 'retryBtn')}
            </button>
          </div>
        ) : activeView === 'organizer' ? (
          <OrganizerDashboard
            locale={locale}
            events={data.events}
            posts={data.posts}
            authToken={authToken}
            onSetAuthToken={setAuthToken}
            onToggleLocale={setLocale}
            onDataMutated={fetchBootstrap}
          />
        ) : (
          <>
            <HeroSection
              locale={locale}
              featuredEvent={featuredEvent}
              onToggleLocale={setLocale}
              onReserveFeatured={() => {
                if (featuredEvent) setSelectedEvent(featuredEvent);
              }}
              onBrowseCalendar={() => scrollToSection('events')}
            />

            <EventsSection
              locale={locale}
              events={data.events}
              onSelectEvent={(ev) => setSelectedEvent(ev)}
            />

            <DirectorySection locale={locale} members={data.directory} />

            <TracksSection locale={locale} tracks={data.tracks} />

            <PostsSection locale={locale} posts={data.posts} />
          </>
        )}
      </main>

      <Footer
        locale={locale}
        onToggleLocale={setLocale}
        onOpenOrganizer={() => {
          setActiveView('organizer');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <EventDrawer
        key={selectedEvent?.id ?? 'closed'}
        locale={locale}
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onRsvpSuccess={handleRsvpSuccess}
      />
    </div>
  );
}
