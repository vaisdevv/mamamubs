// Developer only. Never include this scenario in automated local or live checks.
import http from 'k6/http';
import { check, sleep } from 'k6';
if (
  __ENV.AUTHORISED_STAGING_TEST !== 'I_HAVE_WRITTEN_APPROVAL' ||
  !/^https:\/\/load-test-[a-z0-9-]+\.[a-z0-9.-]+$/.test(__ENV.DISPOSABLE_ORIGIN || '')
)
  throw Error('Dedicated approved staging origin required');
export const options = {
  stages: [
    { duration: '10m', target: 10000 },
    { duration: '30m', target: 10000 },
    { duration: '2m', target: 0 },
  ],
  discardResponseBodies: true,
  thresholds: {
    http_req_failed: [{ threshold: 'rate<0.001', abortOnFail: true, delayAbortEval: '30s' }],
    http_req_duration: ['p(95)<300'],
    checks: ['rate>0.999'],
  },
};
export default function () {
  const routes = ['/', '/', '/agenda', '/voice', '/meet', '/join', '/quiz'];
  const res = http.get(__ENV.DISPOSABLE_ORIGIN + routes[Math.floor(Math.random() * routes.length)], {
    redirects: 0,
    timeout: '5s',
  });
  check(res, {
    'public shell': (r) => r.status === 200 && String(r.headers['Content-Type']).includes('text/html'),
  });
  sleep(18 + 4 * Math.random());
}
