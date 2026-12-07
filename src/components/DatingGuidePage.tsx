import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { IMPERIAL_ERAS, PUBLICATION_ERAS } from '../data/eras';
import { TimelineEntry } from '../types/timeline';
import { buildHashHref } from '../utils/router';
import { getImperialEraIdByYear, parseImperialDate } from '../utils/timelineEngine';
import { Breadcrumbs } from './Breadcrumbs';

interface DatingGuidePageProps {
  allEntries: TimelineEntry[];
}

const PRESET_DATES = ['M30.790', 'M31.005', 'M31.014', 'M32.544', 'M41.999', 'M42.012'];

export const DatingGuidePage: React.FC<DatingGuidePageProps> = ({ allEntries }) => {
  const [dateInput, setDateInput] = useState('M31.005');

  const decoded = useMemo(() => {
    const trimmed = dateInput.trim().toUpperCase();
    const match = trimmed.match(/^M(\d{2})(?:\.(\d{1,3}))?$/);
    if (!match) {
      return { valid: false as const };
    }
    const millennium = Number.parseInt(match[1], 10);
    const yearStr = (match[2] ?? '000').padEnd(3, '0').slice(0, 3);
    const year = Number.parseInt(yearStr, 10);
    const numeric = parseImperialDate(trimmed);
    const eraId = getImperialEraIdByYear(numeric);
    const era = IMPERIAL_ERAS.find((e) => e.id === eraId) ?? IMPERIAL_ERAS[0];

    const nearbyWorks = allEntries
      .map((entry) => ({
        entry,
        diff: Math.abs(entry.imperialYearNumeric - numeric),
      }))
      .sort((a, b) => a.diff - b.diff)
      .slice(0, 4)
      .map((item) => item.entry);

    return {
      valid: true as const,
      millennium,
      yearStr,
      year,
      numeric,
      era,
      nearbyWorks,
    };
  }, [dateInput, allEntries]);

  return (
    <article
      aria-label="Imperial Dating and Chronology Guide"
      className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8"
    >
      <Breadcrumbs
        items={[
          { label: 'Timeline', href: buildHashHref({ name: 'timeline', query: {} }) },
          { label: 'Imperial Dating Guide' },
        ]}
      />

      <header className="border-b border-[#D6CEBE] pb-6">
        <p className="font-mono text-xs text-[#57534E]">
          ARCHIVAL METHODOLOGY · CHRONOLOGY REFERENCE
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#1C1917] sm:text-5xl [text-wrap:balance]">
          Reading the Imperial Calendar &amp; Publication Axis
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#44403C] sm:text-base">
          Black Library Chronicle charts every novel, anthology, and audio drama along two
          independent historical axes: the fictional Imperial dating system spanning M30 to M42, and
          Black Library’s real-world publication history from 1990 onward.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Interactive Imperial Date Decoder + Explanation */}
        <div className="lg:col-span-7 space-y-8">
          <section
            aria-label="Interactive Imperial Date Decoder"
            className="rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-6"
          >
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              Imperial Date Decoder
            </h2>
            <p className="mt-1 text-xs text-[#57534E]">
              Enter any Imperial Millennium notation (e.g. M31.005 or M41.999) to identify its
              historical epoch and nearest cataloged editions.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label htmlFor="imperial-date-input" className="sr-only">
                Imperial Date Notation
              </label>
              <input
                id="imperial-date-input"
                type="text"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                placeholder="M31.005"
                className="w-40 rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] px-3 py-2 font-mono text-sm text-[#1C1917] focus:border-[#1C1917] focus:outline-none"
              />

              <div className="flex flex-wrap items-center gap-1.5">
                {PRESET_DATES.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDateInput(preset)}
                    className={`rounded-sm border px-2.5 py-1.5 font-mono text-xs transition-colors tabular-nums ${
                      dateInput.trim().toUpperCase() === preset
                        ? 'border-[#1C1917] bg-[#1C1917] text-[#FBF9F5]'
                        : 'border-[#D6CEBE] bg-[#F7F4EE] text-[#44403C] hover:border-[#1C1917]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {decoded.valid ? (
              <div className="mt-5 border-t border-[#E4DDD0] pt-4 space-y-4">
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                  <div className="rounded-sm border border-[#E4DDD0] bg-[#F7F4EE] p-3">
                    <dt className="font-mono text-[11px] text-[#57534E]">MILLENNIUM</dt>
                    <dd className="mt-1 font-serif text-xl font-semibold text-[#1C1917] tabular-nums">
                      {decoded.millennium}th Millennium
                    </dd>
                  </div>
                  <div className="rounded-sm border border-[#E4DDD0] bg-[#F7F4EE] p-3">
                    <dt className="font-mono text-[11px] text-[#57534E]">YEAR INDEX</dt>
                    <dd className="mt-1 font-serif text-xl font-semibold text-[#1C1917] tabular-nums">
                      Year {decoded.yearStr}
                    </dd>
                  </div>
                  <div className="rounded-sm border border-[#E4DDD0] bg-[#F7F4EE] p-3">
                    <dt className="font-mono text-[11px] text-[#57534E]">HISTORICAL EPOCH</dt>
                    <dd className="mt-1 font-serif text-base font-semibold text-[#991B1B]">
                      <a
                        href={buildHashHref({ name: 'era-detail', eraId: decoded.era.id })}
                        className="hover:underline underline-offset-2"
                      >
                        {decoded.era.romanNumeral}. {decoded.era.title}
                      </a>
                    </dd>
                  </div>
                </dl>

                <div>
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#57534E]">
                    Nearest Works in Archive
                  </h3>
                  <ul className="mt-2 divide-y divide-[#E4DDD0] border border-[#E4DDD0] rounded-sm bg-[#F7F4EE]">
                    {decoded.nearbyWorks.map((work) => (
                      <li
                        key={work.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                      >
                        <div>
                          <a
                            href={buildHashHref({ name: 'work-detail', workId: work.id })}
                            className="font-serif text-sm font-semibold text-[#1C1917] hover:text-[#991B1B] hover:underline underline-offset-2"
                          >
                            {work.title}
                          </a>
                          <span className="ml-2 text-[#57534E]">by {work.author}</span>
                        </div>
                        <span className="font-mono text-[#57534E] tabular-nums">
                          {work.imperialDateLabel}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs text-[#991B1B]">
                Enter a valid Imperial date formatted as <span className="font-mono">M30.790</span>{' '}
                through <span className="font-mono">M42.105</span>.
              </p>
            )}
          </section>

          <section aria-label="Notation Mechanics" className="space-y-4 max-w-2xl">
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              How Imperial Chronology Works
            </h2>
            <p className="text-sm leading-relaxed text-[#292524]">
              Standard Imperial records omit the Earth-year fraction prefix used in Administratum
              dispatches and sort events by Millennium (<span className="font-mono">M31</span> =
              years 30,001–31,000 CE) followed by the three-digit year within that millennium (
              <span className="font-mono">000–999</span>).
            </p>
            <p className="text-sm leading-relaxed text-[#44403C]">
              Because Warp storms and temporal distortion following the opening of the Great Rift in{' '}
              <span className="font-mono">M41.999</span> fractured synchronized Terran timekeeping,
              Era Indomitus records frequently overlap around the first decades of{' '}
              <span className="font-mono">M42</span>. Switching the timeline axis to{' '}
              <strong>Publication Year</strong> restores strict real-world release order.
            </p>
          </section>
        </div>

        {/* Right: Epoch Reference Directory */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-6">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              Five Imperial Epochs
            </h2>
            <div className="mt-4 divide-y divide-[#E4DDD0]">
              {IMPERIAL_ERAS.map((era) => (
                <div key={era.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{ color: era.accentHex }}
                      className="font-mono text-xs font-medium tabular-nums"
                    >
                      {era.romanNumeral}. {era.imperialSpan}
                    </span>
                    <a
                      href={buildHashHref({ name: 'era-detail', eraId: era.id })}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1C1917] hover:text-[#991B1B]"
                    >
                      <span>Open Epoch</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                  <div className="mt-1 font-serif text-base font-semibold text-[#1C1917]">
                    {era.title}
                  </div>
                  <p className="mt-0.5 text-xs text-[#57534E]">{era.subtitle}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-6">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              Real-World Publishing Eras
            </h2>
            <div className="mt-4 divide-y divide-[#E4DDD0]">
              {PUBLICATION_ERAS.map((pub) => (
                <div key={pub.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="font-mono text-xs font-medium text-[#57534E] tabular-nums">
                    {pub.romanNumeral}. {pub.yearSpan}
                  </div>
                  <div className="mt-0.5 font-serif text-base font-semibold text-[#1C1917]">
                    {pub.title}
                  </div>
                  <p className="mt-0.5 text-xs text-[#44403C]">{pub.summary}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 border-t border-[#E4DDD0] pt-4">
              <a
                href={buildHashHref({ name: 'timeline', query: { axis: 'publication' } })}
                className="inline-flex items-center gap-2 rounded-sm bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#991B1B] transition-colors"
              >
                <span>Explore Publication Timeline</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
};
