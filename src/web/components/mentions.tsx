import type { Mentions } from '~/core/message';
import type { Server } from '~/web/context';

interface Suggestion {
  value: string;
  label: string;
}

function suggestionsOf(server: Server): Suggestion[] {
  return [
    { value: 'everyone', label: '@everyone' },
    { value: 'here', label: '@here' },
    ...server.roles
      .filter((role) => !role.everyone)
      .map(({ id, name }) => ({ value: `role:${id}`, label: `@${name}` })),
    ...server.members.map(({ id, name, username }) => ({
      value: `user:${id}`,
      label:
        name.toLowerCase() === username ? `@${name}` : `@${name} (${username})`,
    })),
  ];
}

export function MentionPicker({
  server,
  mentions = {},
  id = 'mention',
  script = true,
}: Readonly<{
  server: Server;
  mentions?: Mentions | undefined;
  id?: string;
  script?: boolean;
}>) {
  const suggestions = suggestionsOf(server);
  const labels = new Map(suggestions.map(({ value, label }) => [value, label]));
  const selected = [
    ...(mentions.everyone === true ? ['everyone'] : []),
    ...(mentions.here === true ? ['here'] : []),
    ...(mentions.roles ?? []).map((roleId) => `role:${roleId}`),
    ...(mentions.users ?? []).map((userId) => `user:${userId}`),
  ];

  return (
    <fieldset class="mentions">
      <legend>Mention</legend>
      <label htmlFor={`${id}-search`}>Search roles and members</label>
      <ul class="chips" aria-label="Mentioned">
        {selected.map((value) => (
          <li key={value}>
            <input type="hidden" name="mention" value={value} />
            {labels.get(value) ?? value}
            <button
              type="button"
              class="secondary outline"
              aria-label={`Remove ${labels.get(value) ?? value}`}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <input
        id={`${id}-search`}
        type="text"
        list={`${id}-suggestions`}
        placeholder="Type @ to search roles and members"
        autocomplete="off"
      />
      <datalist id={`${id}-suggestions`}>
        {suggestions.map(({ value, label }) => (
          <option key={value} value={label} data-mention={value} />
        ))}
      </datalist>
      {script && <script src="/mentions.js" defer />}
    </fieldset>
  );
}
