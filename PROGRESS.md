# Progress

| Course | Lessons | Extras | Status |
|---|---|---|---|
| Trigonometry (MATH 1316) | 29 of 29 | 6 unit reviews, final practice test | Live |
| Business Math (MATH 1324) | 18 of 18 | Unit reviews, final practice | Live |
| Finance Math | 8 of 8 | Review | Live |
| CLEP Precalculus | 32 of 32 | Quick check, topic drills, two timed tests, results, missed pile, calculator | Live |

**CLEP question bank:** 133 question patterns with changing numbers, 41 skills. Each full test has 48 questions (25 + 23). No pattern is in both tests.

| Moving map, progress bars, shared progress, new Claude screen | | On branch `maps-progress-claude`, not live | Built and tested on this computer |
| Lecture videos | 87 math lessons, 24 radiology topics | 408 videos: lectures plus short worked examples | On the same branch, not live |
| X-ray circuit in Education | 3D walkthrough, flashcards, game | | On the same branch, not live |
| Claude without a key | Private page on claude.ai, button in the hub | | Built. Needs Victor to press Allow once |

**Next**
1. Victor looks at the draft and says yes, then it goes live.
2. Victor tests on the glasses: courses, Practice drive, Claude.
3. Connect the Sheet once (script in `progress-sync/Code.gs`): add it to the Sheet, deploy as a web app, paste its link in Education.

**Problems**
- The Sheet script has not run in a real Sheet yet, and Claude has only been tested with a pretend Claude (no key here).
- The live map has no traffic and does not know about closures.
- Videos: checked that they exist and allow playing here. Chosen by title, length and teacher, not watched start to finish.
- Not tested on the glasses. Only Victor can do that.
- Business Math topics come from other Texas colleges' MATH 1324 syllabi. No Dallas College one was found.

**Tests** (open while the local server runs): `math/tests/all.html` lesson content, `app.html` lesson screens, `bank.html` CLEP questions and coverage, `exam.html` timed tests and calculator, `hub.html` the hub itself, `sync.html` shared progress. `maps/tests/drive.html` the drive (needs a real browser window for the live map), `claude/tests/chat.html` the Claude screen with a pretend Claude.