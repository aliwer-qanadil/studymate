# StudyMate manual test cases

TC-01 to TC-31 (Week 10) cover the Must-have user stories in `docs/SRS.md`: US-01, US-02, US-05, US-06, US-09, US-10, US-11, US-13, US-14, US-15 and US-17. Each story has a normal case and at least one edge case. TC-32 to TC-48 were added for run 3 so that every acceptance criterion in SRS section 3 has at least one case (the Should and Could stories, and the behaviour added in PR #42). Their steps are in the next section; the steps of TC-01 to TC-31 are in the Run 1 table.

Runs: run 1 (20 November), run 2 (25 November), run 3 (3 December, local, v0.9.2 code), run 4 (production, to be filled in).

Expected results come from the backend validation rules and error messages in the code. A failure becomes a GitHub Issue titled `[Severity] Short description`, labelled with its severity and area.

Test accounts: use two different 9-digit student IDs, call them **Student A** (organizer) and **Student B** (applicant). Demo data is off by default in deployments; for a local run set `DEMO_DATA=true` in `.env`.

## Cases TC-32 to TC-48

"API" means the step can't be done through the UI, because it only offers valid choices: send the request with `curl`.

| ID | Story | Type | Steps | Expected result |
| --- | --- | --- | --- | --- |
| TC-32 | US-03 | Normal | Open Profile. Add a subject from the list with a level, set free time 15:00–19:00, a study style and a favourite place, save, reload the page. | The same subject, level, free time, style and place are shown after the reload. |
| TC-33 | US-03 | Edge: subject without level | API: `PUT /api/users/{id}/profile` with a subject that has no `level`. | `400`, field `subjects[0].level`: "pick a level for every subject". The profile is unchanged. |
| TC-34 | US-04 | Normal | Change the free time and the study style, and add the same subject again with another level; save and reload. Then open the application form of any group. | The profile shows the new values, and the form is prefilled with them. |
| TC-35 | US-07 | Normal | On Browse, pick one subject in the subject filter. | Only groups of that subject remain. |
| TC-36 | US-07 | Edge: clear the filter | With a subject filter active, set Subject back to "All". | The full list returns. |
| TC-37 | US-08 | Normal | On Browse, choose Evening, then Morning, then "Next 7 days" and "Today". | Each choice shows only the groups whose start is in that part of the day or date range. |
| TC-38 | US-10 | Edge: prefilled answers | With a saved profile, open the application form of someone else's group, change some prefilled answers and send. | The form is prefilled (course, level, free time, preferences); the saved request holds the changed values. |
| TC-39 | US-12 | Normal | As an applicant, open Requested with one waiting, one accepted and one declined request. Then cancel the waiting one from its group page. | The page shows "Waiting for the owner", "You're in" and "Not accepted". After cancelling, the request is Cancelled and "Request to join" is back on the group page. |
| TC-40 | US-16 | Normal | Submit an application. Look at the confirmation, the group page and Requested. | A score from 0 to 100 % is shown in each. |
| TC-41 | US-18 | Normal: applicant | As the applicant, open the explanation of your own score (group page or Requested). | The contribution of subject, time, level and preferences is shown. |
| TC-42 | US-18 | Normal: organizer | As the organizer, open the applicants page. | Each applicant shows the same four contributions. |
| TC-43 | PR #42 | Normal: remove a member | The organizer removes an accepted member (**Remove**, confirm). | The request becomes Rejected and is listed under Declined; the group has one more free seat and a full group becomes open; the student sees "not accepted" and no exact spot. |
| TC-44 | PR #42 | Normal: accept after all | The organizer clicks **Accept after all** on a declined student. | The request is Accepted, the student is a member again and sees the exact spot. If the group is full or cancelled: `409`. |
| TC-45 | PR #42 | Normal: leave a group | An accepted student clicks **Leave group** (confirm) on a full group. | The request becomes Cancelled, the seat is free, the group changes from Full to Open and is listed on Browse again. |
| TC-46 | PR #42 | Edge: after the meeting | For a group whose meeting is over (past groups can't be created, so move the date in a test database): accept after all, remove an accepted member, leave a group. Then decline or withdraw a *pending* request. | The first three answer `409` "This meeting has already taken place"; the buttons are disabled or hidden. Declining or withdrawing a pending request still works: left as it is by decision. |
| TC-47 | PR #42 | Edge: public profile privacy | Open `/students/{id}` of another student. | Name, subjects, study style, places and session counts are shown. No email, student ID, free time or session list. The name does not reveal the student ID: new accounts get "Student" plus five digits, and old accounts that were named after their ID are renamed at start-up to "Student" plus six digits. |
| TC-48 | PR #42 | Edge: public profile access | Open `/students/{id}` signed out; call the API with another user's id in the URL; open an unknown student. | Signed out: sent to sign-in (API `401`). Another user's id: `403`. Unknown student: `404` with a message, and the page still shows the navbar. |

SRS criterion without a case: the second criterion of US-01 mentions "email already in use". Sign-in has no passwords, so an existing student ID just signs in; this criterion does not apply.

### Changed expected results

**TC-28** (US-15, decide after decision). Run 1 expected: rejecting an already Accepted request answers `409` "Join request is already accepted". Since v0.9.2 ([PR #42](https://github.com/aliwer-qanadil/studymate/pull/42)) it is the way for an organizer to remove an accepted member, because an organizer who accepted someone by mistake had no way back. The current expected result is:

- Rejecting an **Accepted** request: `200`, status Rejected, the member is removed and the seat is free again (a full group becomes open).
- Rejecting a request that is already Rejected or Cancelled: `409` "Join request is already rejected" (or cancelled).

The "accept twice" case (TC-26) did not change.

## Run 1: 2026-11-20, local Docker (before the fixes)

| | |
| --- | --- |
| Build | `full-stack-docker` @ `9952c04` (PR #3 merged), started from `course/weeks-10-13` |
| Command | `DEMO_DATA=true docker compose up --build` in a fresh database |
| Browser | Chromium (Playwright), 1366×860 |
| Email | Login codes were caught by a local Mailpit SMTP server instead of Gmail, so the full send-code → email → verify flow ran without real inboxes |
| Accounts | Student A = `250118111` (user 6), Student B = `250118112` (user 5); demo users Aliya, Madina and Arman as extra applicants or organizers |
| Screenshots | [`docs/qa/screenshots/`](screenshots/) |

**Two blockers were found before the cases could run:**

1. `docker compose up --build` never starts the frontend because the backend health check always fails (#5). Worked around with `docker compose up -d --no-deps frontend`.
2. Every POST/PUT/PATCH from the browser fails with `403 Invalid CORS request` (#4). TC-01 records that failure. For the rest of the run, the one-line nginx fix from #4 was applied to the running container, so cases marked *(with #4 fix)* would also fail on the unpatched build.

"API" in *Actual* means the step can't be done through the UI, because it only offers valid choices. The request was sent with `curl` to check the backend rule.

| ID | Story | Type | Steps | Expected result | Actual | Result |
| --- | --- | --- | --- | --- | --- | --- |
| TC-01 | US-01 | Normal | Enter a valid 9-digit student ID, request a code, enter the 6-digit code from email. | Signed in; the account exists and the app opens. | "Something went wrong. Try again." `POST /api/auth/send-code` returns 403 Invalid CORS request through nginx. With the #4 fix: code email arrives, sign-in works, account created. | Fail ([#4](https://github.com/aliwer-qanadil/studymate/issues/4)) |
| TC-02 | US-01 | Edge: wrong format | Enter an 8-digit student ID and submit. | Field error: "must be a 9-digit student ID". No code is sent. | "Your SDU email is your 9-digit student ID, e.g. 250118021@sdu.edu.kz". No request sent. | Pass |
| TC-03 | US-01 | Edge: empty field | Leave the student ID empty and submit. | Submission blocked with a field error. | "Enter your student ID." under the field. | Pass |
| TC-04 | US-02 | Normal | Sign in with the correct code from the email. | Access granted. | Redirected to `/browse`, signed in as 250118111 *(with #4 fix)*. | Pass |
| TC-05 | US-02 | Edge: wrong code | Enter a 6-digit code that is not the one sent. | Access denied with a clear error. The user is not signed in. | "Wrong code. Check your email and try again." Stayed on sign-in, no user saved *(with #4 fix)*. | Pass |
| TC-06 | US-02 | Edge: expired code | Wait until the code expires, then enter it. | Access denied; the message says the code is no longer valid. | "This code has expired. Ask for a new one." Expiry was moved into the past in the test DB instead of waiting 10 min *(with #4 fix)*. | Pass |
| TC-07 | US-02 | Edge: wrong format | Enter a 5-digit code or letters in the code field. | Field error: "must be the 6-digit code from your email". | "Enter the 6-digit code from your email." Letters can't be typed (field keeps digits only). | Pass |
| TC-08 | US-02 | Edge: logged-out access | Signed out, open `/groups`, `/requested` and `/profile` directly. | Each page redirects to sign-in, or shows a sign-in prompt. No private data is shown. | All three show a guest note with **Log in**; `/groups/:id` and `/groups/:id/applicants` redirect to sign-in. The API behind them needs no sign-in at all, see #6. | Pass |
| TC-09 | US-05 | Normal | Signed in as Student A: create a group with title, subject, course code, place, a meeting date of tomorrow and a start and end time. | The group appears in the list; Student A is shown as organizer. | Group "QA group A" appears on Browse, Tomorrow 16:00–18:00, organizer 250118111 *(with #4 fix)*. | Pass |
| TC-10 | US-05 | Edge: past date | Set the meeting date to yesterday and submit. | Group not created; the date field shows an error. | UI only offers Today / Tomorrow / Day after. API: 400, `meetingDate: must be a date in the present or in the future`; no group saved. | Pass |
| TC-11 | US-05 | Edge: very long text | Enter a 256-character title and submit. | Rejected with a length error; group not created. | "size must be between 0 and 255" under the form; not created. The message doesn't name the field (#9). | Pass |
| TC-12 | US-05 | Edge: empty required fields | Leave the subject or place empty and submit. | Submission blocked; the empty fields are marked. | Subject and place are pickers and can't be empty. Clearing course code + description: blocked with one generic message, no field marked. API with empty subject/place: 400 with both field errors. | Fail ([#9](https://github.com/aliwer-qanadil/studymate/issues/9)) |
| TC-13 | US-06 | Normal | Open the group list with at least one upcoming group. | Each group shows its subject, place and time. | Every card shows subject, place and day/time. A hard-coded fake "PHYS 121" card is also always shown (#8). | Pass |
| TC-14 | US-06 | Edge: empty state | Apply a filter that matches no group. | Empty-state message is shown; no error. | "No groups match these filters." and "0 groups", but the fake PHYS 121 card still shows below it (#8). | Pass |
| TC-15 | US-09 | Normal | Open a group from the list. | Subject, place, time and organizer are shown. | Calculus II, Library, Tomorrow 16:00–18:00, organizer 250118111 (OWNER). Exact spot hidden until accepted. | Pass |
| TC-16 | US-09 | Edge: unknown group | Open `/groups/999999` in the address bar. | A "not found" message is shown; the app does not crash. | "Study group with id 999999 not found", navbar still works. | Pass |
| TC-17 | US-10 | Edge: required answers empty | Open the application form for Student A's group as Student B, leave required answers empty, try to submit. | Errors on each empty required field; submission blocked. | There is no application form. **Request to join** sends at once with the group's own values. | Fail ([#7](https://github.com/aliwer-qanadil/studymate/issues/7)) |
| TC-18 | US-10 | Normal | Fill in all required answers and submit. | Application is accepted and the confirmation is shown. | No answers can be entered (no form). The request itself is sent and confirmed, see TC-19. | Fail ([#7](https://github.com/aliwer-qanadil/studymate/issues/7)) |
| TC-19 | US-11 | Normal | Student B submits a complete application to Student A's group. | One request is saved with status Pending; confirmation shown. | "Your request is with 250118111. Your match score is 100%." One PENDING request in the DB *(with #4 fix)*. | Pass |
| TC-20 | US-11 | Edge: duplicate | Student B submits a second application to the same group. | Error: "You have already applied to this study group". No second request. | UI hides the button after applying. API: 409 "You have already applied to this study group"; still one request. | Pass |
| TC-21 | US-11 | Edge: own group | Student A applies to a group Student A organizes. | Error: "You cannot apply to your own study group". | UI sends the organizer to the applicants page. API: 409 "You cannot apply to your own study group". | Pass |
| TC-22 | US-11 | Edge: past meeting | Apply to a group whose meeting date has passed. | Error: "This meeting has already taken place". | Group date set to yesterday in the test DB (past groups can't be created). API: 409 "This meeting has already taken place". | Pass |
| TC-23 | US-13 | Normal | Student A opens the applicants page for their group. | Each Pending request shows the candidate's answers and score. | Both applicants shown with level, free time, preferences and score breakdown. Both are 100% because of #7. | Pass |
| TC-24 | US-13 | Edge: not organizer | Student B opens the applicants page for Student A's group by URL. | Access denied; no candidate data shown. | No candidate data, but the page says "Study group with id 4 not found", "No new requests for **your** Calculus II group" and lists B as "You · OWNER". The API returns the data when the organizer's id is put in the URL, see #6. | Fail ([#10](https://github.com/aliwer-qanadil/studymate/issues/10)) |
| TC-25 | US-14 | Normal | Student A accepts a Pending request. | Status becomes Accepted; Student B appears among the members. | B listed under "In your group · 2 of 4" as "Accepted · 100% match"; seats left 3 → 2 *(with #4 fix)*. | Pass |
| TC-26 | US-14 | Edge: accept twice | Accept the same request again (second tab or API call). | Error: "Join request is already accepted". No second membership. | API: 409 "Join request is already accepted"; still one membership. | Pass |
| TC-27 | US-15 | Normal | Student A rejects a Pending request. | Status becomes Rejected; Student B is not added. | Declined Aliya's request: status REJECTED, not added to members *(with #4 fix)*. | Pass |
| TC-28 | US-15 | Edge: decide after decision | Reject a request that is already Accepted. | Error: "Join request is already accepted". Status unchanged. (Superseded since v0.9.2, see "Changed expected results" above.) | API: 409 "Join request is already accepted"; status still ACCEPTED. | Pass |
| TC-29 | US-17 | Normal | Student B applies with the same subject and overlapping time, but a different level and no shared preferences. | Score shown as 70% (40 subject + 30 time). | Via API (the UI can't send different answers, #7): Aliya, ADVANCED, applies to ENG 102 (BEGINNER). Organizer sees "70% Good match", breakdown 100/100/0/0. A one-level gap gives 80%; 70% needs a two-level gap. | Pass |
| TC-30 | US-17 | Edge: full group | Apply to a group that already has its maximum number of members. | Error: "Study group is full". | Size-2 group, one applicant accepted → status FULL. Next applicant: 409 "Study group is full". | Pass |
| TC-31 | US-17 | Edge: long note | Enter a note of more than 500 characters in the application. | Rejected with a length error. | No note field in the UI (#7). API: 400 `note: size must be between 0 and 500`; nothing saved. | Pass |

## Run 1 result summary

| Status | Count |
| --- | --- |
| Pass | 26 |
| Fail | 5 |
| Not run | 0 |

## Run 2: 2026-11-25, local Docker, release candidate

| | |
| --- | --- |
| Build | `main` with PRs for #7–#11 and #18–#22 (the v0.9-beta candidate) |
| Command | `docker compose up --build`, `MAIL_PROVIDER=log` (codes read from the backend log), `DEMO_DATA=true` |
| Browser | Chromium (Playwright), 1280×860, plus 360 px and 768 px for layout |
| Accounts | Student A = `250118120` (renamed "Aigerim N."), Student B = `250118111` ("Dauren K."), Student C = `250118121` ("Timur S.") |
| Automated | `mvn test`: 21 tests pass, including the API flows for sign-in, applying and organizer decisions |

Every case ran through the UI unless marked "API". No workaround was needed this time.

| ID | Actual (run 2) | Result |
| --- | --- | --- |
| TC-01 | Code sent ("Check your email"), code from the log accepted, account 27 created, redirected to Browse. | Pass |
| TC-02 | 8-digit ID: "Your SDU email is your 9-digit student ID…". No code sent. | Pass |
| TC-03 | Empty: "Enter your student ID." | Pass |
| TC-04 | Correct code: signed in, `/browse`. | Pass |
| TC-05 | Wrong code: "Wrong code. Check your email and try again."; not signed in. | Pass |
| TC-06 | Covered by the code expiry rule (10 min) in `AuthService`; not re-run by waiting. Run 1 result stands. | Pass (run 1) |
| TC-07 | 5-digit code: "Enter the 6-digit code from your email." | Pass |
| TC-08 | Signed out, `/groups`, `/requested`, `/profile` show **Log in**; `/groups/9` redirects to sign-in. API without token 401, with another user's token 403 (fixed in #6). | Pass |
| TC-09 | "QA run 2 group" created for tomorrow, level Beginner; listed on Browse with A as organizer. | Pass |
| TC-10 | UI offers only today and later, and refuses a slot that already started today. API with yesterday: 400 `meetingDate`. | Pass |
| TC-11 | 256-character title: "The title can be at most 255 characters (now 256)." under the title field. | Pass |
| TC-12 | Empty code, title and description: an error under each of the three fields plus "Please fix the fields marked in red." (#9 fixed). | Pass |
| TC-13 | Every card shows subject, place, day and time. No fake card (#8 fixed). | Pass |
| TC-14 | Filters with no match: "No groups match these filters." only. | Pass |
| TC-15 | Group page: subject, place, time, organizer, members; exact spot only after acceptance. | Pass |
| TC-16 | API `/groups/999999`: 404 "Study group with id 999999 not found"; the page shows the message, navbar works. | Pass |
| TC-17 | Application form opens; empty course, level and times give four field errors; nothing sent (#7 fixed). | Pass |
| TC-18 | All answers filled, note added: request sent, "Request sent. Your match score is 70%…". | Pass |
| TC-19 | One PENDING request; button changes to "Request sent · view". | Pass |
| TC-20 | API second request: 409 "You have already applied to this study group". | Pass |
| TC-21 | API own group: 409 "You cannot apply to your own study group". | Pass |
| TC-22 | Covered by `JoinRequestServiceImpl` and run 1; finished meetings of today are now refused too (#21). | Pass (run 1) |
| TC-23 | A sees B's level, free time, note and score breakdown. | Pass |
| TC-24 | B opens A's applicants URL: redirected to the public group page, no applicant data; API 403 (#10 fixed). | Pass |
| TC-25 | A accepts B: "Accepted · 70% match", in the group, seats 3 → 2. | Pass |
| TC-26 | API accept again: 409 "Join request is already accepted". | Pass |
| TC-27 | A declines C: status REJECTED, C not in the members list. | Pass |
| TC-28 | API reject the accepted request: 409 "Join request is already accepted"; still ACCEPTED. | Pass |
| TC-29 | Through the UI now: B (Advanced) applies to A's Beginner group with the same course and a covering free time, no preferences: **70 %**, breakdown 100 / 100 / 0 / 0. | Pass |
| TC-30 | API: size-2 group with one accepted member, C applies: 409 "Study group is full". | Pass |
| TC-31 | UI note of 501 characters: "The note can be at most 500 characters." under the note, counter turns red; nothing sent. | Pass |

Layout check (NFR-06, #18): no page scrolls sideways at 360 px or 768 px: Login, Browse, Create, My groups, Requested, Profile, Group details, Applicants.

### Run 2 result summary

| Status | Count |
| --- | --- |
| Pass | 31 (two of them by the run 1 result, see TC-06 and TC-22) |
| Fail | 0 |

## Run 3: 2026-12-03, local Docker, v0.9.2 code

| | |
| --- | --- |
| Build | The v0.9.2 code, built before the fixes of 3 December (`docker compose -p studymate-qa up --build`, a separate stack from the normal one) |
| Email | `MAIL_PROVIDER=log` (codes read from the backend log), `DEMO_DATA=true` |
| Browser | Chromium (Playwright), 1280×860 and 360×800. "UI" = real browser, "API" = `curl` |
| Accounts | Student A = `250118101`, Student B = `250118102`, Student C = `250118103`; `250118104` as a clean account; `250118901` (signed in by API only) as a second organizer for API-only cases |
| Database edits | TC-06: the code's `expires_at` moved into the past. TC-22, TC-46 and the lock checks: `meeting_date` of some groups set to yesterday |

The sign-in form in the UI refuses student IDs whose last three digits are above 500 ("The last three digits should be between 001 and 500."), so IDs such as 250118901 could not sign in through it; the backend accepts them. This is a known limitation (see [`../RELEASE_NOTES.md`](../RELEASE_NOTES.md)).

| ID | Actual (run 3) | Result |
| --- | --- | --- |
| TC-01 | UI: code requested, "Check your email" step, code from the log accepted, account created, redirected to Browse. | Pass |
| TC-02 | UI: 8-digit ID gives "Your SDU email is your 9-digit student ID, e.g. 250118021@sdu.edu.kz". No code sent. | Pass |
| TC-03 | UI: "Enter your student ID." | Pass |
| TC-04 | UI: correct code, signed in, Browse. | Pass |
| TC-05 | UI: 000000 gives "Wrong code. Check your email and try again."; stays on sign-in. | Pass |
| TC-06 | UI: code expired in the database, correct code entered: "This code has expired. Ask for a new one." "Send again" then worked at once. A stale red error stayed next to "New code sent." (cosmetic, [#50](https://github.com/aliwer-qanadil/studymate/issues/50)). | Pass |
| TC-07 | UI: 5 digits: "Enter the 6-digit code from your email."; typing "ab12cd" leaves only "12". | Pass |
| TC-08 | Signed out: Groups, Requested, Profile show a Log in prompt; a group page, the applicants page and a student page redirect to sign-in. API: no token 401, another user's token 403. | Pass |
| TC-09 | UI: group created for tomorrow 16:00–18:00; listed on Browse with A as organizer. | Pass |
| TC-10 | UI Day offers Today / Tomorrow / Day after only. Today with a started slot: error under Time "This time has already started today. Pick a later time or another day." API with yesterday and with today 09:00: 400 `meetingDate`. | Pass |
| TC-11 | UI: 256-character title: "The title can be at most 255 characters (now 256)." Nothing created. | Pass |
| TC-12 | UI: empty course code, title, description: an error under each plus "Please fix the fields marked in red." API without subject and place: 400 with both field errors. | Pass |
| TC-13 | Every card shows subject, place, day and time; no fake card. | Pass |
| TC-14 | Subject Calculus 1 + Library: "No groups match these filters." and "0 groups". | Pass |
| TC-15 | B opens the group: subject, place, time, organizer (OWNER), members; exact spot hidden before acceptance. | Pass |
| TC-16 | `/groups/999999`: "Study group with id 999999 not found", navbar works. | Pass |
| TC-17 | Empty level, from and until give three field errors; nothing sent. Course code prefilled from the group. | Pass |
| TC-18 | B fills level, times, note: dialog closes, group page shows "Your match score is 80%" (40 + 30 + 10 + 0). | Pass |
| TC-19 | One PENDING request in the database; Requested shows "Waiting for the owner, 80% MATCH". | Pass |
| TC-20 | API second request: 409 "You have already applied to this study group"; still one row. | Pass |
| TC-21 | API own group: 409 "You cannot apply to your own study group". | Pass |
| TC-22 | Group date set to yesterday. API: 409 "This meeting has already taken place"; the group disappears from the group list. | Pass |
| TC-23 | A sees level, free time, note, preferences, score 80 and breakdown 100 / 100 / 50 / 0. | Pass |
| TC-24 | B opens the applicants URL: redirected to the public group page, no applicant data. API 403 "Only the organizer can see the requests for this group." | Pass |
| TC-25 | A accepts B: "In your group 2 of 4", "Accepted · 80% match", seats 3 → 2; B's Requested shows "You're in" and the exact spot. | Pass |
| TC-26 | API accept again: 409 "Join request is already accepted"; still one ACCEPTED row. | Pass |
| TC-27 | A declines C: REJECTED in the database, C not a member, C shown under Declined. | Pass |
| TC-28 | API reject of the ACCEPTED request: `200`, status REJECTED, member removed, seats 2 → 3. A later accept of the REJECTED request also gave `200`. This is the PR #42 behaviour; the expected result of Run 1 (`409`) was out of date. | Fail against the old expected result; behaviour is as intended, expected result corrected above |
| TC-29 | UI: B (Advanced) applies to A's Beginner group with Quiet work; "Request sent. Your match score is 70%". Breakdown 100 / 100 / 0 / 0. | Pass |
| TC-30 | API: size-2 group, B accepted, status FULL; C applies: 409 "Study group is full". | Pass |
| TC-31 | UI: 501-character note: "The note can be at most 500 characters.", counter "501 / 500", nothing sent. | Pass |
| TC-32 | UI: subject, level, free time 15:00–19:00, style and place saved; still there after reload and in the profile API response. | Pass |
| TC-33 | API: 400 `subjects[0].level: pick a level for every subject`; profile unchanged. (The UI pre-selects "Intermediate", so the gap can't happen there.) | Pass |
| TC-34 | Changed free time to 14:00–17:00 and style to Mixed group, re-added the subject as Advanced; reload and API show the new values; the next application form was prefilled with them. | Pass |
| TC-35 | Subject = Calculus 1 leaves 1 group (7 before). | Pass |
| TC-36 | Subject = All returns the 7 groups. | Pass |
| TC-37 | Evening shows only the 18:00 group, Morning shows 2 (09:00, 11:00); Next 7 days shows 6 of 7 and hides the group of 20 December; Today shows 0. The filter has parts of the day and date ranges, no "from–until" range. | Pass |
| TC-38 | With a saved profile the form was prefilled (course, level Advanced, 14:00–17:00, Mixed group) and every field could be edited before sending. | Pass |
| TC-39 | Requested shows "Waiting for the owner", "You're in" and "Not accepted". A pending request is cancelled from the group page ("Cancel request"), not from the Requested page; after that "Request to join" is back. | Pass |
| TC-40 | The applicant sees 80 % on the confirmation, on the group page and on Requested. | Pass |
| TC-41 | The applicant sees the total (for example "80% MATCH") in all three places but has no way to open an explanation of it. SRS 7.1 said US-18 was Done. | Fail ([#47](https://github.com/aliwer-qanadil/studymate/issues/47)) |
| TC-42 | The organizer sees the breakdown 100 / 100 / 50 / 0 for each applicant. | Pass |
| TC-43 | UI **Remove** asks for confirmation ("Their seat opens again, and you can accept them back later."); B becomes REJECTED, is shown under Declined, seats 2 → 3; B sees "250118101 picked other students this time" and no exact spot. | Pass |
| TC-44 | UI **Accept after all**: B is ACCEPTED again, the member list is updated, B sees "You're in" and the spot. API the same. | Pass |
| TC-45 | B on a full group (2 of 2) clicks **Leave group** (confirm): request CANCELLED, group FULL → OPEN, "1 seat left" shown, the group is listed on Browse again. | Pass |
| TC-46 | With the meeting dated yesterday: accept after all, remove an accepted member and leave all answered 409 "This meeting has already taken place"; **Accept after all** buttons disabled, **Leave group** not shown. But declining a PENDING request (200) and withdrawing a PENDING request (200) still worked after the meeting; accepting a PENDING request gave 409. The run recorded this as a minor inconsistency; the team then decided it is not a bug, and the expected result above says so. | Pass, by decision |
| TC-47 | The API response has only id, name, subjects, style, places and counts; the page has no email and no "Student ID" label; free time and sessions are absent. **But the page header shows "250118102"**: a new account's name defaults to its student ID, so the ID is visible to every signed-in student. | Fail ([#45](https://github.com/aliwer-qanadil/studymate/issues/45)) |
| TC-48 | No token: 401; a signed-out visitor is redirected to sign-in; another user's id in the URL: 403; unknown student: 404 "Student with id 99999 not found" and the page shows it with the navbar working. | Pass |

Exploratory check (1280 px and 360 px, English, Russian and Kazakh, on Login, Browse, Create, My groups, group page, applicants, Requested, Profile, public profile, application dialog and Create with errors): no raw translation keys, no "undefined", "NaN" or "{placeholder}", no console errors other than the expected 401 and 404 network lines. A static check found every English translation key in the Russian and Kazakh files. The defects found are in the issue table below.

### Acceptance criteria (SRS section 3), run 3

Every criterion passed except US-18 for the applicant:

| Story | Criteria | Result |
| --- | --- | --- |
| US-01 | Valid ID and code create the account and open Browse; empty or badly formatted ID gives a field error and no code | Pass |
| US-02 | A valid code signs in; wrong, expired and badly formatted codes are refused with a clear message and no session | Pass |
| US-03 | Saved values are there after reload; a subject without a level is refused (by API) | Pass |
| US-04 | Changed preferences show on the profile and in the next application | Pass |
| US-05 | A future group is listed with the creator as organizer; a past date or started slot is refused | Pass |
| US-06 | Cards show subject, place and time; with no groups, the page says "No open groups right now." | Pass |
| US-07 | One subject leaves only its groups; "All" brings the full list back | Pass |
| US-08 | Part-of-day and date-range choices narrow the list | Pass |
| US-09 | Subject, place, time, organizer and members shown; exact spot only for accepted members and the organizer | Pass |
| US-10 | Empty required answers are blocked; prefilled answers can be changed | Pass |
| US-11 | One pending request with confirmation; a second one is refused | Pass |
| US-12 | Requested shows Waiting, You're in, Not accepted | Pass |
| US-13 | Organizer sees answers, note and score; anyone else gets 403 and is sent to the public group page | Pass |
| US-14 | Accepted request adds the member; a second accept adds nothing | Pass |
| US-15 | Rejected request is not added | Pass |
| US-16 | The applicant sees a score from 0 to 100 | Pass |
| US-17 | The organizer sees the score; same course and time, two levels apart, no shared preference gives 70 % | Pass |
| US-18 | The organizer sees the breakdown. The applicant sees only the total | Fail for the applicant ([#47](https://github.com/aliwer-qanadil/studymate/issues/47)) |

### Run 3 result summary

| Status | Count |
| --- | --- |
| Pass | 45 (TC-46 by decision) |
| Fail | 3: TC-28 (old expected result, now corrected), TC-41 (#47), TC-47 (#45) |
| Not run | 0 |

The code was changed after this run to fix the issues below, for v0.9.3. See the retest below.

## Retest after the fixes

Retest of 3 December 2026, local Docker, built from the working tree with the fixes (for v0.9.3). Each row was repeated in the browser (Chromium, 360 and 1280 px) or through the API, as written. The organizer signed in through the UI; the two applicants were signed in by verifying the code through the API and putting the token into the browser, so the sign-in screen was not used for them.

| Item | Issue | What was repeated | Actual | Result |
| --- | --- | --- | --- | --- |
| TC-28 | – | API: accept, reject, reject on one request | Accept 200; first reject 200 (REJECTED); second reject 409 "Join request is already rejected" | Pass |
| TC-41 | [#47](https://github.com/aliwer-qanadil/studymate/issues/47) | Applicant opened the group page and Requested | Both show the score breakdown (100 / 100 / 100 / 100, and 100 / 50 / 50 / 0 for the 65 % applicant) | Pass |
| TC-47 | [#45](https://github.com/aliwer-qanadil/studymate/issues/45) | New accounts, then their public profile | New names are "Student" plus five digits (for example "Student 24880"), not the ID; no email or ID on the profile. Old accounts were renamed to "Student" plus **six** digits (100000 + the account number), unlike the five digits of new accounts | Pass |
| Naming rule | [#45](https://github.com/aliwer-qanadil/studymate/issues/45) | Profile username: own student ID, `12345678`, then a real name | Both digit-only names refused in the UI ("Username needs at least one letter.") and in the API (400); a real name accepted | Pass |
| First visit after a pause | [#43](https://github.com/aliwer-qanadil/studymate/issues/43) | – | Needs the sleeping staging services; can only be confirmed on staging after the merge | Not run |
| Login-code limit | [#44](https://github.com/aliwer-qanadil/studymate/issues/44) | Unit tests (`SendCodeAddressTests`), and the header Render really produces sent through the built nginx image. No flood of real requests; the local stack has no `PROXY_SECRET` | The limit counts the real address in both checks | Pass by tests and header check only; not confirmed on staging |
| Long unbroken text | [#46](https://github.com/aliwer-qanadil/studymate/issues/46) | 200 "W" in title, description, exact spot, note and course code; Browse, group page, My groups, Requested, Applicants, Create preview, at 360 and 1280 px | No sideways scrolling anywhere; the preview heading stays inside the screen | Pass |
| Layout in Russian and Kazakh | [#48](https://github.com/aliwer-qanadil/studymate/issues/48) | 360 px: group page, Profile with a recent session, Requested, Browse, in ru and kz | No sideways scrolling | Pass |
| Today's slots | [#49](https://github.com/aliwer-qanadil/studymate/issues/49) | Create page with the clock set to 10:00, 11:00, 13:30, 19:59 and the real time (18:48) | Only later slots are offered; when none are left, Today is not offered. UI only; the API already refused a started slot with 400 | Pass |
| Sign-in page | [#50](https://github.com/aliwer-qanadil/studymate/issues/50) | Sent a code twice in a row, then again | No "Keep me signed in" on either step; the "We just sent you a code" error is replaced by "New code sent." | Pass |
| Hints | [#51](https://github.com/aliwer-qanadil/studymate/issues/51) | Applicants two and one level apart; Create chips | "Level gap is wide" only for two levels apart; Create chips report pressed true / false. No screen reader was used, and the chips of the application form were checked in the source only | Pass (partly) |
| Applicants under 70 % | [#52](https://github.com/aliwer-qanadil/studymate/issues/52) | Organizer opens the applicants page with an applicant below 70 % | 65 % and 50 % applicants show note, free time, preferences and breakdown, at 360 and 1280 px in English and Russian; accept and decline work | Pass |

Main flow through the UI at 1280 px, same run: sign in, create a group, apply (100 %), accept, a third student applies (65 %) and is declined, accept after all (group full), the second student leaves (seat free, group open again and in the public list), log out (token answers 401). All steps passed. The retest also showed #52: the 65 % row did not show the applicant's note.

## Load test (NFR-01)

Target (SRS section 4): 100 concurrent users, 1,000 upcoming groups, 95 % of group-list requests within 2 seconds.

| | |
| --- | --- |
| Machine | MacBook Air M1 (8 cores), Docker Desktop VM with 8 CPUs and 3.9 GiB, local Docker, through nginx |
| Data | 1,000 groups from `load-test.sql`; `GET /api/groups` returned 1,011 groups, 519,081 bytes |
| Load | k6, 100 users, 1 minute, 1 second pause between requests; database pool size 5 (default) |

| Run | p50 | p95 | max | requests/s | failed |
| --- | --- | --- | --- | --- | --- |
| 1 | 323.5 ms | 1.62 s | 5.41 s | 64.6 | 0 % (0 of 3957) |
| 2 | 171.4 ms | 612.9 ms | 1.48 s | 81.5 | 0 % (0 of 4992) |
| 3 | 471.4 ms | 1.58 s | 3.36 s | 63.1 | 0 % (0 of 3888) |
| Median | 323.5 ms | 1.58 s | 3.36 s | 64.6 | 0 % |

Result: passed in all three runs (p95 under 2 seconds, 0 % failed), with little margin: p95 was about 1.6 s in two of three runs. The backend was saturated (65 requests/s, not the ideal 100). This was measured on a fast laptop. **The free hosting has far less CPU, so production will be slower.** The list is not paged: every open group is returned (519 KB per request). In the run, the SQL query took 6 ms and a single request 79 ms, so the time goes into building and sending the large answer on a busy CPU, not into the database. Paging the list is the smallest fix if the margin matters.

Repeat it (needs the app running with Docker Compose; replace `studymate-qa` with the compose project name; never run the SQL on staging or production):

```bash
docker exec -i studymate-qa-db-1 psql -U studymate -d studymate < docs/qa/load-test.sql
docker run --rm -i --network studymate-qa_default -e BASE_URL=http://frontend grafana/k6 run - < docs/qa/load-test.js
```

## Run 4: production

Needs **two students with real SDU emails**: the codes are sent to `<student ID>@sdu.edu.kz`, and there are no shared test accounts. Use a student who has not used the production site before as Student A (organizer) and a second one as Student B (applicant), on a phone and a second computer. Sign-in accepts only IDs whose last three digits are 001–500. Open the site a few minutes before starting, because the free hosting sleeps. Production has no demo data and no database access: cases that need a moved date or a database edit (TC-06, TC-22, TC-46) can't be run there; write "Not run" and the reason. "API" steps need `curl` with the token from a signed-in session.

| | |
| --- | --- |
| Date | |
| Release | |
| Devices | |
| Testers | |

| ID | What to do | Actual | Result |
| --- | --- | --- | --- |
| TC-01 | Sign in with a valid student ID and the emailed code | | |
| TC-02 | Enter an 8-digit student ID | | |
| TC-03 | Submit with the ID empty | | |
| TC-04 | Sign in with the correct code | | |
| TC-05 | Enter a wrong 6-digit code | | |
| TC-06 | Enter a code after it expired (10 minutes) | | |
| TC-07 | Enter 5 digits, then letters, as the code | | |
| TC-08 | Signed out, open Groups, Requested, Profile; API without token | | |
| TC-09 | A creates a group for tomorrow | | |
| TC-10 | Create a group for a past date or a started slot today (API for yesterday) | | |
| TC-11 | Enter a 256-character title | | |
| TC-12 | Leave course code, title, description empty | | |
| TC-13 | Open Browse | | |
| TC-14 | Use filters that match nothing | | |
| TC-15 | B opens A's group | | |
| TC-16 | Open `/groups/999999` | | |
| TC-17 | B opens the application form, leaves required answers empty | | |
| TC-18 | B fills in the form and sends | | |
| TC-19 | B opens Requested | | |
| TC-20 | B applies again to the same group (API) | | |
| TC-21 | A applies to A's own group (API) | | |
| TC-22 | Apply to a group whose meeting is over | | |
| TC-23 | A opens the applicants page | | |
| TC-24 | B opens A's applicants URL | | |
| TC-25 | A accepts B | | |
| TC-26 | Accept the same request again (API) | | |
| TC-27 | A declines a request | | |
| TC-28 | Reject an accepted request; reject a rejected one | | |
| TC-29 | B applies with the same course and time, two levels apart, no shared preference | | |
| TC-30 | Apply to a full group (size-2 group with one member) | | |
| TC-31 | Enter a 501-character note | | |
| TC-32 | Save subject, level, free time, style, place on Profile; reload | | |
| TC-33 | Save a subject without a level (API) | | |
| TC-34 | Change the saved preferences; open an application form | | |
| TC-35 | Filter Browse by one subject | | |
| TC-36 | Set the subject filter back to "All" | | |
| TC-37 | Use the part-of-day and date filters | | |
| TC-38 | Open the form with a saved profile, edit answers, send | | |
| TC-39 | Check Requested for each status; cancel a waiting request | | |
| TC-40 | Check the score after applying | | |
| TC-41 | As applicant, open the explanation of the score | | |
| TC-42 | As organizer, check the breakdown per applicant | | |
| TC-43 | Remove an accepted member | | |
| TC-44 | Accept a declined student after all | | |
| TC-45 | An accepted student leaves a full group | | |
| TC-46 | Accept, remove, leave after the meeting; decline a pending request | | |
| TC-47 | Open another student's public profile | | |
| TC-48 | Open a public profile signed out; unknown student; other user's id (API) | | |

Copy the Actual text of any failure into a GitHub Issue and add it to the table below.

## All issues

| Issue | Severity | Area | From | Status |
| --- | --- | --- | --- | --- |
| [#4](https://github.com/aliwer-qanadil/studymate/issues/4) POST/PUT/PATCH through Docker frontend fail with 403 | Critical | frontend | TC-01 | Fixed (PR #12) |
| [#5](https://github.com/aliwer-qanadil/studymate/issues/5) `docker compose up` never starts the frontend | Critical | backend | setup | Fixed (PR #13) |
| [#6](https://github.com/aliwer-qanadil/studymate/issues/6) API has no authentication | Critical | auth | TC-08, TC-24 | Fixed (PR #14) |
| [#7](https://github.com/aliwer-qanadil/studymate/issues/7) No application form; every applicant scores 100% | Major | frontend | TC-17, TC-18 | Fixed |
| [#8](https://github.com/aliwer-qanadil/studymate/issues/8) Fake hard-coded PHYS 121 card on Browse | Major | frontend | TC-13, TC-14 | Fixed |
| [#9](https://github.com/aliwer-qanadil/studymate/issues/9) Create form doesn't mark empty or too-long fields | Minor | frontend | TC-12 | Fixed |
| [#10](https://github.com/aliwer-qanadil/studymate/issues/10) Applicants page for a non-organizer says "not found" and labels them OWNER | Minor | frontend | TC-24 | Fixed |
| [#11](https://github.com/aliwer-qanadil/studymate/issues/11) Halloween pumpkins cover the Post request button | Minor | frontend | exploratory | Fixed |
| [#18](https://github.com/aliwer-qanadil/studymate/issues/18) Pages overflow sideways on a phone | Major | frontend | Week 13 UI pass | Fixed |
| [#19](https://github.com/aliwer-qanadil/studymate/issues/19) Blank pages while loading; tab title "studymate" | Minor | frontend | Week 13 UI pass | Fixed |
| [#20](https://github.com/aliwer-qanadil/studymate/issues/20) Backend can't be deployed: CORS and mail hard-coded | Major | backend | Week 11 | Fixed |
| [#21](https://github.com/aliwer-qanadil/studymate/issues/21) Meetings that ended today are still listed and joinable | Minor | backend | run 2 | Fixed |
| [#22](https://github.com/aliwer-qanadil/studymate/issues/22) Simultaneous requests can create duplicates | Minor | backend | Week 12 review | Fixed |
| [#43](https://github.com/aliwer-qanadil/studymate/issues/43) First visit after a pause shows an error: nginx gave up after 30 s while the API needed 151 s to start (measured on staging, 3 December) | Major | deployment | Staging, 3 Dec | Fixed for v0.9.3 (lighter JVM start, nginx waits up to 240 s); to be confirmed on staging |
| [#44](https://github.com/aliwer-qanadil/studymate/issues/44) The limit on login codes per network address can be bypassed with a faked `X-Forwarded-For` header | Major (security) | backend | Staging, 3 Dec | Fixed for v0.9.3; checked by unit tests and a header check, not confirmed on staging; needs `PROXY_SECRET` |
| [#45](https://github.com/aliwer-qanadil/studymate/issues/45) A new account's public name is its student ID (now "Student 12345"; old accounts are renamed at start-up, to six digits) | Major | backend | TC-47 | Fixed for v0.9.3, retest passed |
| [#46](https://github.com/aliwer-qanadil/studymate/issues/46) One long unbroken title or note pushes Browse and the group page off screen | Major | frontend | Run 3 | Fixed for v0.9.3, retest passed |
| [#47](https://github.com/aliwer-qanadil/studymate/issues/47) Applicants can't see their score breakdown (US-18) | Major | frontend | TC-41 | Fixed for v0.9.3, retest passed |
| [#48](https://github.com/aliwer-qanadil/studymate/issues/48) Sideways scrolling at 360 px in Russian and Kazakh (group facts, recent sessions) | Minor | frontend | Run 3 | Fixed for v0.9.3, retest passed |
| [#49](https://github.com/aliwer-qanadil/studymate/issues/49) The Create form offers today's slots that have already started | Minor | frontend | Run 3 | Fixed for v0.9.3, retest passed |
| [#50](https://github.com/aliwer-qanadil/studymate/issues/50) Sign-in page: "Keep me signed in" does nothing (removed); an old error stays after sending a new code | Minor | frontend | Run 3, TC-06 | Fixed for v0.9.3, retest passed |
| [#51](https://github.com/aliwer-qanadil/studymate/issues/51) "Level gap is wide" also shows for a one-level gap; preference chips don't report their state to screen readers | Minor | frontend | Run 3 | Fixed for v0.9.3, retest passed (no screen reader used) |
| [#52](https://github.com/aliwer-qanadil/studymate/issues/52) Applicants scoring under 70 % are shown in a short row without their note, free time and score breakdown (US-13, US-18); now every applicant gets the full card | Major | frontend | Retest, 3 Dec | Fixed for v0.9.3, retest passed |

Update this file after each run. Log every Fail as a GitHub Issue.
