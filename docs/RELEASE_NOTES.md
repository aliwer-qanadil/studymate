# Release notes

## Current known limitations and open issues

- **First load after a pause fails or is slow ([#43](https://github.com/aliwer-qanadil/studymate/issues/43), Major).** The free hosting plan stops the services after 15 minutes without visitors. On staging the API needed 151 seconds to start (measured on 3 December 2026), and in v0.9.2 nginx gives up after 30 seconds, so the first visit can show an error; reloading works once the API is awake. v0.9.3 starts the API faster and waits longer (below), but this can only be confirmed on staging after the merge. Open the site a few minutes before a demo.
- **Login emails may land in spam** the first time, because they come from a free email service. Brevo's free plan sends at most 300 emails a day.
- **No notifications.** Organizers and applicants see new requests and decisions when they open the app; nothing is emailed (outside the SRS scope).
- **Chat, shared files and ratings** are not included (outside the SRS scope).
- **Only SDU students** can sign in: the code goes to the SDU email of the student ID. The sign-in form also accepts only student IDs whose last three digits are 001–500, so a student with an ID above that range can't sign in through the website, although the backend would accept the ID.
- **Performance (NFR-01) is measured only on a laptop.** The load test of 3 December 2026 (100 users, 1 minute, 1,011 groups, local Docker on a MacBook Air M1) passed in three runs: median p95 1.58 s, 0 % failed. The free hosting has far less CPU, so production will be slower, and the group list is not paged (519 KB per request). See `docs/qa/test-cases.md`.
- **Usability (NFR-04) has not been measured yet:** the five-person usability test has not been run. See `docs/SRS.md`, section 7.3.
- **Fixed time slots** on the create form (09–11, 11–13, 14–16, 16–18, 18–20) and only the next three days.
- **The daily login-email quota can be used up on purpose.** In v0.9.2 the limit of 10 codes per network address trusts a header that a visitor can fake. v0.9.3 fixes that (see below) once `PROXY_SECRET` is set. Even then, someone patient could use up the free plan's 300 emails a day from one address; stopping that needs a CAPTCHA, which is outside this version. The limit of 10 codes per student ID per day always holds.
- **Open issues.** At the v0.9-beta release there were no open Critical or Major issues in GitHub Issues. QA run 3 (3 December 2026) and the staging checks of the same day found the bugs listed under v0.9.3 (#43 to #52). Any issue opened after v0.9-beta is triaged as *fix now* (a bug fix through a reviewed pull request, checked on staging) or *known limitation* (added to this list). Decided not to be a bug: a pending request can still be declined or withdrawn after the meeting.

## v0.9.3 — December 2026

### Fixes

Every fix here is for a bug logged as an issue (#43 to #52). The retest of 3 December 2026 (local Docker) passed for #45 to #52; #44 was checked by unit tests and a header check only; #43 can only be confirmed on staging ([`qa/test-cases.md`](qa/test-cases.md)).

- **#43 (Major):** after the free hosting has gone to sleep, the first visit showed an error, because nginx gave up on the API after 30 seconds while the API needed 151 seconds to start (measured on staging, 3 December 2026). The API image now starts with lighter JVM options and a class archive made during the build (`backend/Dockerfile`): about 32 s before and about 7 s after, measured locally on half a CPU. nginx waits up to 240 seconds instead of 30.
- **#44 (Major, security):** the limit on login codes per network address could be bypassed with a faked `X-Forwarded-For` header (checked on staging on 3 December 2026, where Render passed the faked address on as the first one). Login codes can now be requested only through the website, and the limit counts the visitor's real address. Needs `PROXY_SECRET` ([DEPLOY.md](DEPLOY.md#8-settings-reference)).
- **#45 (Major):** a new account's public name was its student ID, which every signed-in student could see. It is now "Student 12345" (five digits), and old accounts that still have their student ID as name are renamed at start-up to "Student" plus six digits.
- **#46 (Major):** one long unbroken title or note pushed Browse and the group page off screen.
- **#47 (Major):** applicants could not see their score breakdown (US-18). It is now shown on the group page and on the Requested page.
- **#48 (Minor):** sideways scrolling at 360 px in Russian and Kazakh (group facts, recent sessions).
- **#49 (Minor):** the Create form offered today's slots that had already started. Today now offers only later slots, and is hidden when none are left.
- **#50 (Minor):** sign-in page: "Keep me signed in" did nothing and was removed; an old error stayed after sending a new code.
- **#51 (Minor):** the "Level gap is wide" hint also showed for a one-level gap; preference chips did not report their state to screen readers.
- **#52 (Major):** applicants scoring under 70 % were shown in a short row without their note, free time and score breakdown (US-13, US-18). Every applicant now gets the full card.

## v0.9.2 — 27 November 2026

Tag `v0.9.2` on 2026-11-27; the Deploy production workflow for the tag succeeded. Contains [PR #42](https://github.com/aliwer-qanadil/studymate/pull/42), which is outside the code-freeze rules (see [CODE_FREEZE.md](CODE_FREEZE.md)).

### Features

- Organizers can remove an accepted member, and accept a student they had declined.
- Accepted students can leave a group. The seat opens again, and a full group becomes open.
- Who is in a group can no longer change once the meeting has ended.
- Public student profile (`/students/:id`, `GET /api/users/{userId}/students/{studentId}`) with subjects, study style, places and session counts. It shows no email, student ID, free time or session list, and needs a signed-in user.

### Fixes

- An accept and a cancel arriving at the same moment could both succeed. `join_requests` now has a `version` column (default 0, so it can be added to a table that already has rows).
- Login codes are now also limited to 10 per student ID per day, not only per network address (see the limitation above).

## v0.9.1 — 25 November 2026

Tag `v0.9.1` on 2026-11-25; the Deploy production workflow for the tag succeeded. Contains [PRs #36 to #41](CODE_FREEZE.md).

### Features

- The subject pickers on the Create page and the Profile list the 129 SDU Software Engineering courses (required, electives, languages, general education) and pick by course code ([PR #39](https://github.com/aliwer-qanadil/studymate/pull/39)).

### Fixes

- The course code error message gave "MATH 161" as an example, a code no longer in the list. It now says "CSS 105" in English, Russian and Kazakh ([PR #41](https://github.com/aliwer-qanadil/studymate/pull/41)).
- Not user-facing: production config and docs point at the real Render addresses (#36); the rollback guide says to run from the tag (#37, #38); CI caches Maven downloads in the Docker build (#40).

## v0.9-beta — 25 November 2026

First public beta. Code freeze starts with this release: until the final defense only fixes for logged bugs are merged ([rules](../CONTRIBUTING.md#code-freeze)).

### What's included

- **Sign in with an SDU student ID** and a 6-digit code emailed to `<studentId>@sdu.edu.kz`. The first sign-in creates the account; no passwords.
- **Browse** upcoming groups with subject, place, time and free seats; filter by subject, place, part of day, today / next 7 days, or search; groups in your subjects first; groups picked for you from your profile.
- **Create a group** with course, level, place, an exact spot for accepted members only, day, time slot, size and study preferences, with an error under every invalid field.
- **Apply** with an application form (course, level, free time, preferences, note) prefilled from your profile.
- **Compatibility score** 0–100 % with its breakdown: subject 40, time 30, level 20, preferences 10.
- **Organizer review:** applicants sorted by match, accept or decline, groups close when full, cancel a group.
- **Applicant status:** waiting, accepted or not accepted; cancel a request; add an accepted meeting to the calendar.
- **Profile:** username, subjects and levels, usual free time, study style, favourite places, session history.
- Kazakh, Russian and English; dark mode; works on phones.
- Runs locally with one command (`docker compose up --build`); staging and production on Render with separate databases; CI with 21 automated backend tests.

### Fixed since the Week 10 test run

Critical: #4 (403 on every save behind nginx), #5 (frontend never started), #6 (API had no authentication).
Major: #7 (no application form), #8 (fake Browse content), #18 (pages overflowed on phones), #20 (backend couldn't be deployed).
Minor: #9, #10, #11, #19, #21, #22.
