import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Headphones } from 'lucide-react';
import { IMPERIAL_ERAS } from '../data/eras';
import { EraId, ReadingStatus, TimelineEntry } from '../types/timeline';
import { buildHashHref, slugifySeries } from '../utils/router';
import { sortEntriesByAxis } from '../utils/timelineEngine';
import { Breadcrumbs } from './Breadcrumbs';

interface EraDetailPageProps {
  eraId: EraId;
  allEntries: TimelineEntry[];
  statusMap: Record<string, ReadingStatus>;
  onCycleStatus: (id: string) => void;
}

export const EraDetailPage: React.FC<EraDetailPageProps> = ({
  eraId,
  allEntries,
  statusMap,
  onCycleStatus,
}) => {
  const era = IMPERIAL_ERAS.find((e) => e.id === eraId) ?? IMPERIAL_ERAS[0];
  const [imgFailed, setImgFailed] = useState(false);

  const eraEntries = useMemo(
    () =>
      sortEntriesByAxis(
        allEntries.filter((entry) => entry.eraId === era.id),
        'imperial'
      ),
    [allEntries, era.id]
  );

  const audioCount = useMemo(
    () => eraEntries.filter((entry) => entry.hasAudiobook).length,
    [eraEntries]
  );

  const completedCount = useMemo(
    () => eraEntries.filter((entry) => statusMap[entry.id] === 'completed').length,
    [eraEntries, statusMap]
  );

  const otherEras = IMPERIAL_ERAS.filter((e) => e.id !== era.id);

  return (
    <article
      aria-label={`Epoch ${era.romanNumeral}: ${era.title}`}
      className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8"
    >
      <Breadcrumbs
        items={[
          { label: 'Timeline', href: buildHashHref({ name: 'timeline', query: {} }) },
          { label: 'Era Atlas', href: buildHashHref({ name: 'eras' }) },
          { label: `${era.romanNumeral}. ${era.title}` },
        ]}
      />

      {/* Editorial Epoch Header */}
      <header className="grid grid-cols-1 items-stretch gap-6 border-b border-[#D6CEBE] pb-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#57534E] tabular-nums">
              <span style={{ color: era.accentHex }} className="font-medium">
                EPOCH {era.romanNumeral}
              </span>
              <span aria-hidden="true">·</span>
              <span>{era.imperialSpan}</span>
              <span aria-hidden="true">·</span>
              <span>{eraEntries.length} cataloged works</span>
              <span aria-hidden="true">·</span>
              <span>{audioCount} audio editions</span>
              {completedCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#14532D]">{completedCount} completed</span>
                </>
              )}
            </div>

            <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#1C1917] sm:text-5xl [text-wrap:balance]">
              {era.title}
            </h1>
            <p className="mt-2 text-base font-medium text-[#57534E]">{era.subtitle}</p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#292524] sm:text-base">
              {era.summary}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={buildHashHref({ name: 'timeline', query: { era: era.id } })}
              className="inline-flex items-center gap-2 rounded-sm bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#991B1B] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Epoch in Interactive Timeline</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={buildHashHref({
                name: 'timeline',
                query: { era: era.id, mode: 'ledger' },
              })}
              className="inline-flex items-center rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              View Epoch Ledger
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <figure className="flex h-full flex-col justify-between">
            <div className="aspect-[16/9] w-full overflow-hidden rounded-sm border border-[#D6CEBE] bg-[#EBE6DF]">
              {!imgFailed ? (
                <img
                  src={era.plateImage}
                  alt={era.plateCaption}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                  <span className="font-mono text-xs text-[#57534E]">
                    PLATE {era.romanNumeral}
                  </span>
                  <span className="mt-1 font-serif text-lg font-semibold text-[#1C1917]">
                    {era.title}
                  </span>
                </div>
              )}
            </div>
            <figcaption className="mt-2 font-serif text-xs italic text-[#57534E]">
              {era.plateCaption}
            </figcaption>
          </figure>
        </div>
      </header>

      {/* Historical Milestones Strip */}
      <section aria-label="Key Historical Milestones" className="border-b border-[#E4DDD0] py-6">
        <h2 className="font-mono text-xs uppercase tracking-wider text-[#57534E]">
          Key Historical Turning Points
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {era.keyMilestones.map((ms) => (
            <div
              key={ms.label}
              className="rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-3"
            >
              <div className="font-mono text-xs font-medium text-[#991B1B] tabular-nums">
                {ms.dateLabel}
              </div>
              <div className="mt-1 font-serif text-lg font-semibold text-[#1C1917]">
                {ms.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Chronological Works Catalog */}
      <section aria-label="Chronological Works in Epoch" className="pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
            Chronological Bibliography ({eraEntries.length})
          </h2>
          <p className="text-xs text-[#57534E]">
            Ordered chronologically by Imperial dating notation.
          </p>
        </div>

        <div className="divide-y divide-[#E4DDD0] rounded-sm border border-[#D6CEBE] bg-[#FBF9F5]">
          {eraEntries.map((entry) => {
            const st = statusMap[entry.id] ?? 'unread';
            return (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#F7F4EE] transition-colors"
              >
                <div className="min-w-[260px] flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#57534E] tabular-nums">
                    <span className="font-medium text-[#1C1917]">{entry.imperialDateLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.publicationYear}</span>
                    <span aria-hidden="true">·</span>
                    <a
                      href={buildHashHref({
                        name: 'series-detail',
                        slug: slugifySeries(entry.series),
                      })}
                      className="hover:text-[#991B1B] hover:underline underline-offset-2"
                    >
                      {entry.series}
                      {entry.seriesOrder ? ` #${entry.seriesOrder}` : ''}
                    </a>
                    {entry.hasAudiobook && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-[#7C2D12]">
                          <Headphones className="h-3 w-3" aria-hidden="true" />
                          <span>{entry.audioDuration ?? 'Audio'}</span>
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-1 font-serif text-lg font-semibold text-[#1C1917]">
                    <a
                      href={buildHashHref({ name: 'work-detail', workId: entry.id })}
                      className="hover:text-[#991B1B] hover:underline underline-offset-4 transition-colors"
                    >
                      {entry.title}
                    </a>
                  </h3>
                  <p className="text-xs text-[#57534E]">
                    by {entry.author} · {entry.factions.join(', ')}
                  </p>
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
                    Open Dossier
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Adjacent Epochs Navigation */}
      <section aria-label="Explore Other Epochs" className="mt-10 border-t border-[#D6CEBE] pt-6">
        <h2 className="font-mono text-xs uppercase tracking-wider text-[#57534E]">
          Other Imperial Epochs
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {otherEras.map((other) => (
            <a
              key={other.id}
              href={buildHashHref({ name: 'era-detail', eraId: other.id })}
              className="rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-4 hover:border-[#1C1917] transition-colors"
            >
              <div className="font-mono text-xs text-[#57534E] tabular-nums">
                {other.romanNumeral}. {other.imperialSpan}
              </div>
              <div className="mt-1 font-serif text-base font-semibold text-[#1C1917]">
                {other.title}
              </div>
            </a>
          ))}
        </div>
      </section>
    </article>
  );
};
