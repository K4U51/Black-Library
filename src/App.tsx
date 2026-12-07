/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { ChronologicalLedger } from './components/ChronologicalLedger';
import { DatingGuidePage } from './components/DatingGuidePage';
import { DossierDrawer } from './components/DossierDrawer';
import { EraAtlasView } from './components/EraAtlasView';
import { EraDetailPage } from './components/EraDetailPage';
import { ExhibitionHero } from './components/ExhibitionHero';
import { FilterToolbar } from './components/FilterToolbar';
import { HorizontalTimeline } from './components/HorizontalTimeline';
import { NotFoundPage } from './components/NotFoundPage';
import { ReadingListView } from './components/ReadingListView';
import { SeriesDetailPage } from './components/SeriesDetailPage';
import { SeriesIndexView } from './components/SeriesIndexView';
import { SiteFooter } from './components/SiteFooter';
import { TopBar } from './components/TopBar';
import { WorkDetailPage } from './components/WorkDetailPage';
import { ALL_FACTIONS, ALL_SERIES, ALL_WORKS } from './data/catalog';
import { IMPERIAL_ERAS } from './data/eras';
import {
  EraId,
  ReadingStatus,
  TimelineAxis,
  TimelineDisplayMode,
  TimelineEntry,
  TimelineFilters,
} from './types/timeline';
import {
  AppRoute,
  buildHashHref,
  parseHashRoute,
  resolveSeriesBySlug,
  TimelineRouteQuery,
} from './utils/router';
import {
  computeTimelineLayout,
  filterEntries,
  sortEntriesByAxis,
  ZoomDensity,
} from './utils/timelineEngine';

const STORAGE_STATUS_KEY = 'bl_chronicle_status_v1';
const STORAGE_BOOKMARKS_KEY = 'bl_chronicle_bookmarks_v1';

const DEFAULT_FILTERS: TimelineFilters = {
  searchQuery: '',
  eraId: 'all',
  formatFilter: 'all',
  faction: 'all',
  series: 'all',
  onlyBookmarked: false,
  readingStatus: 'all',
};

function loadInitialStatus(): Record<string, ReadingStatus> {
  try {
    const raw = window.localStorage.getItem(STORAGE_STATUS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ReadingStatus>) : {};
  } catch {
    return {};
  }
}

