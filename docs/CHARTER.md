# Study Mate: case status page

**Project:** Study Mate, a web app for SDU students to find classmates for in-person study groups (SOE 205 Capstone, team Study Devs). **Production:** https://studymate-edrp.onrender.com
**Team:** Arlan Akylbekov (PM), Alisher Kanadil (frontend), Yelnar Mamirkhanov (backend), Agabek Segizbay (backend support, QA), Bakdaulet Sultanbekov (design).

**Criteria.** The team defended Milestone 2 in class and received no written charter or tier. So the criteria are the 18 stories in [`SRS.md`](SRS.md), within the scope of the October [Team Charter](Team_Charter.md). The team is aiming for the Expert tier, not yet confirmed by the instructor.

**Results.** Local: QA run 3 (3 December 2026, v0.9.2 code) and the retest of the v0.9.3 fixes the same day ([`qa/test-cases.md`](qa/test-cases.md)). Production: run 4 not done.

| Story | Priority | Criterion | Local | Production |
| --- | --- | --- | --- | --- |
| US-01 Register | Must | Valid ID and code create the account | Pass | Not run yet |
| US-02 Sign in | Must | Valid code signs in; bad codes refused | Pass | Not run yet |
| US-03 Save preferences | Should | Subjects, levels, free time saved | Pass | Not run yet |
| US-04 Edit preferences | Could | Changes show on the profile | Pass | Not run yet |
| US-05 Create group | Must | Future group listed; past time refused | Pass | Not run yet |
| US-06 Browse groups | Must | Subject, place, time; empty state | Pass | Not run yet |
| US-07 Filter by subject | Should | One subject; clear restores list | Pass | Not run yet |
| US-08 Filter by time | Should | Part of day, date range | Pass | Not run yet |
| US-09 View group details | Must | Subject, place, time, organizer | Pass | Not run yet |
| US-10 Answer questions | Must | Required answers; prefilled, editable | Pass | Not run yet |
| US-11 Submit request | Must | One pending request; no duplicate | Pass | Not run yet |
| US-12 Request status | Should | Requested page shows status | Pass | Not run yet |
| US-13 Incoming requests | Must | Organizer sees answers and score | Pass (since v0.9.3) | Not run yet |
| US-14 Accept request | Must | Applicant becomes member, once | Pass | Not run yet |
| US-15 Reject request | Must | Rejected applicant not added | Pass | Not run yet |
| US-16 Own score | Should | Applicant sees 0 to 100 | Pass | Not run yet |
| US-17 Organizer sees score | Must | Score from saved answers; 70 % case | Pass | Not run yet |
| US-18 Explain score | Should | Subject, time, level, preferences | Pass (since v0.9.3) | Not run yet |

US-13 and US-18 failed in v0.9.2 for applicants under 70 % (#52), and US-18 for applicants (#47, retest passed).

**Known limitations** (full list in [`RELEASE_NOTES.md`](RELEASE_NOTES.md))
- After the free hosting sleeps, the first visit can show an error; the fix (#43) is confirmed only on staging after the merge.
- The sign-in form accepts only student IDs whose last three digits are 001–500.
- Login emails come from a free service: they may land in spam, at most 300 a day, and the quota can be used up on purpose.
- Load test passed on a laptop (p95 1.58 s); the free hosting is slower. Usability with five new students (NFR-04) is not tested.
