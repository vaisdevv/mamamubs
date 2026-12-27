import { z } from 'zod';
import input from '../../content/approved.json';
import { visible, type Flags, type Season } from '../contracts';
const text = z
  .string()
  .trim()
  .min(2)
  .max(350)
  .refine((s) => !/[\p{Cc}\p{Cf}]|\b(sample|draft|suggested)\b/iu.test(s));
const key = z.string().regex(/^[a-z0-9-]{2,48}$/);
const approved = { approval: key, expires: z.iso.datetime() };
export const catalogue = z.strictObject({
  commitments: z
    .array(
      z.strictObject({
        ...approved,
        id: key,
        topic: z.int().min(0).max(2),
        audiences: z.array(text).min(1),
        title: text,
        method: text,
        cost: text,
        payer: text,
        timing: text,
        correction: text.optional(),
        progress: z.enum(['Promised', 'In progress', 'Delivered']).optional(),
      }),
    )
    .max(30),
  sessions: z
    .array(
      z
        .strictObject({
          ...approved,
          id: key,
          title: text,
          place: text,
          start: z.iso.datetime(),
          end: z.iso.datetime(),
          earlyPermission: z.boolean(),
        })
        .refine((r) => Date.parse(r.start) < Date.parse(r.end)),
    )
    .max(30),
  voices: z
    .array(
      z.strictObject({
        ...approved,
        id: key,
        kind: z.enum(['Student', 'Leader']),
        credit: text,
        quote: text,
      }),
    )
    .max(30),
  positions: z.strictObject({ ...approved, answers: z.array(z.int().min(0).max(2)).length(10) }).nullable(),
  polling: z
    .strictObject({
      ...approved,
      place: text,
      source: text,
      start: z.iso.datetime(),
      end: z.iso.datetime(),
      checklist: z.array(text).min(1),
    })
    .refine((p) => Date.parse(p.start) < Date.parse(p.end))
    .nullable(),
  mandateConfirmed: z.boolean(),
});
const approvedInput = catalogue.parse(input);
export function editorial(season: Season, flags: Flags, data = approvedInput, now = Date.now()) {
  const f = visible(season, flags);
  const current = (r: { expires: string }) => Date.parse(r.expires) > now;
  const campaign = season === 'campaign' || season === 'polling-week';
  const tracker = f.tracker && data.mandateConfirmed;
  const safe = <T extends { approval: string; expires: string }>(row: T) => {
    const copy: Partial<T> = { ...row };
    delete copy.approval;
    delete copy.expires;
    return copy as Omit<T, 'approval' | 'expires'>;
  };
  return {
    commitments:
      tracker || (campaign && f.commitments)
        ? data.commitments
            .filter(current)
            .map((c) => ({ ...safe(c), progress: tracker ? c.progress : undefined }))
        : [],
    sessions: f.events
      ? data.sessions
          .filter((e) => current(e) && Date.parse(e.end) > now && (campaign || e.earlyPermission))
          .map(safe)
          .sort((a, b) => a.start.localeCompare(b.start))
      : [],
    voices: f.endorsements ? data.voices.filter(current).map(safe) : [],
    answers: f.match && f.quiz && data.positions && current(data.positions) ? data.positions.answers : null,
    polling:
      f.polling && data.polling && current(data.polling) && Date.parse(data.polling.end) > now
        ? safe(data.polling)
        : null,
  };
}
export type Editorial = ReturnType<typeof editorial>;
