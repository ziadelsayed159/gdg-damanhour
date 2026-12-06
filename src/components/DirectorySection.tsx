import { ExternalLink, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { t } from '../i18n.ts';
import type { DirectoryMember, Locale } from '../types.ts';

interface DirectorySectionProps {
  locale: Locale;
  members: DirectoryMember[];
}

export function DirectorySection({ locale, members }: DirectorySectionProps) {
  const [category, setCategory] = useState<'All' | 'Lead' | 'Organizer' | 'Speaker'>('All');
  const [query, setQuery] = useState('');
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      if (category !== 'All' && m.category !== category) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.nameAr.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.roleAr.toLowerCase().includes(q) ||
        m.specialty.toLowerCase().includes(q)
      );
    });
  }, [members, category, query]);

  const getInitials = (name: string) =>
    name
      .split(' ')
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');

  return (
    <section id="directory" className="py-16 bg-white border-b border-[#E2E8F0]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              {t(locale, 'directoryHeading')}
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              {t(locale, 'directorySubheading')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center p-1 bg-[#F1F5F9] rounded-lg">
              {(['All', 'Lead', 'Organizer', 'Speaker'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    category === cat ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {cat === 'All'
                    ? t(locale, 'roleAll')
                    : cat === 'Lead'
                      ? t(locale, 'roleLead')
                      : cat === 'Organizer'
                        ? t(locale, 'roleOrganizer')
                        : t(locale, 'roleSpeaker')}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-[#64748B] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t(locale, 'searchDirectoryPlaceholder')}
                className="w-full ps-9 pe-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:border-[#1A73E8]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((member) => {
            const hasAvatar = Boolean(member.avatarUrl) && !failedAvatars[member.id];
            return (
              <article
                key={member.id}
                className="p-6 bg-[#FAFAFA] border border-[#E2E8F0] rounded-xl flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    {hasAvatar ? (
                      <img
                        src={member.avatarUrl}
                        alt={locale === 'ar' ? member.nameAr : member.name}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedAvatars((prev) => ({ ...prev, [member.id]: true }))}
                        className="w-14 h-14 rounded-xl object-cover border border-[#E2E8F0] shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center font-display font-bold text-base text-[#1A73E8] shrink-0">
                        {getInitials(member.name)}
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-[#0F172A] truncate">
                        {locale === 'ar' ? member.nameAr : member.name}
                      </h3>
                      <p className="text-xs text-[#475569] mt-0.5 line-clamp-2">
                        {locale === 'ar' ? member.roleAr : member.role}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-[#475569] leading-relaxed">
                    {locale === 'ar' ? member.bioAr : member.bio}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-4 text-xs text-[#475569]">
                  <span className="font-mono-tabular">
                    {member.category} · {member.specialty} · {member.sessionsCount}{' '}
                    {t(locale, 'sessionsWord')}
                  </span>

                  <div className="flex items-center gap-3 shrink-0">
                    {member.github && (
                      <a
                        href={member.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#0F172A] hover:text-[#1A73E8]"
                      >
                        <span>GitHub</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                    {member.linkedin && (
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#0F172A] hover:text-[#1A73E8]"
                      >
                        <span>LinkedIn</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
