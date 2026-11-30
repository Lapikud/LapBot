import { renderToString } from 'hono/jsx/dom/server';
import { expect, it } from 'vitest';
import type { MovieSuggestion } from '~/features/movies/model';
import { MovieNightForms } from '~/web/pages/events/movies/manage';
import { serverOf } from '~/web/context';

const server = serverOf([], [], []);
const movie = (id: number): MovieSuggestion => ({
  id,
  guildId: 'g',
  title: `Movie ${id}`,
  normalizedTitle: `movie ${id}`,
  year: null,
  note: null,
  suggestedBy: 'u',
  tmdbId: null,
  overview: null,
  posterUrl: null,
  trailerUrl: null,
  links: [],
  createdAt: new Date(),
  removedAt: null,
});

it('offers a fixed movie night with one suggestion and voting once two exist', () => {
  const one = renderToString(MovieNightForms({ list: [movie(1)], server }));
  const two = renderToString(
    MovieNightForms({ list: [movie(1), movie(2)], server }),
  );

  expect(one).toContain('action="/events/movies/night"');
  expect(one).not.toContain('Let people vote');
  expect(one).not.toContain('action="/events/movies/vote"');
  expect(two).toContain('Let people vote');
  expect(two).toContain('Start a vote without scheduling a night');
  expect(two).toContain('action="/events/movies/vote"');
});

it('asks for a suggestion before showing a movie night form', () => {
  const empty = renderToString(MovieNightForms({ list: [], server }));

  expect(empty).toContain('Suggest a movie first');
  expect(empty).not.toContain('action="/events/movies/night"');
});
