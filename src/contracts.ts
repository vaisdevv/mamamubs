import { z } from 'zod';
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
  opportunities: false,
  pledge: false,
  buddy: false,
  endorsements: false,
  merch: false,
  match: false,
  tracker: false,
  live: false,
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
      tracker: after && flags.tracker,
      live: active && flags.live,
      ambassadors: active && flags.ambassadors,
      polling: season === 'polling-week' && flags.polling,
    },
  };
}
const line = z
  .string()
  .trim()
  .min(3)
  .max(500)
  .refine(
    (v) =>
      !/[\p{Cc}\p{Cf}]/u.test(v.replaceAll('\n', '').replaceAll('\r', '')) && !/(?:\d[ .()+-]*){8}/.test(v),
    'Leave out contacts',
  );
const topic = z.enum(topics),
  key = z.uuid(),
  season = z.enum(seasons);
export const flagSchema = z.strictObject(
  Object.fromEntries(Object.keys(defaults).map((k) => [k, z.boolean()])) as Record<keyof Flags, z.ZodBoolean>,
);
export const requestSchema = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('unlock'), code: z.string().min(1).max(128) }),
  z.strictObject({ action: z.literal('simulate'), season }),
  z.strictObject({ action: z.literal('feedback'), key, page: z.enum(paths), comment: line }),
  z.strictObject({
    action: z.literal('login'),
    email: z.email().max(254),
    password: z.string().min(8).max(256),
    otp: z.string().regex(/^\d{6}$/),
  }),
  z.strictObject({ action: z.literal('fixture'), role: z.enum(roles) }),
  z.strictObject({ action: z.literal('logout') }),
  z.strictObject({
    action: z.literal('submit'),
    key,
    kind: z.enum(['issue', 'question', 'visit']),
    topic,
    body: line,
    private: z.boolean(),
  }),
  z.strictObject({ action: z.literal('vote'), key, id: z.uuid() }),
  z.strictObject({ action: z.literal('interest'), key, topic }),
  z.strictObject({
    action: z.literal('count'),
    key,
    event: z.enum(['arrival', 'start', 'complete', 'share']),
    source: z.enum(['lecture', 'canteen', 'direct']),
    consent: z.literal(true),
  }),
  z.strictObject({
    action: z.literal('review'),
    key,
    id: z.uuid(),
    decision: z.enum(['published', 'declined']),
    answer: z.union([line, z.literal('')]),
  }),
  z.strictObject({
    action: z.literal('publish'),
    key,
    title: line.pipe(z.string().max(80)),
    body: line,
    category: z.enum(['journal', 'opportunity']),
  }),
  z.strictObject({ action: z.literal('withdraw'), key, id: z.uuid() }),
  z.strictObject({ action: z.literal('configure'), key, season, flags: flagSchema }),
  z.strictObject({ action: z.literal('rate'), key, location: topic, score: z.int().min(1).max(5) }),
  z.strictObject({ action: z.literal('poll'), key, choice: z.int().min(0).max(2) }),
  z.strictObject({
    action: z.literal('join'),
    key,
    name: z.string().trim().min(2).max(60),
    phone: z.e164(),
    adult: z.literal(true),
    consent: z.literal(true),
    purpose: z.enum(['volunteer', 'follow', 'pledge']),
  }),
]);
export type Action = z.infer<typeof requestSchema>;
export type Item = {
  id: string;
  kind: string;
  topic: string;
  body: string;
  private?: boolean;
  answer?: string;
  votes: number;
  state?: string;
};
export type Post = { id: string; title: string; body: string; category: string; season: Season };
export type Snapshot = { season: Season; flags: Flags; posts: Post[]; items: Item[]; poll: number[] };
export type Team = {
  role: Role;
  inbox: Item[];
  people: { name: string; phone: string; volunteer: boolean }[];
  metrics: { name: string; total: number }[];
  audit: { action: string; created_at: string }[];
  feedback: { comment: string; page: string; season: string }[];
};
export type State = Snapshot & {
  csrf: string;
  preview: boolean;
  locked: boolean;
  local: boolean;
  contacts: boolean;
  writable: boolean;
  challenge?: string;
  team?: Team;
  offline?: boolean;
};
export function initial(): Snapshot {
  return { season: 'pre-campaign', flags: { ...defaults }, items: [], posts: [], poll: [0, 0, 0] };
}
