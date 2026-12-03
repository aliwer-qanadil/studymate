# Code freeze record

**Freeze date:** 25 November 2026, the day of the `v0.9-beta` tag.

**The rule** ([`CONTRIBUTING.md`](../CONTRIBUTING.md#code-freeze)): from 25 November 2026 until the final defense, no new features are merged, only fixes for bugs already logged as GitHub Issues. Every fix goes through a pull request and a review, is checked on staging, and reaches production only with the next release tag. A change that is not a logged bug fix breaks the freeze and must be justified at the defense.

## Pull requests merged after the v0.9-beta tag

The tag `v0.9-beta` points at the merge of PR #35. Seven pull requests were merged after it. Linked issues were checked with `gh pr view N --json closingIssuesReferences`: none of the seven closes an issue.

| PR | Merged | What it changed | Type | Linked issue | Within the freeze rules |
| --- | --- | --- | --- | --- | --- |
| [#36](https://github.com/aliwer-qanadil/studymate/pull/36) | 2026-11-25 | Production config (`render.yaml`) and docs point at the real Render addresses | Config and docs | none | Not a feature, but not a logged bug fix either |
| [#37](https://github.com/aliwer-qanadil/studymate/pull/37) | 2026-11-25 | Rollback guide says to run the workflow from the tag, not `main`; comment-only change in the workflow file | Docs | none | Not a feature, but not a logged bug fix either |
| [#38](https://github.com/aliwer-qanadil/studymate/pull/38) | 2026-11-25 | Records the staging rollback rehearsal in `docs/DEPLOY.md` | Docs | none | Not a feature, but not a logged bug fix either |
| [#39](https://github.com/aliwer-qanadil/studymate/pull/39) | 2026-11-25 | Replaces the six placeholder subjects with 129 SDU courses; the pickers choose by course code | Feature | none | **No** |
| [#40](https://github.com/aliwer-qanadil/studymate/pull/40) | 2026-11-25 | CI caches Maven downloads in the Docker build job, after the `docker` job failed with HTTP 429 from Maven Central on PR #39 | CI | none | Not a feature, but not a logged bug fix either |
| [#41](https://github.com/aliwer-qanadil/studymate/pull/41) | 2026-11-25 | The course code error message example changes from "MATH 161" to "CSS 105" (en, ru, kz) | Bug fix, not logged | none | **No** (bug fix without an issue) |
| [#42](https://github.com/aliwer-qanadil/studymate/pull/42) | 2026-11-27 | Organizers can undo decisions, accepted members can leave, public student profiles; fix for an accept/cancel race; login codes limited per student ID | Features and two bug fixes, not logged | none | **No** |

"Not a feature, but not a logged bug fix either": the rule's second sentence allows only logged bug fixes, and these changes have no issue. No reason or approval for them is recorded in the pull requests. They are listed here as they are, without a verdict.

GitHub shows no review on any of #36 to #42. Staging checks are recorded only where the description says so: #36 says staging and production health were checked; #39 says it was checked in the browser (not stated where); the others record none.

Tags: `v0.9.1` (25 November 2026) contains #36 to #41; `v0.9.2` (27 November 2026) adds #42.

## Exceptions

Changes that broke the rule:

- **#39, SDU course list (feature).** A new feature after the freeze, with no linked issue. The description explains what changed and why picking by code is needed, but gives no reason for shipping it during the freeze. A reason for the exception is not recorded.
- **#41, course code message (bug fix without an issue).** A fix, but not for a logged bug. Its description says the old example "MATH 161" was "a placeholder code removed from the subject list in #39", so it fixes a leftover of #39. No issue was opened and no freeze reason is recorded.
- **#42, membership review and public profiles (features, plus two fixes without issues).** The description says: "**Code freeze exception:** the team lead chose to ship this before the defense, even though it goes beyond bug fixes." The two fixes in it (the accept/cancel race, and the per-student limit on login codes) have no issue either. The "Why" section of the description says: "Found while testing edge cases." Nothing else is recorded about the reason.

Changes that are not features but were not logged bug fixes: #36, #37, #38 and #40 (see the table). No reason is recorded for them.

## v0.9.3

v0.9.3 contains only fixes for bugs logged as issues #43 to #52, plus the documents and test files Milestone 3 asks for. It is not part of the table above, which lists the pull requests merged after the v0.9-beta tag up to v0.9.2.