function loadInitialBookmarks(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_BOOKMARKS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function queryToState(query: TimelineRouteQuery): {
  axis: TimelineAxis;
  displayMode: TimelineDisplayMode;
  filters: TimelineFilters;
  focusedEraId: EraId;
} {
  return {
    axis: query.axis ?? 'imperial',
    displayMode: query.mode ?? 'horizontal',
    focusedEraId: query.era ?? 'great-crusade',
    filters: {
      ...DEFAULT_FILTERS,
      eraId: query.era ?? 'all',
      formatFilter: query.format ?? 'all',
      series: query.series ?? 'all',
      faction: query.faction ?? 'all',
      searchQuery: query.q ?? '',
    },
  };
}

function stateToQuery(
  axis: TimelineAxis,
  displayMode: TimelineDisplayMode,
  filters: TimelineFilters
): TimelineRouteQuery {
  const q: TimelineRouteQuery = {};
  if (axis !== 'imperial') q.axis = axis;
  if (displayMode !== 'horizontal') q.mode = displayMode;
  if (filters.eraId !== 'all') q.era = filters.eraId;
  if (filters.formatFilter !== 'all') q.format = filters.formatFilter;
  if (filters.series !== 'all') q.series = filters.series;
  if (filters.faction !== 'all') q.faction = filters.faction;
  if (filters.searchQuery.trim()) q.q = filters.searchQuery.trim();
  return q;
}

export default function App() {
  const initialRoute = useMemo(() => parseHashRoute(window.location.hash), []);
  const initialTimelineState = useMemo(
    () => queryToState(initialRoute.name === 'timeline' ? initialRoute.query : {}),
    [initialRoute]
  );

  const [route, setRoute] = useState<AppRoute>(initialRoute);
  const [axis, setAxis] = useState<TimelineAxis>(initialTimelineState.axis);
  const [displayMode, setDisplayMode] = useState<TimelineDisplayMode>(
    initialTimelineState.displayMode
  );
  const [zoom, setZoom] = useState<ZoomDensity>('standard');
  const [filters, setFilters] = useState<TimelineFilters>(initialTimelineState.filters);
  const [focusedEraId, setFocusedEraId] = useState<EraId>(initialTimelineState.focusedEraId);
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);

  const [scrollToTarget, setScrollToTarget] = useState<{
    xPx: number;
    nonce: number;
  } | null>(null);

  const [statusMap, setStatusMap] = useState<Record<string, ReadingStatus>>(loadInitialStatus);
  const [bookmarks, setBookmarks] = useState<string[]>(loadInitialBookmarks);

  // Sync browser hash navigation (Back / Forward / <a href="#/...">)
  useEffect(() => {
    const handleHashChange = () => {
      const next = parseHashRoute(window.location.hash);
      setRoute(next);
      setSelectedEntryId(null);

      if (next.name === 'timeline') {
        const synced = queryToState(next.query);
        setAxis(synced.axis);
        setDisplayMode(synced.displayMode);
        setFilters(synced.filters);
        if (next.query.era) {
          setFocusedEraId(next.query.era);
        }
      } else {
        window.scrollTo({ top: 0 });
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Update browser document title per webpage route
  useEffect(() => {
    const baseTitle = 'Black Library Chronicle';
    let pageTitle = `${baseTitle} — Warhammer 40,000 Literary History Timeline`;

    if (route.name === 'eras') {
      pageTitle = `Five-Era Atlas — ${baseTitle}`;
    } else if (route.name === 'era-detail') {
      const era = IMPERIAL_ERAS.find((e) => e.id === route.eraId);
      pageTitle = era ? `${era.romanNumeral}. ${era.title} — ${baseTitle}` : baseTitle;
    } else if (route.name === 'series') {
      pageTitle = `Series & Reading Orders — ${baseTitle}`;
    } else if (route.name === 'series-detail') {
      const seriesName = resolveSeriesBySlug(route.slug, ALL_SERIES);
      pageTitle = seriesName ? `${seriesName} Reading Order — ${baseTitle}` : `Series — ${baseTitle}`;
    } else if (route.name === 'work-detail') {
      const entry = ALL_WORKS.find((w) => w.id === route.workId);
      pageTitle = entry ? `${entry.title} by ${entry.author} — ${baseTitle}` : `Record Not Found — ${baseTitle}`;
    } else if (route.name === 'reading-list') {
      pageTitle = `My Reading & Listening List — ${baseTitle}`;
    } else if (route.name === 'dating-guide') {
      pageTitle = `Imperial Dating Guide — ${baseTitle}`;
    } else if (route.name === 'not-found') {
      pageTitle = `Record Not Found — ${baseTitle}`;
    }

    document.title = pageTitle;
  }, [route]);

  // Keep timeline URL query in sync without creating noisy history entries on every filter keystroke
  const syncTimelineUrl = (
    nextAxis: TimelineAxis,
    nextMode: TimelineDisplayMode,
    nextFilters: TimelineFilters
  ) => {
    if (route.name !== 'timeline') return;
    const href = buildHashHref({
      name: 'timeline',
      query: stateToQuery(nextAxis, nextMode, nextFilters),
    });
    if (window.location.hash !== href) {
      window.history.replaceState(null, '', href);
    }
  };

  const navigateTo = (nextRoute: AppRoute) => {
    const href = buildHashHref(nextRoute);
    if (window.location.hash !== href) {
      window.location.hash = href;
    } else {
      setRoute(nextRoute);
    }
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STATUS_KEY, JSON.stringify(statusMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [statusMap]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookmarks]);

  const filteredEntries = useMemo(
    () => filterEntries(ALL_WORKS, filters, statusMap, bookmarks),
    [filters, statusMap, bookmarks]
  );

  const sortedFilteredEntries = useMemo(
    () => sortEntriesByAxis(filteredEntries, axis),
    [filteredEntries, axis]
  );

  const layout = useMemo(
    () => computeTimelineLayout(sortedFilteredEntries, axis, zoom),
    [sortedFilteredEntries, axis, zoom]
  );

  const eraWorkCounts = useMemo(() => {
    const counts: Record<EraId, number> = {
      'great-crusade': 0,
      'horus-heresy': 0,
      'scouring-interregnum': 0,
      'time-of-ending': 0,
      'era-indomitus': 0,
    };
    for (const w of ALL_WORKS) {
      counts[w.eraId] = (counts[w.eraId] ?? 0) + 1;
    }
    return counts;
  }, []);

  const totalAudioCount = useMemo(
    () => ALL_WORKS.filter((w) => w.hasAudiobook).length,
    []
  );

  const filteredAudioCount = useMemo(
    () => sortedFilteredEntries.filter((w) => w.hasAudiobook).length,
    [sortedFilteredEntries]
  );

  const selectedEntry = useMemo(
    () => ALL_WORKS.find((w) => w.id === selectedEntryId) ?? null,
    [selectedEntryId]
  );

  const readingListCount = useMemo(() => {
    const ids = new Set(bookmarks);
    for (const [id, st] of Object.entries(statusMap)) {
      if (st !== 'unread') ids.add(id);
    }
    return ids.size;
  }, [bookmarks, statusMap]);

  const handleChangeAxis = (nextAxis: TimelineAxis) => {
    setAxis(nextAxis);
    syncTimelineUrl(nextAxis, displayMode, filters);
  };

  const handleChangeDisplayMode = (nextMode: TimelineDisplayMode) => {
    setDisplayMode(nextMode);
    syncTimelineUrl(axis, nextMode, filters);
  };

  const handleUpdateFilters = (patch: Partial<TimelineFilters>) => {
    const nextFilters = { ...filters, ...patch };
    setFilters(nextFilters);
    syncTimelineUrl(axis, displayMode, nextFilters);
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    syncTimelineUrl(axis, displayMode, DEFAULT_FILTERS);
  };

  const triggerScrollToX = (xPx: number) => {
    setScrollToTarget({ xPx, nonce: Date.now() + Math.random() });
  };

  const handleJumpToEra = (eraId: EraId) => {
    setFocusedEraId(eraId);
    if (route.name !== 'timeline') {
      navigateTo({ name: 'timeline', query: { era: eraId } });
      return;
    }

    let nextFilters = filters;
    if (filters.eraId !== 'all' && filters.eraId !== eraId) {
      nextFilters = { ...filters, eraId: 'all' };
      setFilters(nextFilters);
      syncTimelineUrl(axis, displayMode, nextFilters);
    }

    const band = layout.eraBands.find((b) => b.id === eraId);
    if (band) {
      triggerScrollToX(band.xStart + 28);
    } else {
      const fallback = { ...nextFilters, eraId };
      setFilters(fallback);
      syncTimelineUrl(axis, displayMode, fallback);
    }
  };

  const handleFilterEra = (eraId: EraId | 'all') => {
    const nextFilters = { ...filters, eraId };
    setFilters(nextFilters);
    if (eraId !== 'all') {
      setFocusedEraId(eraId);
    }
    syncTimelineUrl(axis, displayMode, nextFilters);
  };

  const handleSelectEntry = (entry: TimelineEntry) => {
    setSelectedEntryId(entry.id);
    setFocusedEraId(entry.eraId);
    const positioned = layout.items.find((i) => i.entry.id === entry.id);
    if (positioned && route.name === 'timeline' && displayMode === 'horizontal') {
      triggerScrollToX(positioned.xPx);
    }
  };

  const handleSetStatus = (id: string, status: ReadingStatus) => {
    setStatusMap((prev) => ({ ...prev, [id]: status }));
  };

  const handleCycleStatus = (id: string) => {
    const cur = statusMap[id] ?? 'unread';
    const next: ReadingStatus =
      cur === 'unread' ? 'reading' : cur === 'reading' ? 'completed' : 'unread';
    handleSetStatus(id, next);
  };

  const handleToggleBookmark = (id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleJumpToSeriesOnTimeline = (seriesName: string) => {
    navigateTo({ name: 'timeline', query: { series: seriesName } });
  };

  const handleExploreEraFromAtlas = (eraId: EraId) => {
    navigateTo({ name: 'timeline', query: { era: eraId } });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#1C1917]">
      <TopBar route={route} readingListCount={readingListCount} />

      <main className="flex-1">
        {route.name === 'timeline' && (
          <>
            <ExhibitionHero
              focusedEraId={filters.eraId !== 'all' ? filters.eraId : focusedEraId}
              selectedEraFilter={filters.eraId}
              axis={axis}
              onJumpToEra={handleJumpToEra}
              onFilterEra={handleFilterEra}
              eraWorkCounts={eraWorkCounts}
              totalWorks={ALL_WORKS.length}
            />

            <FilterToolbar
              axis={axis}
              onChangeAxis={handleChangeAxis}
              displayMode={displayMode}
              onChangeDisplayMode={handleChangeDisplayMode}
              zoom={zoom}
              onChangeZoom={setZoom}
              filters={filters}
              onUpdateFilters={handleUpdateFilters}
              onResetFilters={handleResetFilters}
              allFactions={ALL_FACTIONS}
              allSeries={ALL_SERIES}
              filteredCount={sortedFilteredEntries.length}
              totalCount={ALL_WORKS.length}
              audioCount={filteredAudioCount}
            />

            {displayMode === 'horizontal' ? (
              <HorizontalTimeline
                layout={layout}
                axis={axis}
                zoom={zoom}
                selectedEntryId={selectedEntryId}
                scrollToTarget={scrollToTarget}
                statusMap={statusMap}
                bookmarks={bookmarks}
                onSelectEntry={handleSelectEntry}
                onActiveEraChange={setFocusedEraId}
                onResetFilters={handleResetFilters}
              />
            ) : (
              <ChronologicalLedger
                entries={sortedFilteredEntries}
                axis={axis}
                selectedEntryId={selectedEntryId}
                statusMap={statusMap}
                bookmarks={bookmarks}
                onSelectEntry={handleSelectEntry}
                onToggleBookmark={handleToggleBookmark}
                onCycleStatus={handleCycleStatus}
                onResetFilters={handleResetFilters}
              />
            )}
          </>
        )}

        {route.name === 'eras' && (
          <EraAtlasView
            entries={ALL_WORKS}
            onExploreEraOnTimeline={handleExploreEraFromAtlas}
          />
        )}

        {route.name === 'era-detail' && (
          <EraDetailPage
            eraId={route.eraId}
            allEntries={ALL_WORKS}
            statusMap={statusMap}
            onCycleStatus={handleCycleStatus}
          />
        )}

        {route.name === 'series' && (
          <SeriesIndexView
            entries={ALL_WORKS}
            statusMap={statusMap}
            onSelectEntry={handleSelectEntry}
            onJumpToSeriesOnTimeline={handleJumpToSeriesOnTimeline}
          />
        )}

        {route.name === 'series-detail' && (
          <SeriesDetailPage
            slug={route.slug}
            allEntries={ALL_WORKS}
            allSeries={ALL_SERIES}
            statusMap={statusMap}
            onCycleStatus={handleCycleStatus}
          />
        )}

        {route.name === 'work-detail' && (
          <WorkDetailPage
            workId={route.workId}
            allEntries={ALL_WORKS}
            axis={axis}
            statusMap={statusMap}
            bookmarks={bookmarks}
            onSetStatus={handleSetStatus}
            onToggleBookmark={handleToggleBookmark}
          />
        )}

        {route.name === 'reading-list' && (
          <ReadingListView
            allEntries={ALL_WORKS}
            statusMap={statusMap}
            bookmarks={bookmarks}
            onSelectEntry={handleSelectEntry}
            onSetStatus={handleSetStatus}
            onToggleBookmark={handleToggleBookmark}
            onGoToTimeline={() => navigateTo({ name: 'timeline', query: {} })}
          />
        )}

        {route.name === 'dating-guide' && <DatingGuidePage allEntries={ALL_WORKS} />}

        {route.name === 'not-found' && <NotFoundPage rawPath={route.rawPath} />}
      </main>

      <SiteFooter totalWorks={ALL_WORKS.length} audioWorksCount={totalAudioCount} />

      <DossierDrawer
        entry={selectedEntry}
        allEntries={ALL_WORKS}
        axis={axis}
        status={selectedEntry ? statusMap[selectedEntry.id] ?? 'unread' : 'unread'}
        isBookmarked={selectedEntry ? bookmarks.includes(selectedEntry.id) : false}
        onClose={() => setSelectedEntryId(null)}
        onSetStatus={handleSetStatus}
        onToggleBookmark={handleToggleBookmark}
        onNavigateEntry={handleSelectEntry}
      />
    </div>
  );
}
