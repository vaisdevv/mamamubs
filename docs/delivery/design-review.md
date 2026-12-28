# Mama MUBS design and local verification

28 December 2026 · Private review · F-01, F-03, F-04, F-05, F-06, F-12, X-20

## Design choices

The first screen gives students Hadilah’s name, the office, a ten-question quiz and direct links to campus concerns. The question has the scale of a poster. The paper margin and dashed edge belong to the topic list. The line describes a day in Nakawa. Each labelled stop opens an agenda question.

| Element | Treatment |
|---|---|
| Colour | Warm paper `#FFFCF7`, ink `#171714`, orange `#FF842E` with dark text, burnt orange `#A84400` for small accents, blue-grey `#D3DDE2` for decorative rules. Dark and high-contrast alternatives use the same [stylesheet](../../src/style.css). |
| Type | Local Plus Jakarta Sans. Body 1rem, weight 500 with 1.55 line height. Labels 650–750. Headings 800. Home question 2.45rem to 5.65rem. |
| Layout | 4 px spacing unit, 5% phone gutters and a 1,192 px content limit. Single column until the two-part opening fits at 761 px. |
| Edges and depth | 4 px corners and a light paper shadow on the notebook, 0.6rem on primary actions and 0.85rem on panels. |
| Feedback | Ease-out at 150–180 ms for the route and arrows, 550 ms for the result circle. Reduced motion shows the finished state. No extra font, animation library or WebGL is needed. |

## Page flow

- Home leads with the quiz and keeps each topic one tap away. Below them, Campus Voice offers available reports, questions and chat. Published material and seasonal actions follow the existing flags.
- Agenda retains specific URLs, Back and Forward, filters, sharing and gated commitments. The chosen topic carries into reports and questions.
- The quiz gives every answer equal weight visually and supports horizontal swipes. Results show every highest positive interest and handle no preference. The updates question maps to the existing Other category and links to the journal. Ties have no default selection. An explicit send shares a single interest.
- Meet includes an empty journal state. Join, chat, accessibility, privacy and staff keep their existing permissions. Preview access and submissions still use the existing server controls.

## Local setup

Use Node 24.13 or newer and pnpm 12.31.0. In a fresh checkout run the following from the repository root.

~~~sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
pnpm start
~~~

