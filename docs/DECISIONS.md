# Technical decisions

Short records of decisions that are already written down elsewhere in the repository. Each ends with its source. Where a source gives no reason, the record says so.

## 1. Emailed one-time codes instead of passwords

- **Context:** Sign-in must be limited to SDU students, and passwords would have to be stored safely.
- **Decision:** A 6-digit code is emailed to `<studentId>@sdu.edu.kz`; the first successful sign-in creates the account. Codes are valid 10 minutes, 5 wrong tries delete a code, and codes are stored BCrypt-hashed. Session tokens are random and stored as SHA-256 hashes.
- **Consequence:** There are no passwords to leak (NFR-03). Signing in needs a working email service, and one student ID can be sent at most 10 codes a day.
- **Source:** [`SRS.md`](SRS.md) section 7.2; [`erd/Current_Schema.md`](erd/Current_Schema.md); `AuthService.java`, `SessionService.java`.

## 2. nginx forwards `/api`, so there is no CORS

- **Context:** Behind a cloud proxy, Spring compared the browser's `Origin` with the `Host` and answered 403 "Invalid CORS request" on every sign-in.
- **Decision:** The browser talks only to the website's address. nginx forwards `/api` to the backend and drops the `Origin` header. Logins use a token header, not cookies, so dropping `Origin` does not open the door to cross-site request forgery (comment in the nginx config).
- **Consequence:** No CORS setup is needed in normal use. The backend still reads `CORS_ALLOWED_ORIGINS` for direct calls.
- **Source:** [`DEPLOY.md`](DEPLOY.md) section 9; `frontend/nginx/default.conf.template`; issues [#4](https://github.com/aliwer-qanadil/studymate/issues/4) and [#20](https://github.com/aliwer-qanadil/studymate/issues/20).

## 3. Hosting on Render with Neon databases

- **Context:** The team needed staging and production with separate databases, on free plans.
- **Decision:** Website and API run as Render web services built from Docker. PostgreSQL runs on Neon, one database per environment.
- **Consequence:** Per `DEPLOY.md`: Neon's free plan has no 30-day expiry and allows separate databases, while Render's free database expires after 30 days and allows only one. The free Render plan stops services after 15 minutes without visitors, so the first visit after a pause is slow.
- **Source:** [`DEPLOY.md`](DEPLOY.md) section 1; [`RELEASE_NOTES.md`](RELEASE_NOTES.md).

## 4. Brevo over HTTPS for login emails

- **Context:** Render's free plan blocks outgoing SMTP ports, so Gmail SMTP does not work there.
- **Decision:** `MAIL_PROVIDER=brevo` sends through Brevo's HTTPS API. SMTP and a log-only mode remain for local use.
- **Consequence:** Brevo's free plan sends 300 emails a day. Login emails may land in spam the first time.
- **Source:** [`DEPLOY.md`](DEPLOY.md) sections 1 and 9; `LoginCodeMailer.java`.

## 5. Production deploys only from release tags

- **Context:** Production is what the instructor and users see; staging is for testing changes.
- **Decision:** Staging deploys after every merge into `main` once CI passes. Production deploys only when a `v*` tag is pushed and the tests pass, through Render deploy hooks; the GitHub `production` environment accepts only `v*` tags. A rollback is run from an older tag.
- **Consequence:** A workflow run started by hand from `main` is rejected. This happened on the first release and led to the rollback text in `DEPLOY.md` being corrected.
- **Source:** [`DEPLOY.md`](DEPLOY.md) sections 1, 5, 7 and 9; PRs [#33](https://github.com/aliwer-qanadil/studymate/pull/33) and [#37](https://github.com/aliwer-qanadil/studymate/pull/37).

## 6. Score weights 40 / 30 / 20 / 10

- **Context:** The organizer needs a way to compare applicants that is easy to understand.
- **Decision:** Subject 40 %, time 30 %, level 20 %, preferences 10 %. Each part is 0-100 and the breakdown is stored and shown, so the organizer sees how the total was built. The score helps the organizer and does not decide alone.
- **Consequence:** The score is calculated once at applying and stored on the request.
- **Source:** `CompatibilityScore.java`; [`SRS.md`](SRS.md) section 7.2; [`API.md`](API.md#compatibility-score). The reason for these particular weights is not recorded.

## 7. Optimistic locking plus a partial unique index

- **Context:** Two requests at the same moment could create duplicate applications, two accepts could take the last seat, and an accept and a cancel could both succeed.
- **Decision:** A partial unique index on `join_requests (group_id, applicant_id)` where status is `PENDING` or `ACCEPTED`, created at start-up because Hibernate cannot create partial indexes. A `@Version` column on `study_groups` and, since v0.9.2, on `join_requests` (default 0, so it can be added to a table that already has rows).
- **Consequence:** The database refuses the second request, and a lost race is answered with `409`. Per PR #42, the accept/cancel race succeeded in 9 of 10 runs before the fix and 0 of 10 after.
- **Source:** `DatabaseConstraints.java`; [`erd/Current_Schema.md`](erd/Current_Schema.md); PRs [#34](https://github.com/aliwer-qanadil/studymate/pull/34) and [#42](https://github.com/aliwer-qanadil/studymate/pull/42); [`SRS.md`](SRS.md) NFR-07.

## 8. All times in Almaty time

- **Context:** Cloud servers run on UTC, which is 5 hours behind Almaty, so "today" was wrong between 00:00 and 05:00.
- **Decision:** The API sets its default time zone from `APP_TIME_ZONE`, default `Asia/Almaty`.
- **Consequence:** "Today", "already started" and "meeting over" checks use campus time.
- **Source:** [`DEPLOY.md`](DEPLOY.md) section 9; `StudymateApplication.java`.
