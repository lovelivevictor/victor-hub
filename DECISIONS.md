# Decisions

- **3D without a library.** The scene is drawn on a plain canvas (about 8 KB) instead of Three.js. It loads fast on the glasses and nothing is downloaded from another site. If the 3D drawing fails, the flat version takes over.
- **Model first in Full lecture.** The lesson opens on the 3D model with the wheel question as its first step, like the X-ray page. Variables and terms follow, and each step also defines its own terms.
- **Quick view has 49 short screens.** More pictures means more screens. The button at the top left jumps between parts.
- **Keys match the hub.** Arrows move the highlight, Enter selects. Escape or Backspace goes: screen, lesson parts, lesson list, hub.
- **On a computer,** Left and Right change the step in Full lecture. Zoom uses the buttons or Ctrl + scroll, so normal scrolling still moves the page.
- **The game has a "No timer" choice,** used automatically when reduced motion is on.
- **Answers are calculated.** Quiz answers, card values and practice answers come from code, then the pages in `math/tests/` check them a second way.
- **Practice, the lab and the game use buttons,** so they work with select alone.
- **Hub changes:** Radiology is now Education with Math and Radiology groups. The HESI countdown is gone. The old nested copies of the hub were not touched.
- **Built straight through.** Victor asked for everything without stopping, so lessons were not approved one at a time.
- **One shared picture and 3D kit.** Every course uses the same drawing code. A new course only needs a content folder.
- **Unit reviews build themselves** from the lessons in the unit, with new numbers each time.
- **Course notes, tools and links** live in each `course.js`, so the CLEP note and test tools did not need changes to the lesson pages.
- **CLEP questions are patterns, not fixed questions.** The numbers change on each retake. The first try of each test is always the same.
- **The test clock runs only while a question, the list or the calculator is open.** Pausing or leaving stops it. The real exam does not pause.
- **Leaving Section 1 is final,** like the real exam.
- **A blank answer counts as missed** and goes in the missed pile.
- **Results show raw score and percent only.** No CLEP score, no pass prediction.
- **The calculator reads typed math with its own small reader.** It never runs outside code.
- **MATH 1324 topics** come from Collin, El Paso, Texas A&M San Antonio and South Plains syllabi.
- **One commit per course,** because Git was installed after the lessons were built.

- **Moving map comes from Meta Travel Deck by GorgeousBodge (MIT).** The closest Google Maps projects had no license or needed a paid Google key. Google's own picture stays for browsing and as the backup.
- **Directions never wait for the live map.** If it is slow or the device can't draw it, Google's picture shows instead.
- **Claude screen borrows from claude-glasses by Rodolfo Alves Patrício da Costa (MIT):** live answers, read-aloud, hands-free talk.
- **A lesson counts as finished** once its quiz is done or its last screen is reached.
- **Progress lives on the device first.** The Sheet joins devices: newest place, best score, nothing erased. The Sheet link is never in this repo; it sits in the Sheet locked with the PIN.
