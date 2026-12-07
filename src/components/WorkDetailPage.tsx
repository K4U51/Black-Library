import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Headphones,
  Link2,
} from 'lucide-react';
import { IMPERIAL_ERAS } from '../data/eras';
import { ReadingStatus, TimelineAxis, TimelineEntry } from '../types/timeline';
import { buildHashHref, slugifySeries } from '../utils/router';
import { getNeighborWorks } from '../utils/timelineEngine';
import { Breadcrumbs } from './Breadcrumbs';

interface WorkDetailPageProps {
  workId: string;
  allEntries: TimelineEntry[];
  axis: TimelineAxis;
  statusMap: Record<string, ReadingStatus>;
  bookmarks: string[];
  onSetStatus: (id: string, status: ReadingStatus) => void;
  onToggleBookmark: (id: string) => void;
}

const FORMAT_NAMES: Record<TimelineEntry['format'], string> = {
  novel: 'Full-Length Novel',
  novella: 'Novella',
  anthology: 'Short Fiction Anthology',
  'audio-drama': 'Full-Cast Audio Drama',
};

export const WorkDetailPage: React.FC<WorkDetailPageProps> = ({
  workId,
  allEntries,
  axis,
  statusMap,
  bookmarks,
  onSetStatus,
  onToggleBookmark,
}) => {
  const [copied, setCopied] = useState(false);

  const entry = useMemo(
    () => allEntries.find((item) => item.id === workId) ?? null,
    [allEntries, workId]
  );

  if (!entry) {
    return (
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: 'Timeline', href: buildHashHref({ name: 'timeline', query: {} }) },
            { label: 'Work Not Found' },
          ]}
        />
        <div className="rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-8">
          <h1 className="font-serif text-3xl font-semibold text-[#1C1917]">
            Accession Record Not Found
          </h1>
          <p className="mt-2 text-sm text-[#44403C]">
            No book or audio drama in the archive matches identifier{' '}
            <span className="font-mono text-[#1C1917]">{workId}</span>.
          </p>
          <a
            href={buildHashHref({ name: 'timeline', query: {} })}
            className="mt-5 inline-flex items-center rounded-sm bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#991B1B] transition-colors"
          >
            Return to Timeline
          </a>
        </div>
      </section>
    );
  }

  const era = IMPERIAL_ERAS.find((e) => e.id === entry.eraId);
  const status = statusMap[entry.id] ?? 'unread';
  const isBookmarked = bookmarks.includes(entry.id);
  const neighbors = getNeighborWorks(entry, allEntries, axis);
  const seriesSlug = slugifySeries(entry.series);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article
      aria-label={`Accession Record: ${entry.title}`}
      className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8"
    >
      <Breadcrumbs
        items={[
          { label: 'Timeline', href: buildHashHref({ name: 'timeline', query: {} }) },
          ...(era
            ? [
                {
                  label: `${era.romanNumeral}. ${era.title}`,
                  href: buildHashHref({ name: 'era-detail', eraId: era.id }),
                },
              ]
            : []),
          {
            label: entry.series,
            href: buildHashHref({ name: 'series-detail', slug: seriesSlug }),
          },
          { label: entry.title },
        ]}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left 70%: Editorial Narrative Column */}
        <div className="lg:col-span-7">
          <header className="border-b border-[#D6CEBE] pb-6">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#57534E] tabular-nums">
              <span>{entry.catalogNumber}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#991B1B]">{entry.imperialDateLabel}</span>
              <span aria-hidden="true">·</span>
              <span>Published {entry.publicationYear}</span>
              {entry.milestoneLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Milestone: {entry.milestoneLabel}</span>
                </>
              )}
            </div>

            <h1 className="mt-2.5 font-serif text-4xl font-semibold leading-tight text-[#1C1917] sm:text-5xl [text-wrap:balance]">
              {entry.title}
            </h1>

            <p className="mt-3 text-base text-[#44403C]">
              By <span className="font-medium text-[#1C1917]">{entry.author}</span>
              <span aria-hidden="true" className="mx-2 text-[#928774]">
                ·
              </span>
              <a
                href={buildHashHref({ name: 'series-detail', slug: seriesSlug })}
                className="font-medium text-[#1C1917] hover:text-[#991B1B] hover:underline underline-offset-4"
              >
                {entry.series}
                {entry.seriesOrder ? `, Book ${entry.seriesOrder}` : ''}
              </a>
            </p>
          </header>

          <section aria-label="Archival Synopsis" className="mt-6 space-y-6 max-w-2xl">
            <div>
              <h2 className="font-mono text-xs uppercase tracking-wider text-[#78716C]">
                Archival Synopsis
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#292524] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[#1C1917]">
                {entry.synopsis}
              </p>
            </div>

            <div className="border-t border-[#E4DDD0] pt-5">
              <h2 className="font-mono text-xs uppercase tracking-wider text-[#78716C]">
                Historical Placement &amp; Context
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#44403C] sm:text-base">
                {entry.historicalNote}
              </p>
            </div>
          </section>

          {/* Neighboring Works Navigation */}
          <section
            aria-label="Adjacent Works in Chronology"
            className="mt-10 border-t border-[#D6CEBE] pt-6"
          >
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#78716C]">
              Continue Along the Archive
            </h2>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {neighbors.prevInSeries && (
                <a
                  href={buildHashHref({
                    name: 'work-detail',
                    workId: neighbors.prevInSeries.id,
                  })}
                  className="flex flex-col items-start rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-4 hover:border-[#1C1917] transition-colors"
                >
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#57534E]">
                    <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                    <span>PREVIOUS IN SERIES</span>
                  </span>
                  <span className="mt-1 font-serif text-lg font-semibold text-[#1C1917]">
                    {neighbors.prevInSeries.title}
                  </span>
                </a>
              )}

              {neighbors.nextInSeries && (
                <a
                  href={buildHashHref({
                    name: 'work-detail',
                    workId: neighbors.nextInSeries.id,
                  })}
                  className="flex flex-col items-start rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-4 hover:border-[#1C1917] transition-colors"
                >
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#991B1B]">
                    <span>NEXT IN SERIES</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span className="mt-1 font-serif text-lg font-semibold text-[#1C1917]">
                    {neighbors.nextInSeries.title}
                  </span>
                </a>
              )}

              {neighbors.prevChrono &&
                neighbors.prevChrono.id !== neighbors.prevInSeries?.id && (
                  <a
                    href={buildHashHref({
                      name: 'work-detail',
                      workId: neighbors.prevChrono.id,
                    })}
                    className="flex flex-col items-start rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-4 hover:border-[#1C1917] transition-colors"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#57534E]">
                      <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                      <span>EARLIER ({neighbors.prevChrono.imperialDateLabel})</span>
                    </span>
                    <span className="mt-1 font-serif text-lg font-semibold text-[#1C1917]">
                      {neighbors.prevChrono.title}
                    </span>
                  </a>
                )}

              {neighbors.nextChrono &&
                neighbors.nextChrono.id !== neighbors.nextInSeries?.id && (
                  <a
                    href={buildHashHref({
                      name: 'work-detail',
                      workId: neighbors.nextChrono.id,
                    })}
                    className="flex flex-col items-start rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-4 hover:border-[#1C1917] transition-colors"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#57534E]">
                      <span>LATER ({neighbors.nextChrono.imperialDateLabel})</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span className="mt-1 font-serif text-lg font-semibold text-[#1C1917]">
                      {neighbors.nextChrono.title}
                    </span>
                  </a>
                )}
            </div>
          </section>
        </div>

        {/* Right 30%: Accession Metadata & Controls */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-6 space-y-5">
            <div>
              <h2 className="font-mono text-xs uppercase tracking-wider text-[#57534E]">
                Reading &amp; Listening Log
              </h2>
              <div
                role="group"
                aria-label="Reading Progress Status"
                className="mt-3 inline-flex w-full rounded-sm border border-[#D6CEBE] bg-[#EBE6DF] p-0.5"
              >
                {(['unread', 'reading', 'completed'] as ReadingStatus[]).map((st) => {
                  const active = status === st;
                  const label =
                    st === 'unread' ? 'Unread' : st === 'reading' ? 'In Progress' : 'Completed';
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onSetStatus(entry.id, st)}
                      aria-pressed={active}
                      className={`flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#1C1917] text-[#FBF9F5]'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {st === 'completed' && active && (
                        <Check className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onToggleBookmark(entry.id)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  isBookmarked
                    ? 'border-[#991B1B] bg-[#991B1B] text-[#FBF9F5]'
                    : 'border-[#D6CEBE] bg-[#F7F4EE] text-[#1C1917] hover:border-[#1C1917]'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>{isBookmarked ? 'Saved to List' : 'Save to Reading List'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] px-3 py-2 text-xs font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors whitespace-nowrap"
              >
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copied ? 'Link Copied' : 'Copy Page Link'}</span>
              </button>
            </div>

            <dl className="divide-y divide-[#E4DDD0] border-t border-[#E4DDD0] text-xs">
              <div className="grid grid-cols-3 py-2.5">
                <dt className="font-medium text-[#57534E]">Catalog No.</dt>
                <dd className="col-span-2 font-mono text-[#1C1917] tabular-nums">
                  {entry.catalogNumber}
                </dd>
              </div>
              <div className="grid grid-cols-3 py-2.5">
                <dt className="font-medium text-[#57534E]">Format</dt>
                <dd className="col-span-2 text-[#1C1917]">{FORMAT_NAMES[entry.format]}</dd>
              </div>
              <div className="grid grid-cols-3 py-2.5">
                <dt className="font-medium text-[#57534E]">Imperial Date</dt>
                <dd className="col-span-2 font-mono text-[#1C1917] tabular-nums">
                  {entry.imperialDateLabel}
                </dd>
              </div>
              <div className="grid grid-cols-3 py-2.5">
                <dt className="font-medium text-[#57534E]">Published</dt>
                <dd className="col-span-2 font-mono text-[#1C1917] tabular-nums">
                  {entry.publicationYear}
                </dd>
              </div>
              {era && (
                <div className="grid grid-cols-3 py-2.5">
                  <dt className="font-medium text-[#57534E]">Epoch</dt>
                  <dd className="col-span-2">
                    <a
                      href={buildHashHref({ name: 'era-detail', eraId: era.id })}
                      className="text-[#1C1917] hover:text-[#991B1B] hover:underline underline-offset-2"
                    >
                      {era.romanNumeral}. {era.title}
                    </a>
                  </dd>
                </div>
              )}
              <div className="grid grid-cols-3 py-2.5">
                <dt className="font-medium text-[#57534E]">Audio Edition</dt>
                <dd className="col-span-2 text-[#1C1917]">
                  {entry.hasAudiobook ? (
                    <div className="space-y-0.5">
                      <div className="inline-flex items-center gap-1.5 font-medium text-[#7C2D12]">
                        <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {entry.format === 'audio-drama'
                            ? 'Full-Cast Audio Drama'
                            : 'Unabridged Audiobook Available'}
                        </span>
                      </div>
                      {entry.narrator && (
                        <div className="text-[#44403C]">Narrator: {entry.narrator}</div>
                      )}
                      {entry.audioDuration && (
                        <div className="inline-flex items-center gap-1 font-mono text-[#57534E] tabular-nums">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>Runtime: {entry.audioDuration}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-[#78716C]">Print / eBook edition only</span>
                  )}
                </dd>
              </div>
              <div className="grid grid-cols-3 py-2.5">
                <dt className="font-medium text-[#57534E]">Factions</dt>
                <dd className="col-span-2 text-[#1C1917]">{entry.factions.join(' · ')}</dd>
              </div>
            </dl>

            <div className="border-t border-[#E4DDD0] pt-4 flex flex-wrap gap-2.5">
              <a
                href={buildHashHref({ name: 'timeline', query: { era: entry.eraId } })}
                className="flex-1 inline-flex items-center justify-center rounded-sm bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#991B1B] transition-colors whitespace-nowrap"
              >
                Locate Epoch on Timeline
              </a>
              <a
                href={buildHashHref({ name: 'timeline', query: { series: entry.series } })}
                className="flex-1 inline-flex items-center justify-center rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] px-4 py-2 text-xs font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors whitespace-nowrap"
              >
                Filter Series on Timeline
              </a>
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
};
