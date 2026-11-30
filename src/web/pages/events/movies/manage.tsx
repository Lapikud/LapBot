import type { MovieSuggestion } from '~/features/movies/model';
import { movieLabel } from '~/features/movies/rules';
import { Input, Select, Textarea } from '~/web/components/controls';
import { MentionPicker } from '~/web/components/mentions';
import { ChannelSelect } from '~/web/components/selectors';
import type { Server } from '~/web/context';

export function MovieNightForms({
  list,
  server,
}: Readonly<{ list: MovieSuggestion[]; server: Server }>) {
  return (
    <>
      <h2>Plan a movie night</h2>
      {list.length === 0 ? (
        <p>
          Suggest a movie first. Two suggestions are needed to let people vote.
        </p>
      ) : null}
      {list.length > 0 ? (
        <form method="post" action="/events/movies/night">
          <p class="hint">
            Pick a movie now or let people vote on one. New suggestions join an
            open vote until it closes or reaches 10 choices.
          </p>
          <Select label="Movie" name="movieId">
            {list.length >= 2 ? (
              <option value="">Let people vote</option>
            ) : null}
            {list.map((movie) => (
              <option key={movie.id} value={movie.id}>
                {movieLabel(movie)}
              </option>
            ))}
          </Select>
          <div class="fields">
            <Input
              label="Start"
              name="start"
              required
              placeholder="e.g. fri 19:00"
            />
            <Input label="Location" name="location" maxlength={200} />
            <Input label="Capacity" name="capacity" type="number" min={1} />
          </div>
          <Input
            label="Message title"
            name="title"
            maxlength={200}
            placeholder="Default: movie night and title"
            help="Leave empty to use the movie night title."
          />
          <Textarea
            label="Message description"
            name="description"
            rows={3}
            maxlength={1500}
            placeholder="Default: movie details or voting instructions"
            help="Leave empty to use the movie details or voting instructions."
          />
          <Input
            label="Vote closes"
            name="closes"
            id="movie-night-closes"
            placeholder="Default: when the movie night starts"
            help="Used only when people vote on the movie."
          />
          <ChannelSelect server={server} id="movie-night-channel" />
          <MentionPicker server={server} id="movie-night-mention" />
          <button type="submit">Post movie night</button>
        </form>
      ) : null}
      {list.length >= 2 ? (
        <details>
          <summary>Start a vote without scheduling a night</summary>
          <p class="hint">
            Vote on a movie now and schedule the night later. New suggestions
            join while voting is open, up to 10 choices.
          </p>
          <form method="post" action="/events/movies/vote">
            <div class="fields">
              <ChannelSelect server={server} id="movie-vote-channel" />
              <Input
                label="Starting choices"
                name="count"
                type="number"
                min={2}
                max={10}
                value={5}
              />
              <Input
                label="Closes"
                name="closes"
                id="movie-vote-closes"
                placeholder="Default: 2 days"
              />
            </div>
            <MentionPicker
              server={server}
              id="movie-vote-mention"
              script={false}
            />
            <button type="submit">Start vote</button>
          </form>
        </details>
      ) : null}
    </>
  );
}

export function WatchedList({
  history,
  date,
}: Readonly<{
  history: ReadonlyArray<{
    title: string;
    year: number | null;
    watchedAt: Date | null;
  }>;
  date: (value: Date | null) => string;
}>) {
  return (
    <>
      <h2>Watched</h2>
      {history.length === 0 ? (
        <p>Nothing watched yet.</p>
      ) : (
        <div class="table-wrapper" tabIndex={0}>
          <table>
            <tbody>
              {history.map((movie) => (
                <tr key={`${movie.title}:${String(movie.watchedAt)}`}>
                  <td>{movieLabel(movie)}</td>
                  <td>{date(movie.watchedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
