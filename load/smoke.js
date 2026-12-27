import http from 'k6/http';
import { check, sleep } from 'k6';
export const options = {
  scenarios: { pages: { executor: 'per-vu-iterations', vus: 2, iterations: 12, maxDuration: '30s' } },
  thresholds: { checks: ['rate==1'], http_req_failed: ['rate==0'], http_req_duration: ['p(95)<800'] },
};
export default function () {
  const path = ['/', '/agenda', '/voice', '/meet', '/join', '/api/health'][__ITER % 6];
  const res = http.get('http://127.0.0.1:3181' + path, { redirects: 0, timeout: '4s' });
  check(res, {
    'local response': (r) =>
      r.status === 200 && r.body.includes(path === '/api/health' ? '"ok":true' : 'Mama MUBS'),
  });
  sleep(0.55);
}
