import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';
const unchanged = new Rate('unchanged');
export const options = {
  scenarios: { board: { executor: 'per-vu-iterations', vus: 4, iterations: 8, maxDuration: '35s' } },
  thresholds: {
    checks: ['rate==1'],
    http_req_failed: ['rate==0'],
    unchanged: ['rate==1'],
    http_req_duration: ['p(95)<800'],
  },
};
let etag = '';
export default function () {
  const response = http.get('http://127.0.0.1:3181/api/room', {
    redirects: 0,
    timeout: '4s',
    headers: etag ? { 'If-None-Match': etag } : {},
    responseCallback: http.expectedStatuses(200, 304),
  });
  if (etag) {
    unchanged.add(response.status === 304);
    check(response, { 'unchanged room has no body': (r) => r.status === 304 && !r.body });
  } else {
    check(response, {
      'first room is anonymous': (r) =>
        r.status === 200 &&
        r.headers.Etag &&
        Array.isArray(r.json('messages')) &&
        !r.headers['Set-Cookie'] &&
        !r.json('team') &&
        !r.json('csrf'),
    });
    etag = response.headers.Etag;
  }
  sleep(1.05);
}
