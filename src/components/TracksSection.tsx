import { ArrowUpRight, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { t } from '../i18n.ts';
import type { Locale, TechTrack, TechTrackId } from '../types.ts';

interface TracksSectionProps {
  locale: Locale;
  tracks: TechTrack[];
}

const STORAGE_KEY = 'gdg_damanhour_completed_resources';

export function TracksSection({ locale, tracks }: TracksSectionProps) {
  const [selectedTrackId, setSelectedTrackId] = useState<TechTrackId>(tracks[0]?.id ?? 'Web');
  const [levelFilter, setLevelFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (tracks.length > 0 && !tracks.some((tr) => tr.id === selectedTrackId)) {
      setSelectedTrackId(tracks[0].id);
    }
  }, [tracks, selectedTrackId]);

  const activeTrack = tracks.find((tr) => tr.id === selectedTrackId) || tracks[0];

  const toggleCompleted = (id: string) => {
    setCompletedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues
      }
      return next;
    });
  };

  if (!activeTrack) return null;

  const visibleResources = activeTrack.resources.filter(
    (res) => levelFilter === 'All' || res.level === levelFilter,
  );

  return (
    <section id="tracks" className="py-16 border-b border-[#E2E8F0]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            {t(locale, 'tracksHeading')}
          </h2>
          <p className="text-sm sm:text-base text-[#475569]">{t(locale, 'tracksSubheading')}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Editorial Numbered Track Selector */}
          <div className="lg:col-span-5 divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl bg-white overflow-hidden">
            {tracks.map((track, idx) => {
              const isSelected = track.id === activeTrack.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setSelectedTrackId(track.id)}
                  className={`w-full text-start p-5 transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                    isSelected ? 'bg-[#F1F5F9]' : 'bg-white hover:bg-[#FAFAFA]'
                  }`}
                >
                  <div className="space-y-1">
                    <p className="font-display text-base font-bold text-[#0F172A]">
                      {String(idx + 1).padStart(2, '0')}. {locale === 'ar' ? track.nameAr : track.name}
                    </p>
                    <p className="text-xs sm:text-sm text-[#475569]">
                      {locale === 'ar' ? track.descriptionAr : track.description}
                    </p>
                  </div>
                  <span className="text-xs font-mono-tabular text-[#475569] shrink-0 pt-1">
                    {track.resources.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Resource Library Panel */}
          <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
              <div>
                <h3 className="font-display text-xl font-bold text-[#0F172A]">
                  {locale === 'ar' ? activeTrack.nameAr : activeTrack.name}
                </h3>
                <p className="text-xs text-[#475569] mt-0.5">
                  {locale === 'ar' ? activeTrack.leadNameAr : activeTrack.leadName} ·{' '}
                  {activeTrack.id}
                </p>
              </div>

              <div className="inline-flex items-center p-1 bg-[#F1F5F9] rounded-lg">
                {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      levelFilter === lvl
                        ? 'bg-white text-[#0F172A] shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {lvl === 'All'
                      ? t(locale, 'difficultyAll')
                      : lvl === 'Beginner'
                        ? t(locale, 'difficultyBeginner')
                        : lvl === 'Intermediate'
                          ? t(locale, 'difficultyIntermediate')
                          : t(locale, 'difficultyAdvanced')}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {visibleResources.map((res) => {
                const isDone = completedIds.includes(res.id);
                return (
                  <div
                    key={res.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="font-display text-sm sm:text-base font-semibold text-[#0F172A]">
                        {locale === 'ar' ? res.titleAr : res.title}
                      </p>
                      <p className="text-xs text-[#475569] font-mono-tabular">
                        {res.type} · {res.level} · {res.duration}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleCompleted(res.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                          isDone
                            ? 'border-[#188038]/30 bg-[#188038]/10 text-[#188038]'
                            : 'border-[#E2E8F0] bg-white text-[#475569] hover:text-[#0F172A]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isDone ? t(locale, 'completedLabel') : t(locale, 'markCompleted')}</span>
                      </button>

                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#1A73E8] hover:text-[#1557B0] whitespace-nowrap"
                      >
                        <span>{t(locale, 'openResource')}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
