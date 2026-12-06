import { CalendarPlus, Download, FilePlus2, Lock, LogOut, Pencil, Trash2, Users } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { formatDisplayDate, t } from '../i18n.ts';
import type {
  AuthStatus,
  CommunityEvent,
  CommunityPost,
  EventFormat,
  Locale,
  RsvpRecord,
  TechTrackId,
} from '../types.ts';

interface OrganizerDashboardProps {
  locale: Locale;
  events: CommunityEvent[];
  posts: CommunityPost[];
  authToken: string | null;
  onSetAuthToken: (token: string | null) => void;
  onToggleLocale: (next: Locale) => void;
  onDataMutated: () => Promise<void>;
}

type OrgTab = 'events' | 'posts' | 'rsvps';

export function OrganizerDashboard({
  locale,
  events,
  posts,
  authToken,
  onSetAuthToken,
  onToggleLocale,
  onDataMutated,
}: OrganizerDashboardProps) {
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<OrgTab>('events');
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [rsvpFilterEventId, setRsvpFilterEventId] = useState<string>('');
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  // Event create/edit form state
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [evTitle, setEvTitle] = useState('');
  const [evTitleAr, setEvTitleAr] = useState('');
  const [evSummary, setEvSummary] = useState('');
  const [evSummaryAr, setEvSummaryAr] = useState('');
  const [evDate, setEvDate] = useState('2027-02-06');
  const [evTime, setEvTime] = useState('14:00 - 17:00');
  const [evLocation, setEvLocation] = useState('');
  const [evLocationAr, setEvLocationAr] = useState('');
  const [evTrack, setEvTrack] = useState<TechTrackId>('Web');
  const [evFormat, setEvFormat] = useState<EventFormat>('Workshop');
  const [evCapacity, setEvCapacity] = useState('60');
  const [evSpeakers, setEvSpeakers] = useState('');

  // Post create form state
  const [postTitle, setPostTitle] = useState('');
  const [postTitleAr, setPostTitleAr] = useState('');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postExcerptAr, setPostExcerptAr] = useState('');
  const [postCategory, setPostCategory] = useState<CommunityPost['category']>('Announcement');

  const loadAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status');
      if (res.ok) {
        setAuthStatus((await res.json()) as AuthStatus);
      }
    } catch {
      // Ignore transient error
    }
  }, []);

  useEffect(() => {
    void loadAuthStatus();
  }, [loadAuthStatus]);

  const loadRsvps = useCallback(async () => {
    if (!authToken) return;
    setRsvpLoading(true);
    try {
      const url = rsvpFilterEventId
        ? `/api/rsvps?eventId=${encodeURIComponent(rsvpFilterEventId)}`
        : '/api/rsvps';
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        onSetAuthToken(null);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as { rsvps: RsvpRecord[] };
        setRsvps(data.rsvps);
      }
    } finally {
      setRsvpLoading(false);
    }
  }, [authToken, rsvpFilterEventId, onSetAuthToken]);

  useEffect(() => {
    if (authToken && activeTab === 'rsvps') {
      void loadRsvps();
    }
  }, [authToken, activeTab, loadRsvps]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint = authStatus?.mode === 'claim_required' ? '/api/auth/claim' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPasscodeInput('');
      onSetAuthToken(data.token);
      await loadAuthStatus();
    } catch {
      setAuthError('Network error verifying passcode.');
    } finally {
      setAuthLoading(false);
    }
  };

  const resetEventForm = () => {
    setEditingEventId(null);
    setEvTitle('');
    setEvTitleAr('');
    setEvSummary('');
    setEvSummaryAr('');
    setEvDate('2027-02-06');
    setEvTime('14:00 - 17:00');
    setEvLocation('');
    setEvLocationAr('');
    setEvTrack('Web');
    setEvFormat('Workshop');
    setEvCapacity('60');
    setEvSpeakers('');
  };

  const startEditEvent = (ev: CommunityEvent) => {
    setEditingEventId(ev.id);
    setEvTitle(ev.title);
    setEvTitleAr(ev.titleAr);
    setEvSummary(ev.summary);
    setEvSummaryAr(ev.summaryAr);
    setEvDate(ev.date);
    setEvTime(ev.time);
    setEvLocation(ev.location);
    setEvLocationAr(ev.locationAr);
    setEvTrack(ev.track);
    setEvFormat(ev.format);
    setEvCapacity(String(ev.capacity));
    setEvSpeakers(ev.speakers.join(', '));
  };

  const handleEventSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setFeedbackMsg('');

    const payload = {
      title: evTitle,
      titleAr: evTitleAr,
      summary: evSummary,
      summaryAr: evSummaryAr,
      date: evDate,
      time: evTime,
      location: evLocation,
      locationAr: evLocationAr,
      track: evTrack,
      format: evFormat,
      capacity: Number(evCapacity),
      speakers: evSpeakers
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const url = editingEventId ? `/api/events/${encodeURIComponent(editingEventId)}` : '/api/events';
    const method = editingEventId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(payload),
    });

    if (res.status === 401) {
      onSetAuthToken(null);
      return;
    }

    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setFeedbackMsg(data.error || 'Could not save event.');
      return;
    }

    resetEventForm();
    setFeedbackMsg(
      editingEventId
        ? locale === 'ar'
          ? 'تم تحديث الفعالية بنجاح.'
          : 'Event updated.'
        : locale === 'ar'
          ? 'تم نشر الفعالية بنجاح.'
          : 'Event published.',
    );
    await onDataMutated();
  };

  const handleDeleteEvent = async (id: string) => {
    if (!authToken) return;
    const res = await fetch(`/api/events/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.status === 401) {
      onSetAuthToken(null);
      return;
    }
    if (res.ok) {
      await onDataMutated();
    }
  };

  const handlePostSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setFeedbackMsg('');

    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        title: postTitle,
        titleAr: postTitleAr,
        excerpt: postExcerpt,
        excerptAr: postExcerptAr,
        category: postCategory,
      }),
    });

    if (res.status === 401) {
      onSetAuthToken(null);
      return;
    }

    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setFeedbackMsg(data.error || 'Could not publish update.');
      return;
    }

    setPostTitle('');
    setPostTitleAr('');
    setPostExcerpt('');
    setPostExcerptAr('');
    setFeedbackMsg(locale === 'ar' ? 'تم نشر التحديث المجتمعي.' : 'Community update published.');
    await onDataMutated();
  };

  const handleDeletePost = async (id: string) => {
    if (!authToken) return;
    const res = await fetch(`/api/posts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.status === 401) {
      onSetAuthToken(null);
      return;
    }
    if (res.ok) {
      await onDataMutated();
    }
  };

  const handleExportCsv = async () => {
    if (!authToken) return;
    const url = rsvpFilterEventId
      ? `/api/rsvps/export?eventId=${encodeURIComponent(rsvpFilterEventId)}`
      : '/api/rsvps/export';
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = 'gdg-damanhour-rsvps.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  };

  if (!authToken) {
    const isClaim = authStatus?.mode === 'claim_required';
    return (
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-md mx-auto bg-white border border-[#E2E8F0] rounded-xl p-8 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="w-10 h-10 rounded-lg bg-[#F1F5F9] flex items-center justify-center text-[#1A73E8]">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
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

          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-[#0F172A]">
              {isClaim ? t(locale, 'orgClaimTitle') : t(locale, 'orgLoginTitle')}
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              {isClaim ? t(locale, 'orgClaimBody') : t(locale, 'orgLoginBody')}
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-lg border border-[#D93025]/30 bg-[#D93025]/5 text-xs font-medium text-[#D93025]">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <input
              type="password"
              required
              minLength={isClaim ? 6 : 1}
              value={passcodeInput}
              onChange={(e) => setPasscodeInput(e.target.value)}
              placeholder={t(locale, 'orgLoginPlaceholder')}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
            />
            <button
              type="submit"
              disabled={authLoading}
              className="w-full px-5 py-2.5 text-sm font-semibold text-white bg-[#1A73E8] hover:bg-[#1557B0] disabled:opacity-60 rounded-lg transition-colors cursor-pointer min-h-[44px]"
            >
              {isClaim ? t(locale, 'orgClaimButton') : t(locale, 'orgLoginButton')}
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation (260px desktop proportion) */}
        <aside className="lg:col-span-3 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-6">
          <div className="space-y-1 pb-4 border-b border-[#E2E8F0]">
            <h1 className="font-display text-lg font-bold text-[#0F172A]">
              {t(locale, 'organizerTitle')}
            </h1>
            <p className="text-xs text-[#475569]">{t(locale, 'organizerSubtitle')}</p>
          </div>

          <nav className="space-y-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('events')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === 'events'
                  ? 'bg-[#1A73E8]/10 text-[#1A73E8]'
                  : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
              }`}
            >
              <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t(locale, 'orgTabEvents')}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('posts')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === 'posts'
                  ? 'bg-[#1A73E8]/10 text-[#1A73E8]'
                  : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
              }`}
            >
              <FilePlus2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t(locale, 'orgTabPosts')}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('rsvps')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === 'rsvps'
                  ? 'bg-[#1A73E8]/10 text-[#1A73E8]'
                  : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t(locale, 'orgTabRsvps')}</span>
            </button>
          </nav>

          <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
            <div className="inline-flex items-center p-1 bg-[#F1F5F9] rounded-lg w-full">
              <button
                type="button"
                onClick={() => onToggleLocale('en')}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  locale === 'en' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onToggleLocale('ar')}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  locale === 'ar' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569]'
                }`}
              >
                العربية
              </button>
            </div>

            <button
              type="button"
              onClick={() => onSetAuthToken(null)}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#475569] hover:text-[#D93025] border border-[#E2E8F0] rounded-lg cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(locale, 'orgSignOut')}</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace Panel */}
        <div className="lg:col-span-9 space-y-6">
          {feedbackMsg && (
            <div className="px-4 py-3 rounded-lg border border-[#188038]/30 bg-[#188038]/5 text-xs font-medium text-[#188038]">
              {feedbackMsg}
            </div>
          )}

          {activeTab === 'events' && (
            <div className="space-y-6">
              <form
                onSubmit={handleEventSubmit}
                className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-lg font-bold text-[#0F172A]">
                    {editingEventId ? t(locale, 'orgEdit') : t(locale, 'orgCreateEvent')}
                  </h2>
                  {editingEventId && (
                    <button
                      type="button"
                      onClick={resetEventForm}
                      className="text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
                    >
                      {t(locale, 'orgCancel')}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={evTitle}
                    onChange={(e) => setEvTitle(e.target.value)}
                    placeholder="Event title (English)"
                    className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                  <input
                    type="text"
                    value={evTitleAr}
                    onChange={(e) => setEvTitleAr(e.target.value)}
                    placeholder="عنوان الفعالية (العربية)"
                    dir="rtl"
                    className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                  <textarea
                    required
                    rows={2}
                    value={evSummary}
                    onChange={(e) => setEvSummary(e.target.value)}
                    placeholder="Summary (English)"
                    className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                  <textarea
                    rows={2}
                    value={evSummaryAr}
                    onChange={(e) => setEvSummaryAr(e.target.value)}
                    placeholder="ملخص الفعالية (العربية)"
                    dir="rtl"
                    className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                  <input
                    type="date"
                    required
                    value={evDate}
                    onChange={(e) => setEvDate(e.target.value)}
                    className="px-3 py-2 text-sm font-mono-tabular border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                  <input
                    type="text"
                    value={evTime}
                    onChange={(e) => setEvTime(e.target.value)}
                    placeholder="14:00 - 17:00"
                    className="px-3 py-2 text-sm font-mono-tabular border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                  <input
                    type="text"
                    required
                    value={evLocation}
                    onChange={(e) => setEvLocation(e.target.value)}
                    placeholder="Venue (English)"
                    className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                  <input
                    type="text"
                    value={evLocationAr}
                    onChange={(e) => setEvLocationAr(e.target.value)}
                    placeholder="مكان الفعالية (العربية)"
                    dir="rtl"
                    className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                  <select
                    value={evTrack}
                    onChange={(e) => setEvTrack(e.target.value as TechTrackId)}
                    className="px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  >
                    {(['Web', 'AI', 'Cloud', 'Android', 'Flutter'] as const).map((tr) => (
                      <option key={tr} value={tr}>
                        {tr}
                      </option>
                    ))}
                  </select>
                  <select
                    value={evFormat}
                    onChange={(e) => setEvFormat(e.target.value as EventFormat)}
                    className="px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  >
                    {(['Workshop', 'Meetup', 'DevFest', 'Study Jam'] as const).map((fmt) => (
                      <option key={fmt} value={fmt}>
                        {fmt}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={5}
                    max={5000}
                    required
                    value={evCapacity}
                    onChange={(e) => setEvCapacity(e.target.value)}
                    placeholder="Capacity"
                    className="px-3 py-2 text-sm font-mono-tabular border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                  <input
                    type="text"
                    value={evSpeakers}
                    onChange={(e) => setEvSpeakers(e.target.value)}
                    placeholder="Speakers (comma separated)"
                    className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#1A73E8] hover:bg-[#1557B0] rounded-lg cursor-pointer"
                >
                  {editingEventId ? t(locale, 'orgSaveChanges') : t(locale, 'orgCreateEvent')}
                </button>
              </form>

              {/* High-Density Event Table */}
              <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
                <table className="w-full text-start border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#FAFAFA] text-xs font-semibold text-[#475569]">
                      <th className="py-3 px-4 text-start">Event</th>
                      <th className="py-3 px-4 text-start">Date</th>
                      <th className="py-3 px-4 text-start">Track</th>
                      <th className="py-3 px-4 text-end">Seats</th>
                      <th className="py-3 px-4 text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-sm">
                    {events.map((ev) => (
                      <tr key={ev.id} className="hover:bg-[#FAFAFA]">
                        <td className="py-3 px-4 font-medium text-[#0F172A]">
                          {locale === 'ar' ? ev.titleAr : ev.title}
                        </td>
                        <td className="py-3 px-4 font-mono-tabular text-xs text-[#475569] whitespace-nowrap">
                          {formatDisplayDate(ev.date, locale)}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#475569]">{ev.track}</td>
                        <td className="py-3 px-4 text-end font-mono-tabular text-xs text-[#0F172A]">
                          {ev.registeredCount} / {ev.capacity}
                        </td>
                        <td className="py-3 px-4 text-end whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditEvent(ev)}
                              aria-label={t(locale, 'orgEdit')}
                              className="p-1.5 text-[#475569] hover:text-[#1A73E8] cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteEvent(ev.id)}
                              aria-label={t(locale, 'orgDelete')}
                              className="p-1.5 text-[#475569] hover:text-[#D93025] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'posts' && (
            <div className="space-y-6">
              <form
                onSubmit={handlePostSubmit}
                className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  {t(locale, 'orgCreatePost')}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder="Headline (English)"
                    className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                  <input
                    type="text"
                    value={postTitleAr}
                    onChange={(e) => setPostTitleAr(e.target.value)}
                    placeholder="العنوان (العربية)"
                    dir="rtl"
                    className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                  <textarea
                    required
                    rows={3}
                    value={postExcerpt}
                    onChange={(e) => setPostExcerpt(e.target.value)}
                    placeholder="Announcement body (English)"
                    className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                  <textarea
                    rows={3}
                    value={postExcerptAr}
                    onChange={(e) => setPostExcerptAr(e.target.value)}
                    placeholder="نص الخبر (العربية)"
                    dir="rtl"
                    className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <select
                    value={postCategory}
                    onChange={(e) =>
                      setPostCategory(e.target.value as CommunityPost['category'])
                    }
                    className="px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  >
                    <option value="Announcement">Announcement</option>
                    <option value="Recap">Recap</option>
                    <option value="Call for Speakers">Call for Speakers</option>
                  </select>

                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-[#1A73E8] hover:bg-[#1557B0] rounded-lg cursor-pointer"
                  >
                    {t(locale, 'orgCreatePost')}
                  </button>
                </div>
              </form>

              <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
                {posts.map((post) => (
                  <div
                    key={post.id}
                    className="p-4 flex items-center justify-between gap-4 hover:bg-[#FAFAFA]"
                  >
                    <div className="space-y-1">
                      <p className="font-medium text-sm text-[#0F172A]">
                        {locale === 'ar' ? post.titleAr : post.title}
                      </p>
                      <p className="text-xs font-mono-tabular text-[#64748B]">
                        {post.category} · {formatDisplayDate(post.publishedAt, locale)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post.id)}
                      aria-label={t(locale, 'orgDelete')}
                      className="p-2 text-[#475569] hover:text-[#D93025] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'rsvps' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                <select
                  value={rsvpFilterEventId}
                  onChange={(e) => setRsvpFilterEventId(e.target.value)}
                  className="px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                >
                  <option value="">{t(locale, 'filterAll')}</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {locale === 'ar' ? ev.titleAr : ev.title}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t(locale, 'orgExportCsv')}</span>
                </button>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
                {rsvpLoading ? (
                  <div className="p-8 text-center text-sm text-[#475569]">
                    {t(locale, 'loadingText')}
                  </div>
                ) : rsvps.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#475569]">
                    No attendee registrations found for this filter.
                  </div>
                ) : (
                  <table className="w-full text-start border-collapse">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] bg-[#FAFAFA] text-xs font-semibold text-[#475569]">
                        <th className="py-3 px-4 text-start">Pass Code</th>
                        <th className="py-3 px-4 text-start">Attendee</th>
                        <th className="py-3 px-4 text-start">Email</th>
                        <th className="py-3 px-4 text-start">Affiliation</th>
                        <th className="py-3 px-4 text-start">Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] text-sm">
                      {rsvps.map((r) => (
                        <tr key={r.id} className="hover:bg-[#FAFAFA]">
                          <td className="py-3 px-4 font-mono-tabular text-xs font-semibold text-[#1A73E8] whitespace-nowrap">
                            {r.ticketCode}
                          </td>
                          <td className="py-3 px-4 font-medium text-[#0F172A]">{r.fullName}</td>
                          <td className="py-3 px-4 text-xs text-[#475569]">{r.email}</td>
                          <td className="py-3 px-4 text-xs text-[#475569]">{r.affiliation}</td>
                          <td className="py-3 px-4 text-xs text-[#475569]">{r.role}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
