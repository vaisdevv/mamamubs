export type { Action } from './schema';
export const seasons = ['pre-campaign', 'campaign', 'polling-week', 'after'] as const;
export const roles = ['candidate', 'manager', 'publicity', 'mobilisation', 'operator'] as const;
export type Role = (typeof roles)[number];
export type Season = (typeof seasons)[number];
export const paths = [
  '/',
  '/meet',
  '/agenda',
  '/voice',
  '/quiz',
  '/join',
  '/events',
  '/privacy',
  '/staff',
  '/opportunities',
  '/vote-day',
  '/kit',
  '/chat',
] as const;
export type Path = (typeof paths)[number];
export const topics = ['Wi-Fi and data', 'Canteen prices', 'Internships and jobs', 'Other'] as const;
export const defaults = {
  issues: true,
  ask: true,
  quiz: true,
  journal: true,
  invites: true,
  play: false,
  kit: false,
  events: false,
  commitments: false,
  opportunities: false,
  pledge: false,
  buddy: false,
  endorsements: false,
  merch: false,
  match: false,
  tracker: false,
  live: false,
  chat: true,
  ambassadors: false,
  polling: false,
};
export type Flags = typeof defaults;
export const sections = ['Today', 'Inbox', 'People', 'Publish', 'Results'] as const;
export function permissions(role?: Role) {
  const manage = role === 'candidate' || role === 'manager',
    edit = manage || role === 'publicity',
    people = manage || role === 'mobilisation';
  return { manage, edit, people, views: sections.filter((x) => (x === 'People' ? people : edit)) };
}
export function visible(season: Season, flags: Flags) {
  const after = season === 'after',
    active = season === 'campaign' || season === 'polling-week';
  return {
    ...flags,
    ask: !after && flags.ask,
    quiz: !after && flags.quiz,
    play: !after && flags.play,
    invites: !after && flags.invites,
    kit: !after && flags.kit,
    events: !after && flags.events,
    opportunities: !after && flags.opportunities,
    ...{
      pledge: active && flags.pledge,
      buddy: active && flags.pledge && flags.buddy,
      endorsements: active && flags.endorsements,
      merch: active && flags.merch,
      match: active && flags.match,
      commitments: active && flags.commitments,
      tracker: after && flags.tracker,
      live: !after && flags.live,
      ambassadors: active && flags.ambassadors,
      polling: season === 'polling-week' && flags.polling,
    },
  };
}
export type Item = {
  id: string;
  kind: string;
  topic: string;
  body: string;
  private?: boolean;
  alias?: string;
  reference?: string;
  answer?: string;
  votes: number;
  state?: string;
};
export type Post = { id: string; title: string; body: string; category: string; season: Season };
export type Snapshot = {
  messages?: import('./community').Message[];
  season: Season;
  flags: Flags;
  posts: Post[];
  items: Item[];
  poll: number[];
};
export type Team = {
  role: Role;
  profiles: { details: import('./community').Profile }[];
  inbox: Item[];
  people: { name: string; phone: string; volunteer: boolean }[];
  metrics: { name: string; total: number }[];
  audit: { action: string; created_at: string }[];
  feedback: { comment: string; page: string; season: string }[];
};
export type State = Snapshot & {
  publicOnly?: boolean;
  editorial?: import('./server/editorial').Editorial;
  csrf: string;
  preview: boolean;
  locked: boolean;
  local: boolean;
  contacts: boolean;
  writable: boolean;
  challenge?: string;
  team?: Team;
  offline?: boolean;
  profilePolicy?: 'demo' | 'approved' | null;
  liveReady?: boolean;
  broadcast?: import('./community').Broadcast | null;
};
export function initial(): Snapshot {
  return { season: 'pre-campaign', flags: { ...defaults }, items: [], posts: [], poll: [0, 0, 0] };
}
