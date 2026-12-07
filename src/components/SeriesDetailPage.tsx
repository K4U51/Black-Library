import React, { useMemo } from 'react';
import { ArrowRight, Check, Headphones } from 'lucide-react';
import { IMPERIAL_ERAS } from '../data/eras';
import { ReadingStatus, TimelineEntry } from '../types/timeline';
import { buildHashHref, resolveSeriesBySlug } from '../utils/router';
import { groupBySeries } from '../utils/timelineEngine';
import { Breadcrumbs } from './Breadcrumbs';

interface SeriesDetailPageProps {
  slug: string;
  allEntries: TimelineEntry[];
  allSeries: string[];
  statusMap: Record<string, ReadingStatus>;
  onCycleStatus: (id: string) => void;
}

export const SeriesDetailPage: React.FC<SeriesDetailPageProps> = ({
  slug,
  allEntries,
  allSeries,
  statusMap,
  onCycleStatus,
}) => {
  const seriesName = useMemo(() => resolveSeriesBySlug(slug, allSeries), [slug, allSeries]);
  const groups = useMemo(() => groupBySeries(allEntries, statusMap), [allEntries, statusMap]);
  const group = useMemo(
    () => (seriesName ? groups.find((g) => g.name === seriesName) ?? null : null),
    [groups, seriesName]
  );

  if (!group) {
    return (
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: 'Timeline', href: buildHashHref({ name: 'timeline', query: {} }) },
            { label: 'Series Index', href: buildHashHref({ name: 'series' }) },
            { label: 'Series Not Found' },
          ]}
        />
        <div className="rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-8">
          <h1 className="font-serif text-3xl font-semibold text-[#1C1917]">
            Series Not Found in Archive
          </h1>
          <p className="mt-2 text-sm text-[#44403C]">
            No cataloged series matches that archive path. Return to the full Series Index to
            browse all cycles.
          </p>
          <a
            href={buildHashHref({ name: 'series' })}
            className="mt-5 inline-flex items-center rounded-sm bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#991B1B] transition-colors"
          >
            Browse Series Index
          </a>
        </div>
      </section>
    );
  }

  const pct = Math.round((group.completedCount / group.entries.length) * 100);
  const primaryEra = IMPERIAL_ERAS.find((e) => e.id === group.entries[0]?.eraId);
  const authors = Array.from(new Set(group.entries.map((e) => e.author)));

  return (
    <article
      aria-label={`Series Reading Order: ${group.name}`}
      className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8"
    >
      <Breadcrumbs
        items={[
          { label: 'Timeline', href: buildHashHref({ name: 'timeline', query: {} }) },
          { label: 'Series Index', href: buildHashHref({ name: 'series' }) },
          { label: group.name },
        ]}
      />

      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-[#D6CEBE] pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#57534E] tabular-nums">
            <span>SERIES READING ORDER</span>
            <span aria-hidden="true">·</span>
            <span>{group.entries.length} volumes</span>
            <span aria-hidden="true">·</span>
            <span>{group.eraSpan}</span>
            <span aria-hidden="true">·</span>
            <span>{group.audiobookCount} audio editions</span>
            <span aria-hidden="true">·</span>
            <span>
              {group.completedCount}/{group.entries.length} completed ({pct}%)
            </span>
          </div>

          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917] sm:text-5xl [text-wrap:balance]">
            {group.name}
          </h1>

          <p className="mt-2 text-sm text-[#44403C]">
            Authors: {authors.slice(0, 6).join(', ')}
            {authors.length > 6 ? `, and ${authors.length - 6} more` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={buildHashHref({ name: 'timeline', query: { series: group.name } })}
            className="inline-flex items-center gap-2 rounded-sm bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#991B1B] transition-colors whitespace-nowrap"
          >
            <span>View Cycle on Timeline</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          {primaryEra && (
            <a
              href={buildHashHref({ name: 'era-detail', eraId: primaryEra.id })}
              className="rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors whitespace-nowrap"
            >
              Epoch: {primaryEra.romanNumeral}. {primaryEra.title}
            </a>
          )}
        </div>
      </header>

      <section aria-label="Sequential Reading Order" className="mt-6">
        <div className="divide-y divide-[#E4DDD0] rounded-sm border border-[#D6CEBE] bg-[#FBF9F5]">
          {group.entries.map((entry, idx) => {
            const st = statusMap[entry.id] ?? 'unread';
            return (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 hover:bg-[#F7F4EE] transition-colors"
              >
                <div className="flex items-baseline gap-4 min-w-[260px] flex-1">
                  <span className="w-8 shrink-0 font-mono text-xs font-medium text-[#78716C] tabular-nums">
                    {String(entry.seriesOrder ?? idx + 1).padStart(2, '0')}.
                  </span>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#57534E] tabular-nums">
                      <span className="font-medium text-[#1C1917]">{entry.imperialDateLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>Published {entry.publicationYear}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.catalogNumber}</span>
                      {entry.hasAudiobook && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-[#7C2D12]">
                            <Headphones className="h-3 w-3" aria-hidden="true" />
                            <span>
                              {entry.audioDuration ?? 'Audio'}
                              {entry.narrator ? ` · ${entry.narrator}` : ''}
                            </span>
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="mt-1 font-serif text-xl font-semibold text-[#1C1917]">
                      <a
                        href={buildHashHref({ name: 'work-detail', workId: entry.id })}
                        className="hover:text-[#991B1B] hover:underline underline-offset-4 transition-colors"
                      >
                        {entry.title}
                      </a>
                    </h2>
                    <p className="mt-0.5 text-xs text-[#57534E]">
                      by {entry.author} · {entry.factions.join(', ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onCycleStatus(entry.id)}
                    className={`inline-flex items-center gap-1 rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      st === 'completed'
                        ? 'border-[#14532D] bg-[#14532D] text-[#FBF9F5]'
                        : st === 'reading'
                        ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FBF9F5]'
                        : 'border-[#D6CEBE] bg-[#F7F4EE] text-[#44403C] hover:border-[#1C1917]'
                    }`}
                  >
                    {st === 'completed' && <Check className="h-3 w-3" aria-hidden="true" />}
                    <span>
                      {st === 'completed'
                        ? 'Completed'
                        : st === 'reading'
                        ? 'In Progress'
                        : 'Mark Read'}
                    </span>
                  </button>

                  <a
                    href={buildHashHref({ name: 'work-detail', workId: entry.id })}
                    className="rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors whitespace-nowrap"
                  >
                    Open Page
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </article>
  );
};
