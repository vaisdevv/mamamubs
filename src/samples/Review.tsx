import { useState } from 'react';
import { Heading, Share } from '../ui';
import { Submission } from '../Public';
export function EventPreview() {
  const [map, toggle] = useState(false);
  return (
    <>
      <Heading eyebrow="Sample fixture" sub="This is a layout demonstration only. No visit is scheduled.">
        Events
      </Heading>
      <button className="soft" onClick={() => toggle(!map)}>
        {map ? 'List view' : 'Map view'}
      </button>
      <article className="panel">
        <h2>Sample listening meet-up</h2>
        {map ? (
          <svg viewBox="0 0 400 160" role="img" aria-label="Sample venue plan">
            <path d="M0 100H400M128 0V160M250 0V160" stroke="#aaa" strokeWidth="20" />
            <circle cx="125" cy="100" r="18" fill="#ff822d" />
            <text x="150" y="70" fill="currentColor">
              Sample venue
            </text>
          </svg>
        ) : (
          <p>Sample venue · No confirmed date</p>
        )}
        <Share href="/events" label="Sample event" />
      </article>
      <Submission kind="visit" />
    </>
  );
}
export function DemoJoin() {
  const [done, finish] = useState(false);
  return (
    <div className="panel">
      <h2>Sample fixture · Volunteer</h2>
      <p>This rehearsal uses fictional details and sends nothing.</p>
      <label>
        Sample name
        <input value="Sample Volunteer" readOnly />
      </label>
      <label>
        Sample phone
        <input value="+12025550101" readOnly />
      </label>
      <button className="btn" onClick={() => finish(true)}>
        {done ? 'Sample saved in this tab' : 'Try the sign-up'}
      </button>
    </div>
  );
}
