import { X } from 'lucide-react';
import { useState } from 'react';
import { formatDisplayDate, t } from '../i18n.ts';
import type { CommunityPost, Locale } from '../types.ts';

interface PostsSectionProps {
  locale: Locale;
  posts: CommunityPost[];
}

export function PostsSection({ locale, posts }: PostsSectionProps) {
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);

  return (
    <section id="updates" className="py-16 bg-white border-b border-[#E2E8F0]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            {t(locale, 'updatesHeading')}
          </h2>
          <p className="text-sm sm:text-base text-[#475569]">{t(locale, 'updatesSubheading')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((post) => (
            <article
              key={post.id}
              className="p-6 bg-[#FAFAFA] border border-[#E2E8F0] rounded-xl flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <p className="text-xs text-[#475569] font-mono-tabular">
                  {post.category} · {formatDisplayDate(post.publishedAt, locale)}
                </p>
                <h3 className="font-display text-lg font-bold text-[#0F172A] leading-snug">
                  {locale === 'ar' ? post.titleAr : post.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {locale === 'ar' ? post.excerptAr : post.excerpt}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-4">
                <span className="text-xs text-[#64748B]">
                  {locale === 'ar' ? post.authorNameAr : post.authorName}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedPost(post)}
                  className="text-xs font-semibold text-[#1A73E8] hover:text-[#1557B0] whitespace-nowrap cursor-pointer"
                >
                  {t(locale, 'readUpdate')}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {selectedPost && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
              <div className="space-y-1.5">
                <p className="text-xs text-[#475569] font-mono-tabular">
                  {selectedPost.category} · {formatDisplayDate(selectedPost.publishedAt, locale)}
                </p>
                <h3 className="font-display text-xl font-bold text-[#0F172A]">
                  {locale === 'ar' ? selectedPost.titleAr : selectedPost.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                aria-label={t(locale, 'rsvpClose')}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm sm:text-base text-[#0F172A] leading-relaxed">
              {locale === 'ar' ? selectedPost.bodyAr : selectedPost.body}
            </p>

            <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
              <span>{locale === 'ar' ? selectedPost.authorNameAr : selectedPost.authorName}</span>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="px-4 py-2 text-xs font-medium text-[#0F172A] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg cursor-pointer"
              >
                {t(locale, 'rsvpClose')}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
