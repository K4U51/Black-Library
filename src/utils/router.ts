import {
  EraId,
  FormatFilter,
  TimelineAxis,
  TimelineDisplayMode,
} from '../types/timeline';

export interface TimelineRouteQuery {
  axis?: TimelineAxis;
  mode?: TimelineDisplayMode;
  era?: EraId;
  series?: string;
  format?: FormatFilter;
  faction?: string;
  q?: string;
}

export type AppRoute =
  | { name: 'timeline'; query: TimelineRouteQuery }
  | { name: 'eras' }
  | { name: 'era-detail'; eraId: EraId }
  | { name: 'series' }
  | { name: 'series-detail'; slug: string }
  | { name: 'work-detail'; workId: string }
  | { name: 'reading-list' }
  | { name: 'dating-guide' }
  | { name: 'not-found'; rawPath: string };

const VALID_ERA_IDS = new Set<EraId>([
  'great-crusade',
  'horus-heresy',
  'scouring-interregnum',
  'time-of-ending',
  'era-indomitus',
]);

const VALID_FORMATS = new Set<FormatFilter>([
  'all',
  'novel',
  'novella',
  'anthology',
  'audio-drama',
  'has-audiobook',
]);

export function slugifySeries(seriesName: string): string {
  return seriesName
    .toLowerCase()
    .normalize('NFKD')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function resolveSeriesBySlug(slug: string, allSeries: string[]): string | null {
  const normalized = slug.trim().toLowerCase();
  return allSeries.find((name) => slugifySeries(name) === normalized) ?? null;
}

export function parseHashRoute(hash: string): AppRoute {
  const stripped = hash.replace(/^#/, '').trim();
  if (!stripped || stripped === '/') {
    return { name: 'timeline', query: {} };
  }

  const [rawPathPart, rawSearchPart = ''] = stripped.split('?');
  const path = rawPathPart.startsWith('/') ? rawPathPart : `/${rawPathPart}`;
  const segments = path.split('/').filter(Boolean);

  if (segments.length === 0 || (segments.length === 1 && segments[0] === 'timeline')) {
    const params = new URLSearchParams(rawSearchPart);
    const query: TimelineRouteQuery = {};

    const axis = params.get('axis');
    if (axis === 'imperial' || axis === 'publication') {
      query.axis = axis;
    }

    const mode = params.get('mode');
    if (mode === 'horizontal' || mode === 'ledger') {
      query.mode = mode;
    }

    const era = params.get('era');
    if (era && VALID_ERA_IDS.has(era as EraId)) {
      query.era = era as EraId;
    }

    const format = params.get('format');
    if (format && VALID_FORMATS.has(format as FormatFilter) && format !== 'all') {
      query.format = format as FormatFilter;
    }

    const series = params.get('series');
    if (series && series.trim()) {
      query.series = series.trim();
    }

    const faction = params.get('faction');
    if (faction && faction.trim()) {
      query.faction = faction.trim();
    }

    const q = params.get('q');
    if (q && q.trim()) {
      query.q = q.trim();
    }

    return { name: 'timeline', query };
  }

  if (segments[0] === 'eras') {
    if (segments.length === 1) {
      return { name: 'eras' };
    }
    if (segments.length === 2 && VALID_ERA_IDS.has(segments[1] as EraId)) {
      return { name: 'era-detail', eraId: segments[1] as EraId };
    }
    return { name: 'not-found', rawPath: path };
  }

  if (segments[0] === 'series') {
    if (segments.length === 1) {
      return { name: 'series' };
    }
    if (segments.length === 2) {
      return { name: 'series-detail', slug: decodeURIComponent(segments[1]) };
    }
    return { name: 'not-found', rawPath: path };
  }

  if (segments[0] === 'works' && segments.length === 2) {
    return { name: 'work-detail', workId: decodeURIComponent(segments[1]) };
  }

  if (segments[0] === 'reading-list' && segments.length === 1) {
    return { name: 'reading-list' };
  }

  if (segments[0] === 'dating-guide' && segments.length === 1) {
    return { name: 'dating-guide' };
  }

  return { name: 'not-found', rawPath: path };
}

export function buildHashHref(route: AppRoute): string {
  switch (route.name) {
    case 'timeline': {
      const params = new URLSearchParams();
      if (route.query.axis && route.query.axis !== 'imperial') {
        params.set('axis', route.query.axis);
      }
      if (route.query.mode && route.query.mode !== 'horizontal') {
        params.set('mode', route.query.mode);
      }
      if (route.query.era) {
        params.set('era', route.query.era);
      }
      if (route.query.format && route.query.format !== 'all') {
        params.set('format', route.query.format);
      }
      if (route.query.series && route.query.series !== 'all') {
        params.set('series', route.query.series);
      }
      if (route.query.faction && route.query.faction !== 'all') {
        params.set('faction', route.query.faction);
      }
      if (route.query.q && route.query.q.trim()) {
        params.set('q', route.query.q.trim());
      }
      const qs = params.toString();
      return qs ? `#/timeline?${qs}` : '#/timeline';
    }
    case 'eras':
      return '#/eras';
    case 'era-detail':
      return `#/eras/${route.eraId}`;
    case 'series':
      return '#/series';
    case 'series-detail':
      return `#/series/${encodeURIComponent(route.slug)}`;
    case 'work-detail':
      return `#/works/${encodeURIComponent(route.workId)}`;
    case 'reading-list':
      return '#/reading-list';
    case 'dating-guide':
      return '#/dating-guide';
    case 'not-found':
      return '#/timeline';
  }
}
