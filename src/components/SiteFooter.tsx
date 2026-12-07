import React from 'react';
import { IMPERIAL_ERAS } from '../data/eras';
import { buildHashHref } from '../utils/router';

interface SiteFooterProps {
  totalWorks: number;
  audioWorksCount: number;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ totalWorks, audioWorksCount }) => {
  return (
    <footer className="border-t border-[#D6CEBE] bg-[#FBF9F5] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-5 space-y-2">
          <a
            href={buildHashHref({ name: 'timeline', query: {} })}
            className="font-serif text-xl font-semibold text-[#1C1917] hover:text-[#991B1B] transition-colors"
          >
            Black Library Chronicle
          </a>
          <p className="max-w-md text-xs leading-relaxed text-[#57534E]">
            Unofficial Warhammer 40,000 &amp; Horus Heresy Literary Archive charting{' '}
            <span className="tabular-nums">{totalWorks}</span> cataloged novels, novellas,
            anthologies, and <span className="tabular-nums">{audioWorksCount}</span> unabridged
            audio editions across in-universe history and real-world publication chronology.
          </p>
        </div>

        <div className="md:col-span-3 space-y-2.5">
          <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#78716C]">
            Archive Pages
          </h2>
          <ul className="space-y-1.5 text-xs text-[#44403C]">
            <li>
              <a
                href={buildHashHref({ name: 'timeline', query: {} })}
                className="hover:text-[#1C1917] hover:underline underline-offset-4"
              >
                Interactive History Timeline
              </a>
            </li>
            <li>
              <a
                href={buildHashHref({ name: 'timeline', query: { mode: 'ledger' } })}
                className="hover:text-[#1C1917] hover:underline underline-offset-4"
              >
                Chronological Ledger
              </a>
            </li>
            <li>
              <a
                href={buildHashHref({ name: 'eras' })}
                className="hover:text-[#1C1917] hover:underline underline-offset-4"
              >
                Five-Era Atlas
              </a>
            </li>
            <li>
              <a
                href={buildHashHref({ name: 'series' })}
                className="hover:text-[#1C1917] hover:underline underline-offset-4"
              >
                Series Reading Orders
              </a>
            </li>
            <li>
              <a
                href={buildHashHref({ name: 'reading-list' })}
                className="hover:text-[#1C1917] hover:underline underline-offset-4"
              >
                My Reading &amp; Listening List
              </a>
            </li>
            <li>
              <a
                href={buildHashHref({ name: 'dating-guide' })}
                className="hover:text-[#1C1917] hover:underline underline-offset-4"
              >
                Imperial Dating Guide
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-2.5">
          <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#78716C]">
            Imperial Epochs
          </h2>
          <ul className="space-y-1.5 text-xs text-[#44403C]">
            {IMPERIAL_ERAS.map((era) => (
              <li key={era.id}>
                <a
                  href={buildHashHref({ name: 'era-detail', eraId: era.id })}
                  className="hover:text-[#1C1917] hover:underline underline-offset-4"
                >
                  <span className="font-mono text-[#57534E] tabular-nums mr-1.5">
                    {era.romanNumeral}.
                  </span>
                  <span>{era.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
};
