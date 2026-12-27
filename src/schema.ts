import { z } from 'zod';
import { topics, seasons, roles, defaults, paths, type Flags } from './contracts';
import { symbols } from './community';
const noContacts = (v: string) =>
  !/[\p{Cc}\p{Cf}]/u.test(v.replaceAll('\n', '').replaceAll('\r', '').replaceAll('\u200d', '')) &&
  !/(?:\p{Nd}[ .()+-]*){8}|@|https?:|www\./iu.test(v.normalize('NFKC'));
const short = z.string().trim().min(1).max(80).refine(noContacts);
const optionalDetails = z
  .strictObject({
    name: short.optional(),
    course: short.optional(),
    faculty: short.optional(),
    year: z.enum(['1', '2', '3', '4', '5+', 'Postgraduate']).optional(),
    residence: short.optional(),
    interest: z.enum(topics).optional(),
    email: z.email().max(180).optional(),
    phone: z.e164().optional(),
  })
  .refine((o) => Object.keys(o).length > 0);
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
  z.strictObject({
    action: z.literal('chat'),
    key,
    body: z.string().trim().min(1).max(360).refine(noContacts),
    reference: z.string().max(160),
    question: z.boolean(),
  }),
  z.strictObject({
    action: z.literal('profile'),
    key,
    details: optionalDetails,
    consent: z.literal(true),
    adult: z.literal(true),
  }),
  z.strictObject({ action: z.literal('eraseProfile'), key }),
  z.strictObject({ action: z.literal('react'), key, id: z.uuid(), emoji: z.enum(symbols) }),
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
