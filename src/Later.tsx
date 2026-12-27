import { useEffect, useState } from 'react';
import { Share, useSite, Heading, Empty } from './ui';
import type { Editorial } from './server/editorial';
const date = (iso: string) =>
  new Date(iso).toLocaleString('en-UG', {
    timeZone: 'Africa/Kampala',
    dateStyle: 'medium',
    timeStyle: 'short',
  }) + ' EAT';
export function Commitments({ topic }: { topic: number }) {
  const { s } = useSite();
  const list = s.editorial?.commitments ?? [];
  const groups = [...new Set(list.flatMap((c) => c.audiences))];
  const [group, choose] = useState('');
  useEffect(() => {
    const value = new URLSearchParams(location.search).get('group');
    if (value && groups.includes(value)) choose(value);
  }, [list.length]);
  if (!list.length) return null;
  const result = list.filter(
    (c) => (topic < 0 || c.topic === topic) && (!group || c.audiences.includes(group)),
  );
  return (
    <section>
      <h2>{s.season === 'after' ? 'Promise tracker' : 'Commitments'}</h2>
      <label>
        Show me mine
        <select value={group} onChange={(e) => choose(e.target.value)}>
          <option value="">All audiences</option>
          {groups.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </label>
      {!result.length && <Empty>No commitments match this selection.</Empty>}
      {result.map((c) => (
        <article className="panel" key={c.id} id={c.id}>
          <h3>{c.title}</h3>
          <p>{c.audiences.join(' · ')}</p>
          <p>
            {c.method} · {c.timing}
          </p>
          {c.progress && <b>{c.progress}</b>}
          <details>
            <summary>How will this be paid for?</summary>
            <p>
              {c.cost} · {c.payer}
            </p>
          </details>
          {c.correction && <p>Fact check · {c.correction}</p>}
          <Share
            href={'/agenda?topic=' + c.topic + '&group=' + encodeURIComponent(group) + '#' + c.id}
            label={c.title}
          />
        </article>
      ))}
    </section>
  );
}
export function Voices() {
  const list = useSite().s.editorial?.voices ?? [];
  const [kind, set] = useState('Student');
  return list.length ? (
    <section>
      <h2>Community voices</h2>
      <div className="row">
        {['Student', 'Leader'].map((k) => (
          <button key={k} className="soft" aria-pressed={k === kind} onClick={() => set(k)}>
            {k}s
          </button>
        ))}
      </div>
      {list
        .filter((v) => v.kind === kind)
        .map((v) => (
          <figure key={v.id} className="panel">
            <blockquote>{v.quote}</blockquote>
            <figcaption>{v.credit}</figcaption>
          </figure>
        ))}
    </section>
  ) : null;
}
export function Schedule({ events }: { events: Editorial['sessions'] }) {
  const stamp = (iso: string) =>
    new Date(iso)
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}/, '');
  const clean = (value: string) => value.replace(/[\\,;]/g, (c) => '\\' + c);
  function calendar(e: Editorial['sessions'][number]) {
    const data = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Mama MUBS//Events//EN',
      'BEGIN:VEVENT',
      'UID:' + e.id + '@' + location.hostname,
      'DTSTAMP:' + stamp(new Date().toISOString()),
      'DTSTART:' + stamp(e.start),
      'DTEND:' + stamp(e.end),
      'SUMMARY:' + clean(e.title),
      'LOCATION:' + clean(e.place),
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'text/calendar' }));
    a.download = e.id + '.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <>
      <Heading eyebrow="Events">Campus calendar</Heading>
      {events.map((e) => (
        <article className="panel" key={e.id} id={e.id}>
          <h2>{e.title}</h2>
          <p>
            {date(e.start)} · {e.place}
          </p>
          <div className="row">
            <button className="btn" onClick={() => calendar(e)}>
              Add to calendar
            </button>
            <Share href={'/events#' + e.id} label={e.title} />
          </div>
        </article>
      ))}
    </>
  );
}
export function Day({ info }: { info: NonNullable<Editorial['polling']> }) {
  const [now, tick] = useState(Date.now()),
    [reported, done] = useState(false);
  useEffect(() => {
    const id = setInterval(() => tick(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);
  const left = Math.ceil((Date.parse(info.start) - now) / 60000);
  return (
    <article className="panel">
      <h2>{info.place}</h2>
      <p>
        {date(info.start)} – {date(info.end)}
      </p>
      <strong>Source · {info.source}</strong>
      {info.checklist.map((t) => (
        <label className="choice" key={t}>
          <input type="checkbox" />
          {t}
        </label>
      ))}
      {left > 0 ? (
        <p>
          Opens in {Math.floor(left / 60)} h {left % 60} min
        </p>
      ) : now >= Date.parse(info.end) ? (
        <p>Polling has closed.</p>
      ) : (
        <>
          <button className="btn" onClick={() => done(true)} disabled={reported}>
            {reported ? 'Thank you' : 'I voted'}
          </button>
          <small>Personal reminder only. Kept in this tab. No ballot or selection is collected.</small>
        </>
      )}
    </article>
  );
}
