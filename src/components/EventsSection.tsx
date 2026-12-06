import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, List, MapPin, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatDisplayDate, t } from '../i18n.ts';
import type { CommunityEvent, Locale, TechTrackId } from '../types.ts';

interface EventsSectionProps {
  locale: Locale;
  events: CommunityEvent[];
  onSelectEvent: (event: CommunityEvent) => void;
}

const TRACK_OPTIONS: Array<'All' | TechTrackId> = ['All', 'AI', 'Web', 'Cloud', 'Android', 'Flutter'];

export function EventsSection({ locale, events, onSelectEvent }: EventsSectionProps) {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [statusFilter, setStatusFilter] = useState<'upcoming' | 'past' | 'all'>('all');
  const [trackFilter, setTrackFilter] = useState<'All' | TechTrackId>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [calendarCursor, setCalendarCursor] = useState(() => new Date(Date.UTC(2026, 11, 1)));
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const todayIso = '2026-12-06';

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...events]
      .filter((ev) => {
        if (statusFilter === 'upcoming' && ev.date < todayIso) return false;
        if (statusFilter === 'past' && ev.date >= todayIso) return false;
        if (trackFilter !== 'All' && ev.track !== trackFilter) return false;
        if (!q) return true;
        return (
          ev.title.toLowerCase().includes(q) ||
          ev.titleAr.toLowerCase().includes(q) ||
          ev.location.toLowerCase().includes(q) ||
          ev.locationAr.toLowerCase().includes(q) ||
          ev.speakers.some((s) => s.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [events, statusFilter, trackFilter, searchQuery]);

  const calendarDays = useMemo(() => {
    const year = calendarCursor.getUTCFullYear();
    const month = calendarCursor.getUTCMonth();
    const firstDay = new Date(Date.UTC(year, month, 1));
    const startWeekday = firstDay.getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

    const cells: Array<{ day: number | null; iso: string | null; items: CommunityEvent[] }> = [];
    for (let i = 0; i < startWeekday; i += 1) {
      cells.push({ day: null, iso: null, items: [] });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const items = filteredEvents.filter((ev) => ev.date === iso);
      cells.push({ day: d, iso, items });
    }
    return cells;
  }, [calendarCursor, filteredEvents]);

  const monthTitle = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(calendarCursor);

  const weekdayLabels =
    locale === 'ar'
      ? ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const shiftMonth = (delta: number) => {
    setCalendarCursor(
      (prev) => new Date(Date.UTC(prev.getUTCFullYear(), prev.getUTCMonth() + delta, 1)),
    );
  };

  const getSeatStatus = (ev: CommunityEvent) => {
    const left = Math.max(0, ev.capacity - ev.registeredCount);
    if (left === 0) return { label: t(locale, 'seatFull'), colorClass: 'text-[#D93025]' };
    if (left <= 20) return { label: `${left} ${t(locale, 'seatsRemaining')}`, colorClass: 'text-[#E37400]' };
    return { label: `${left} ${t(locale, 'seatsRemaining')}`, colorClass: 'text-[#188038]' };
  };

  return (
    <section id="events" className="py-16 border-b border-[#E2E8F0]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              {t(locale, 'eventsHeading')}
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">{t(locale, 'eventsSubheading')}</p>
          </div>

          <div className="inline-flex items-center p-1 bg-[#F1F5F9] rounded-lg self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'list' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(locale, 'viewList')}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'calendar'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(locale, 'viewCalendar')}</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center p-1 bg-[#F1F5F9] rounded-lg">
              {(['all', 'upcoming', 'past'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    statusFilter === status
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {status === 'all'
                    ? t(locale, 'filterAll')
                    : status === 'upcoming'
                      ? t(locale, 'filterUpcoming')
                      : t(locale, 'filterPast')}
                </button>
              ))}
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg">
              {TRACK_OPTIONS.map((track) => (
                <button
                  key={track}
                  type="button"
                  onClick={() => setTrackFilter(track)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    trackFilter === track
                      ? 'bg-white text-[#1A73E8] shadow-sm'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {track === 'All' ? t(locale, 'filterAll') : track}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-[#64748B] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(locale, 'searchEventsPlaceholder')}
              className="w-full ps-9 pe-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:border-[#1A73E8]"
            />
          </div>
        </div>

        {viewMode === 'list' ? (
          filteredEvents.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center space-y-3">
              <p className="text-sm text-[#475569]">{t(locale, 'noEventsMatch')}</p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setTrackFilter('All');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-xs font-medium text-[#1A73E8] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors cursor-pointer"
              >
                {t(locale, 'resetFilters')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredEvents.map((ev, index) => {
                const seat = getSeatStatus(ev);
                const isFirstFeatured = index === 0 && ev.featured;
                const hasImg = Boolean(ev.imageUrl) && !failedImages[ev.id];

                return (
                  <article
                    key={ev.id}
                    className={`bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col justify-between transition-colors hover:border-[#CBD5E1] ${
                      isFirstFeatured ? 'lg:col-span-2 lg:grid lg:grid-cols-12' : ''
                    }`}
                  >
                    {hasImg && (
                      <div
                        className={`bg-[#F1F5F9] overflow-hidden ${
                          isFirstFeatured ? 'lg:col-span-5 h-56 lg:h-full' : 'h-48'
                        }`}
                      >
                        <img
                          src={ev.imageUrl}
                          alt={locale === 'ar' ? ev.titleAr : ev.title}
                          referrerPolicy="no-referrer"
                          onError={() => setFailedImages((prev) => ({ ...prev, [ev.id]: true }))}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div
                      className={`p-6 flex flex-col justify-between space-y-5 ${
                        isFirstFeatured ? (hasImg ? 'lg:col-span-7' : 'lg:col-span-12') : ''
                      }`}
                    >
                      <div className="space-y-3">
                        {/* Clean unboxed inline metadata — Zero pills */}
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] font-mono-tabular">
                          <span>{formatDisplayDate(ev.date, locale)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{ev.format}</span>
                          <span aria-hidden="true">·</span>
                          <span>{ev.track}</span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-semibold ${seat.colorClass}`}>{seat.label}</span>
                        </div>

                        <h3 className="font-display text-xl font-bold text-[#0F172A] leading-snug">
                          {locale === 'ar' ? ev.titleAr : ev.title}
                        </h3>

                        <p className="text-sm text-[#475569] leading-relaxed line-clamp-3">
                          {locale === 'ar' ? ev.summaryAr : ev.summary}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-xs text-[#475569] min-w-0">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
                          <span className="truncate">
                            {locale === 'ar' ? ev.locationAr : ev.location}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectEvent(ev)}
                          className="px-4 py-2 text-xs font-semibold text-white bg-[#1A73E8] hover:bg-[#1557B0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
                        >
                          {t(locale, 'viewDetailsRsvp')}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        ) : (
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-4">
              <h3 className="font-display text-lg font-bold text-[#0F172A]">{monthTitle}</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#0F172A] border border-[#E2E8F0] rounded-lg hover:bg-[#F1F5F9] cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t(locale, 'calendarPrev')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#0F172A] border border-[#E2E8F0] rounded-lg hover:bg-[#F1F5F9] cursor-pointer"
                >
                  <span>{t(locale, 'calendarNext')}</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 border-b border-[#E2E8F0] bg-[#FAFAFA]">
              {weekdayLabels.map((day) => (
                <div
                  key={day}
                  className="px-3 py-2.5 text-xs font-semibold text-[#475569] text-center border-e last:border-e-0 border-[#E2E8F0]"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7">
              {calendarDays.map((cell, idx) => (
                <div
                  key={cell.iso ?? `empty-${idx}`}
                  className="min-h-[108px] p-2.5 border-b border-e border-[#E2E8F0] bg-white flex flex-col gap-1.5"
                >
                  {cell.day !== null && (
                    <span className="text-xs font-mono-tabular font-medium text-[#64748B]">
                      {cell.day}
                    </span>
                  )}
                  {cell.items.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => onSelectEvent(ev)}
                      className="text-start p-1.5 rounded-md bg-[#1A73E8]/10 hover:bg-[#1A73E8]/15 text-[#1557B0] text-xs font-medium leading-tight transition-colors cursor-pointer"
                    >
                      <span className="block truncate">{locale === 'ar' ? ev.titleAr : ev.title}</span>
                      <span className="block text-[11px] text-[#475569] font-mono-tabular mt-0.5">
                        {ev.track}
                      </span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
