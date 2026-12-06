import { CheckCircle2, Clock, MapPin, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { formatDisplayDate, t } from '../i18n.ts';
import type { CommunityEvent, Locale, RsvpRecord } from '../types.ts';

interface EventDrawerProps {
  locale: Locale;
  event: CommunityEvent | null;
  onClose: () => void;
  onRsvpSuccess: (updatedEvent: CommunityEvent, rsvp: RsvpRecord) => void;
}

export function EventDrawer({ locale, event, onClose, onRsvpSuccess }: EventDrawerProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [affiliation, setAffiliation] = useState('');
  const [role, setRole] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedRsvp, setConfirmedRsvp] = useState<RsvpRecord | null>(null);

  if (!event) return null;

  const remaining = Math.max(0, event.capacity - event.registeredCount);
  const occupancyPct = Math.min(100, Math.round((event.registeredCount / event.capacity) * 100));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!fullName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrorMsg(
        locale === 'ar'
          ? 'يرجى إدخال الاسم الكامل وبريد إلكتروني صحيح.'
          : 'Please enter your full name and a valid email address.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/rsvps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event.id,
          fullName: fullName.trim(),
          email: email.trim(),
          affiliation: affiliation.trim(),
          role: role.trim(),
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        rsvp?: RsvpRecord;
        event?: CommunityEvent;
        ticketCode?: string;
      };
      if (!res.ok || !data.rsvp || !data.event) {
        setErrorMsg(
          data.ticketCode
            ? `${data.error} (${data.ticketCode})`
            : data.error || 'Could not confirm registration.',
        );
        return;
      }
      setConfirmedRsvp(data.rsvp);
      onRsvpSuccess(data.event, data.rsvp);
    } catch {
      setErrorMsg(locale === 'ar' ? 'تعذر إرسال التسجيل.' : 'Network error submitting registration.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-event-title"
    >
      <div className="w-full max-w-2xl bg-white h-full overflow-y-auto border-s border-[#E2E8F0] p-6 sm:p-8 space-y-8">
        <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] font-mono-tabular">
              <span>{formatDisplayDate(event.date, locale)}</span>
              <span aria-hidden="true">·</span>
              <span>{event.format}</span>
              <span aria-hidden="true">·</span>
              <span>{event.track}</span>
            </div>
            <h2 id="drawer-event-title" className="font-display text-2xl font-bold text-[#0F172A]">
              {locale === 'ar' ? event.titleAr : event.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t(locale, 'rsvpClose')}
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            {locale === 'ar' ? event.summaryAr : event.summary}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm text-[#0F172A]">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
              <span className="font-mono-tabular">{event.time}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
              <span>{locale === 'ar' ? event.locationAr : event.location}</span>
            </div>
          </div>

          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono-tabular text-[#475569]">
              <span>
                {event.registeredCount} / {event.capacity}
              </span>
              <span className={remaining === 0 ? 'text-[#D93025] font-semibold' : 'text-[#188038] font-semibold'}>
                {remaining === 0
                  ? t(locale, 'seatFull')
                  : `${remaining} ${t(locale, 'seatsRemaining')}`}
              </span>
            </div>
            <div className="w-full h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1A73E8] transition-all"
                style={{ width: `${occupancyPct}%` }}
              />
            </div>
          </div>
        </div>

        {event.agenda.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-[#E2E8F0]">
            <h3 className="font-display text-base font-bold text-[#0F172A]">
              {t(locale, 'agendaHeading')}
            </h3>
            <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-lg">
              {event.agenda.map((item, idx) => (
                <div key={`${item.time}-${idx}`} className="p-3.5 flex items-start gap-4">
                  <span className="text-xs font-mono-tabular font-semibold text-[#1A73E8] shrink-0 pt-0.5">
                    {item.time}
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-[#0F172A]">
                      {locale === 'ar' ? item.titleAr : item.title}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {locale === 'ar' ? item.speakerAr : item.speaker}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-[#E2E8F0] space-y-4">
          <h3 className="font-display text-lg font-bold text-[#0F172A]">
            {t(locale, 'rsvpHeading')}
          </h3>

          {confirmedRsvp ? (
            <div className="p-6 rounded-xl border border-[#188038]/30 bg-[#188038]/5 space-y-4">
              <div className="flex items-center gap-2.5 text-[#188038]">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <span className="font-display font-bold text-base">
                  {t(locale, 'rsvpConfirmedTitle')}
                </span>
              </div>
              <p className="text-sm text-[#475569]">{t(locale, 'rsvpConfirmedBody')}</p>
              <div className="p-4 bg-white border border-[#E2E8F0] rounded-lg flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#64748B]">{t(locale, 'rsvpTicketLabel')}</p>
                  <p className="font-mono-tabular text-lg font-bold text-[#0F172A]">
                    {confirmedRsvp.ticketCode}
                  </p>
                </div>
                <div className="text-end">
                  <p className="text-sm font-medium text-[#0F172A]">{confirmedRsvp.fullName}</p>
                  <p className="text-xs text-[#64748B]">{confirmedRsvp.email}</p>
                </div>
              </div>
            </div>
          ) : remaining === 0 ? (
            <p className="text-sm text-[#D93025] font-medium">{t(locale, 'seatFull')}</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-lg border border-[#D93025]/30 bg-[#D93025]/5 text-xs font-medium text-[#D93025]">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#0F172A]">
                    {t(locale, 'rsvpNameLabel')} *
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#0F172A]">
                    {t(locale, 'rsvpEmailLabel')} *
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#0F172A]">
                    {t(locale, 'rsvpAffiliationLabel')}
                  </span>
                  <input
                    type="text"
                    value={affiliation}
                    onChange={(e) => setAffiliation(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#0F172A]">
                    {t(locale, 'rsvpRoleLabel')}
                  </span>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold text-white bg-[#1A73E8] hover:bg-[#1557B0] disabled:opacity-60 rounded-lg transition-colors cursor-pointer min-h-[44px]"
              >
                {submitting ? t(locale, 'rsvpSubmitting') : t(locale, 'rsvpSubmit')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
