import React from 'react';
import { buildHashHref } from '../utils/router';

interface NotFoundPageProps {
  rawPath: string;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ rawPath }) => {
  return (
    <section
      aria-label="Archive Record Not Found"
      className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-xl rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-8 text-center">
        <p className="font-mono text-xs text-[#991B1B]">ARCHIVE RECORD 404</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917]">
          Catalog Page Not Found
        </h1>
        <p className="mt-2 text-sm text-[#44403C]">
          No page exists at <span className="font-mono text-[#1C1917]">{rawPath}</span>. Choose an
          archive section below to continue browsing.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={buildHashHref({ name: 'timeline', query: {} })}
            className="rounded-sm bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#991B1B] transition-colors"
          >
            History Timeline
          </a>
          <a
            href={buildHashHref({ name: 'eras' })}
            className="rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] px-4 py-2 text-xs font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors"
          >
            Era Atlas
          </a>
          <a
            href={buildHashHref({ name: 'series' })}
            className="rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] px-4 py-2 text-xs font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors"
          >
            Series Index
          </a>
        </div>
      </div>
    </section>
  );
};
