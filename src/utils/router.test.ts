import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_SERIES } from '../data/catalog';
import {
  buildHashHref,
  parseHashRoute,
  resolveSeriesBySlug,
  slugifySeries,
} from './router';

test('slugifySeries handles punctuation and resolves every catalog series uniquely', () => {
  assert.equal(slugifySeries('Gaunt’s Ghosts'), 'gaunts-ghosts');
  assert.equal(slugifySeries('Horus Heresy: Characters'), 'horus-heresy-characters');
  assert.equal(slugifySeries('T’au Chronicles'), 'tau-chronicles');

  const seenSlugs = new Set<string>();
  for (const name of ALL_SERIES) {
    const slug = slugifySeries(name);
    assert.ok(slug.length > 0, `Empty slug for ${name}`);
    assert.equal(seenSlugs.has(slug), false, `Duplicate slug ${slug} for ${name}`);
    seenSlugs.add(slug);
    assert.equal(resolveSeriesBySlug(slug, ALL_SERIES), name);
  }
});

test('parseHashRoute parses all webpage routes and timeline query parameters', () => {
  assert.deepEqual(parseHashRoute(''), { name: 'timeline', query: {} });
  assert.deepEqual(parseHashRoute('#/'), { name: 'timeline', query: {} });

  assert.deepEqual(
    parseHashRoute('#/timeline?axis=publication&mode=ledger&era=horus-heresy&format=audio-drama&series=Eisenhorn'),
    {
      name: 'timeline',
      query: {
        axis: 'publication',
        mode: 'ledger',
        era: 'horus-heresy',
        format: 'audio-drama',
        series: 'Eisenhorn',
      },
    }
  );

  assert.deepEqual(parseHashRoute('#/eras'), { name: 'eras' });
  assert.deepEqual(parseHashRoute('#/eras/horus-heresy'), {
    name: 'era-detail',
    eraId: 'horus-heresy',
  });
  assert.deepEqual(parseHashRoute('#/series/gaunts-ghosts'), {
    name: 'series-detail',
    slug: 'gaunts-ghosts',
  });
  assert.deepEqual(parseHashRoute('#/works/hh-01-horus-rising'), {
    name: 'work-detail',
    workId: 'hh-01-horus-rising',
  });
  assert.deepEqual(parseHashRoute('#/reading-list'), { name: 'reading-list' });
  assert.deepEqual(parseHashRoute('#/dating-guide'), { name: 'dating-guide' });

  const unknown = parseHashRoute('#/eras/unknown-epoch');
  assert.equal(unknown.name, 'not-found');
});

test('buildHashHref serializes clean round-trip URLs', () => {
  assert.equal(buildHashHref({ name: 'timeline', query: {} }), '#/timeline');
  assert.equal(
    buildHashHref({
      name: 'timeline',
      query: { axis: 'publication', mode: 'ledger', era: 'era-indomitus' },
    }),
    '#/timeline?axis=publication&mode=ledger&era=era-indomitus'
  );
  assert.equal(
    buildHashHref({ name: 'work-detail', workId: 'hh-01-horus-rising' }),
    '#/works/hh-01-horus-rising'
  );
  assert.equal(
    buildHashHref({ name: 'series-detail', slug: 'the-horus-heresy' }),
    '#/series/the-horus-heresy'
  );
});
