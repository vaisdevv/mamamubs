import { it, expect } from 'vitest';
import { defaults } from '../../src/contracts';
import { editorial, catalogue } from '../../src/server/editorial';
const time = Date.UTC(2000, 0, 1);
const start = new Date(time + 10000).toISOString(),
  end = new Date(time + 100000).toISOString();
const grant = { approval: 'test-only', expires: end };
const all = {
  ...defaults,
  commitments: true,
  match: true,
  polling: true,
  events: true,
  endorsements: true,
  tracker: true,
};
const data = catalogue.parse({
  commitments: [
    {
      ...grant,
      id: 'test-only',
      topic: 0,
      audiences: ['fixture'],
      title: 'fixture',
      method: 'fixture',
      cost: 'fixture',
      payer: 'fixture',
      timing: 'fixture',
      progress: 'Delivered',
    },
  ],
  sessions: [
    { ...grant, id: 'test-only', title: 'fixture', place: 'fixture', start, end, earlyPermission: false },
  ],
  polling: { ...grant, place: 'fixture', source: 'fixture', start, end, checklist: ['fixture'] },
  positions: { ...grant, answers: Array(10).fill(1) },
  voices: [{ ...grant, id: 'test-only', kind: 'Student', credit: 'fixture', quote: 'fixture' }],
  mandateConfirmed: false,
});
const hidden = { commitments: [], sessions: [], voices: [], polling: null, answers: null };
it('keeps private approvals and restricted material out of January', () => {
  expect(editorial('pre-campaign', all, data, time)).toEqual(hidden);
  expect(editorial('campaign', defaults, data, time)).toEqual(hidden);
  expect(editorial('campaign', all, data, time + 100001)).toEqual(hidden);
  expect(
    catalogue.safeParse({ ...data, voices: [{ ...data.voices[0], quote: 'Sample fixture' }] }).success,
  ).toBe(false);
});
it('uses campaign, verified polling and mandate gates independently', () => {
  const campaign = editorial('campaign', all, data, time);
  expect(campaign.polling).toBeNull();
  expect(campaign.answers).toHaveLength(10);
  expect(campaign.commitments[0].progress).toBeUndefined();
  expect(campaign.voices).toHaveLength(1);
  expect(campaign.sessions[0]).not.toHaveProperty('approval');
  expect(editorial('polling-week', all, data, time).polling?.place).toBe('fixture');
  expect(editorial('after', all, data, time)).toEqual(hidden);
  expect(editorial('after', all, { ...data, mandateConfirmed: true }, time).commitments[0].progress).toBe(
    'Delivered',
  );
});
