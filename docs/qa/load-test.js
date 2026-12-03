// Load test for NFR-01: 100 users, 1 minute, GET /api/groups, 95% under 2 seconds.
// Needs the 1,000 test groups from docs/qa/load-test.sql, and the app running (docker compose up).
//
// Run it (no k6 install needed; replace studymate-qa_default with <compose project>_default):
//   docker exec -i studymate-qa-db-1 psql -U studymate -d studymate < docs/qa/load-test.sql
//   docker run --rm -i --network studymate-qa_default -e BASE_URL=http://frontend grafana/k6 run - < docs/qa/load-test.js
//
// BASE_URL is the website (nginx), as real users reach it. With k6 installed: k6 run -e BASE_URL=http://localhost:3000 docs/qa/load-test.js

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  vus: 100,           // 100 users at the same time
  duration: '1m',
  thresholds: {
    http_req_duration: ['p(95)<2000'], // 95% of requests under 2000 ms
    http_req_failed: ['rate<0.01'],    // fewer than 1% of requests fail
  },
};

export default function () {
  const res = http.get(`${BASE_URL}/api/groups`);
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1); // a real user pauses between requests
}