Open [the local site](http://127.0.0.1:3000). Use fictional data only. The local database resets on restart. Run `pnpm assets` after browser edits in development. For a complete release check, install Chromium with `pnpm exec playwright install chromium` and run `pnpm verify`.

## Acceptance evidence

The local review uses synthetic data and Chromium. Private screenshots and measurements are in `.local/integrated/`, excluded from version control.

| Check | Result | Evidence and limits |
|---|---|---|
| Five-second understanding | Not tested | The candidate, office, question and main action are visible on the first 360 × 740 screen. First-time viewers still need to assess it. |
| Recognition with logo covered | Not tested | Hadilah, the MUBS role and the Nakawa route remain visible. No recognition study has run. |
| Phone, keyboard and screen reader | Partial | Chromium taps and keyboard completion, Back, restart and choice of a tied interest were checked. Automated axe checks cover the phone routes. TalkBack, VoiceOver and physical handsets were not tested. |
| Reduced motion, no WebGL and slow connection | Pass locally | Screens and a touch quiz ran with reduced motion and WebGL disabled. Additional cold home runs used 150 ms latency, 1.6 Mbps download, 750 Kbps upload and 4× CPU slowdown. |
| Performance | Partial | Compressed home 129,931 bytes including 90,255 bytes of initial JavaScript. Initial install resources bring the total to 151,111 bytes. Field p75 is untested. See timing notes below. |
| Factual integrity | Pass for reviewed changes | The three intake topics and ten prompts remain intact. No student answers are used as campaign positions. Approval gaps appear below. |
| Responsive review | Pass locally | Reviewed 360, 768 and 1440 px captures. At 360 × 740 the first topic moved from y=970 to y=509. The third row ends at y=667 and the phone bar starts at y=670. No horizontal overflow across eight paths at five widths in default and combined dark, high-contrast, low-data and large-text settings. Moved the oversized megaphone out of the first mobile screen and reduced it beside Campus Voice. |
| Measurement, three experiments and five-person test | Pass for plan | Proposed below. No recruitment, experiments or new tracking took place. |

## Timing and test notes

The initial build, lint, formatting, TypeScript and 31 unit tests passed. An initial browser run passed 17 of 20 cases. A new test had an incorrect selector for the Topic control. The accessibility tree confirmed the expected selection. The corrected test checks the named combobox and the exact value. The local feedback request exceeded its timeout and LCP reached 4.99 seconds during concurrent work. Separate throttled samples gave 1.58, 2.36 and 2.17 seconds for LCP with 0.0054 CLS. Menu click durations reached 544 ms. These are lab observations. Individual event timings are not a field INP measurement.

The isolated build passed. A Windows restart interrupted the first isolated attempt. The next run passed all 20 browser tests in one sequence, including the feedback case with its original timeout. The throttled home LCP was 992 ms. The isolated suite used loopback ports 3271 and 3272. The application sources matched the workspace, as did the generated HTML, CSS and all 16 JavaScript chunks after resolving build-specific filenames.

On the running workspace preview, three more cold mobile visits measured home LCP of 0.98–1.10 seconds, quiz LCP of 1.88–1.99 seconds and maximum CLS of 0.024. Selecting an answer took 40 ms on each run. Menu opening took 80–368 ms across those visits and eight further checks. Nine of eleven were below 200 ms, with a nearest-rank sample p75 of 160 ms. Verify the slower outliers on a physical phone. See `standalone-performance.json` and `menu-performance.json` in the private evidence folder. No live traffic, owner acceptance or deployment is implied.

## Measurement and usability plan

Count arrivals, quiz starts and completions only after analytics opt-in. Review completions per start with a non-zero denominator. Keep optional interest submissions separate from quiz completion. If approved, add an aggregate opt-in event for opening a result topic and use the existing share event for a completed public-link action. Exclude quiz answers, URL text, message content, identity, political preference and inferred support. Suppress small groups.

Test one change at a time with the same participant tasks and accessible controls.

| A/B comparison | Measure | Guardrail |
|---|---|---|
| “Take the quiz” versus “Find my priorities” | Completions per consenting arrival | Students understand what will be sent |
| Time of day above topic versus topic above time of day | Correct topic opened on the first try | All links remain visible at 360 px |
| Explanation of optional sharing above results versus immediately before the selector | Correct understanding of what leaves the phone | No automatic sending or preselection |

### Five-person usability script

Recruit five consenting students with varied schedules, phone sizes and data access. Include a screen-reader user where possible. Use a private review build, fictional issues and no personal details. Record task outcomes, elapsed time and hesitation without names.

1. Show the home screen for five seconds, then hide it. Ask who the site is for, what the visitor can do and what they expect next.
2. Cover the wordmark. Ask what still identifies this as the Mama MUBS project.
3. Ask the participant to find canteen prices, open a question and return to the selected topic. Observe any loss of context.
4. Ask them to complete the quiz, correct one answer and explain a tie. Before they press anything, ask what the team has received. Give them the choice to share nothing.
5. Ask them to copy a public topic link, then open the shared link. Ask whether any personal answers are visible. Repeat the main action with reduced motion and a slow connection.

If two students struggle at the same step, revise it and retest.

### Approval and evidence gaps

Keep the [electoral register](../legal/electoral-rules.md), [permissions register](../legal/permissions.md) and [open decisions](../registers/questions.md) in force. Obtain written review of the campaign window, institutional name and crest, sponsor and publisher wording, digital spending, privacy notice, controller, registration, consent, retention and contact details. If fundraising is proposed later, confirm eligibility, records, registration and payment arrangements first. No donation flow was added.

- [NEEDED: approved manifesto, costings and candidate quiz positions before any comparison]
- [NEEDED: approved biography and releases for portraits, logos and endorsements before publication]
- [NEEDED: official dates, polling instructions and written approval for public release]
- [NEEDED: controller contact and approved collection and moderation arrangements]

These are review items. No fictitious figures, promises, quotes, endorsements or deadlines were inserted into the public interface.
