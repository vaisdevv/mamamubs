import { topics, type Snapshot, type Season, visible } from './contracts';
export const symbols = ['❤️', '👏', '😂', '🔥', '💡'] as const;
export const meanings = ['Love', 'Applause', 'Funny', 'Fire', 'Good idea'];
export type Emoji = (typeof symbols)[number];
export type Profile = Partial<
  Record<'name' | 'course' | 'year' | 'faculty' | 'residence' | 'email' | 'phone' | 'interest', string>
>;
export type Message = {
  id: string;
  alias: string;
  body: string;
  topic: string;
  reference: string | null;
  created_at: string;
  answer: string | null;
};
export type Broadcast = { id: string; title: string; started: number; focus: string | null };
export type Room = { messages: (Message & { counts: number[] })[]; live: Broadcast | null; chat: boolean };
export function references(s: Snapshot, season: Season = s.season) {
  const f = visible(season, s.flags);
  const links = new Map<string, string>([
    ['/', 'Home'],
    ['/meet', 'Meet Hadilah'],
    ['/agenda', 'Agenda'],
    ['/voice', 'Campus Voice'],
    ['/join', 'Join In'],
  ]);
  topics.slice(0, 3).forEach((t, i) => links.set('/agenda?topic=' + i, t));
  if (f.quiz) links.set('/quiz', 'Quiz');
  if (f.issues) links.set('/voice?tab=issues', 'Fix My Campus');
  if (f.ask) links.set('/voice?tab=ask', 'Ask Hadilah');
  if (f.play) links.set('/voice?tab=play', 'Play');
  if (f.kit) links.set('/kit', 'Share Kit');
  if (f.events) links.set('/events', 'Events');
  if (f.opportunities) links.set('/opportunities', 'Opportunities');
  for (const i of s.items) {
    const tab = i.kind === 'issue' ? 'issues' : 'ask';
    if (f[tab]) links.set('/voice?tab=' + tab + '#item-' + i.id, i.body.slice(0, 80));
  }
  for (const p of s.posts)
    if (p.season === season) {
      if (f.journal && p.category === 'journal') links.set('/meet#post-' + p.id, p.title);
      if (f.opportunities && p.category === 'opportunity') links.set('/opportunities#post-' + p.id, p.title);
    }
  return links;
}
export function visibleMessages(s: Snapshot, now: number) {
  if (!s.flags.chat) return [];
  return (s.messages ?? []).filter((m) => new Date(m.created_at).getTime() > now - 7 * 86400000);
}
export function publicSnapshot(s: Snapshot): Snapshot {
  return { season: s.season, flags: s.flags, posts: s.posts, items: s.items, poll: s.poll };
}
export function pollingDelay(live: boolean, quiet: number, low: boolean, jitter: number) {
  return Math.floor(
    (low ? 30000 : live ? 4500 : Math.min(24000, 7500 + quiet * 2500)) * (0.9 + jitter * 0.2),
  );
}
