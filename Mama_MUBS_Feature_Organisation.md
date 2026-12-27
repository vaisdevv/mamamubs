# Mama MUBS: Feature Organisation

**Version 0.1, 27 December 2026.** Follows the Documentation Master Plan and uses its feature IDs. Where the two differ on launch scope or timing, this file is newer.

**What changed:** launch is mid or late January to build recognition and support. Campaign dates, polling dates and electoral rules are not out. The official campaign comes much later.

## 1. The idea

A student should see six places, not forty features. Every feature lives inside one of those places, and the site changes what it puts forward as the season changes.

Three rules keep it light:

1. **One feature, one home.** Other pages may link to it, but never rebuild it.
2. **One main action per screen.** Everything else is quieter.
3. **Nothing empty on show.** A feature with no content or not yet switched on stays hidden.

## 2. The site at a glance

```mermaid
flowchart TD
  H[Home] --> Q[Quiz]
  H --> A[Agenda]
  H --> C[Campus Voice]
  H --> M[Meet Hadilah]
  H --> J[Join In]
  H -.-> E[Events: appears on Home, gets a menu slot in campaign]
```

**Phone layout:** a bottom bar with Home, Agenda, Quiz (raised, in the middle), Voice and Join. Meet Hadilah, Events, accessibility and privacy sit in the top menu. **Desktop:** the same items across the top.

## 3. What stands out

Only three things get their own visual weight. If everything shouts, nothing does.

| Standout | Why it earns it | Where |
|---|---|---|
| **Match quiz** (F-05) | Fastest way for a stranger to find themselves in her ideas | Main button on Home, centre of the bottom bar, full screen |
| **Fix My Campus** (F-04) | Gives students a reason to return and gives the team real evidence | Its own hub and a live strip of top issues on Home |
| **Ask Hadilah** (F-06) | Builds a relationship before anyone asks for a vote | Home card and second tab in Campus Voice |

At polling time the **Vote Day page** (F-09) takes over as the single standout and the other three step down.

## 4. The six places

### 4.1 Home (F-01)
Top to bottom: who she is in one line and one photo; the quiz button; three priorities; top campus issues; one question answered this week; latest updates; next event if there is one; join strip. Seven or eight short blocks, no carousel, no pop-up on arrival.

### 4.2 Meet Hadilah
One scrolling page.

| Section | Features merged in |
|---|---|
| Story and record | F-02 |
| The team | X-22 meet the team |
| Who backs her | X-10 endorsements, X-01 student stories: one wall with a filter for "leaders" and "students" |
| Journal | X-21 short posts and videos, X-15 diary gallery, X-17 digest signup: one feed, three filters |

The feed also shows its two newest items on Home.

### 4.3 Agenda
| Section | Features merged in |
|---|---|
| Promise cards | F-03 |
| "Show me mine" | F-13 My Manifesto, X-12 group pages, X-22 club pages. One filter on the promise list by year, residence, group or concern, with a shareable card. Each filtered view has its own link |
| Cost, inside each card | F-14, opened with "How will this be paid for?" |
| Progress, inside each card | X-03 promise tracker: a status badge that only becomes active after election |
| "What can a Guild President do?" | X-02 Guild 101, a short collapsible explainer at the top |
| Common misunderstandings | X-04 Myth vs fact, shown under the related promise, plus one list |

This is the biggest saving. Six features that sounded like six pages become one list that answers follow-up questions.

### 4.4 Campus Voice
Three tabs.

| Tab | Features merged in |
|---|---|
| **Issues** | F-04 Fix My Campus, X-06 rate your campus (a rating row at the top of each location), X-22 suggestion box (a "send privately" switch on the same form) |
| **Ask** | F-06 questions, X-19 Ask me anything (the live hour is the same question queue with a video above it), X-22 voice notes (an answer format) |
| **Play** | X-05 poll of the week, X-14 campus trivia |

The current poll also appears as one card on Home. **X-13 opportunity board** gets a clear card inside this hub and on Home when it has entries, because internships are one of her ticked issues. It has its own address so it can be shared alone.

### 4.5 Events
One calendar with a list and map view.

| Item type | Features merged in |
|---|---|
| Campus stops and RSVP | F-08 |
| "Invite her to your class or hostel" | F-08 request a visit and X-07 hall chat: one form |
| Debates and live sessions | X-11, and the announcement for X-19 |
| Polling day | F-09, pinned when the date is confirmed |

Before there is anything to list, the invite form sits on Join In and Events stays hidden.

### 4.6 Join In
One sign-up, then choose how to help. Nobody fills in their name twice.

| Choice | Features merged in |
|---|---|
| "I'm with her" | Pledge (later), X-18 vote buddy (offered after pledging) |
| Share it | F-07 frame generator, X-08 stickers, X-09 printable kit: one **Share Kit** screen |
| Volunteer | F-10 ambassadors with link, tasks and leaderboard |
| Get merch | X-16, only if the rules allow |

## 5. Things that live everywhere

These are behaviours, not pages, and they add no menu items.

| Behaviour | Features |
|---|---|
| Share button on quiz results, promises, issues, answers, events | F-12 |
| QR arrival greeting on whatever page the code points to | F-11 |
| Accessibility and low data settings in the top menu | X-20 |
| Moderated comments under journal posts | X-21 |
| Thank you and transition | X-22, a Home state after polling |

## 6. Seasons: build once, switch on later

One setting, controlled by the candidate or campaign manager, changes what is visible. Each feature also has its own switch.

| Feature group | Pre-campaign (January) | Campaign | Polling week | After |
|---|---|---|---|---|
| Home, Meet Hadilah, Journal | On | On | On | On |
| Agenda | "Ideas we're listening on" | Firm promises with costs | On | Promise tracker |
| Quiz | "What matters to you?", no candidate match score | Full match quiz | On | Off |
| Fix My Campus, Ask, Poll, Trivia, Opportunities | On | On | Moderated more tightly | Issues stay open |
| Join In | "Follow and volunteer" | Pledge, ambassadors, vote buddy | Pledge and reminders | Follow |
| Share Kit | Neutral profile frame, no vote wording | Full kit | Full kit | Off |
| Events | Listening meet-ups if permitted | Full calendar | Vote Day on top | Off |
| Endorsements, merch | Off | If rules allow | If rules allow | Off |

**Why January is quieter.** Without the rules, we don't know whether early campaigning is allowed. Asking for votes too soon could get her disqualified. Launch with "get to know me and tell me what needs fixing", with no vote requests, countdown or rewards, and have the electoral body or the Dean of Students' office confirm that even this is acceptable.

The January quiz and agenda still collect what students care about, which is what will shape the real promises.

## 7. The team dashboard

Thirteen tools become five screens.

| Screen | Contains | What it answers |
|---|---|---|
| **Today** | D-05 morning summary, D-13 alerts, D-01 heatmap | What needs attention now? |
| **Inbox** | D-03 questions, D-12 moderation, issue review | What is waiting for a person? |
| **People** | D-07 supporters and broadcasts, D-08 vote gap, D-09 volunteers, D-04 election day | Who is with us and what are they doing? |
| **Publish** | D-12 content editor, D-10 calendar, season and feature switches | What goes out, and when? |
| **Results** | D-02 sources, D-06 funnel, D-11 reports and exports | What is working? |

D-12 also supplies roles and the audit log, under settings. Vote gap and election day stay hidden until campaign season.

## 8. Keeping it from feeling heavy

- A first-time visitor can reach any feature in two taps.
- Each hub loads only its own code. The quiz, map, frame generator and video load when opened.
- Forms ask only what that action needs.
- One card style, one list style, one form style, one share sheet, reused everywhere.
- No "coming soon" tiles. One line on Home, "More opens when the campaign starts", is enough.
- Before launch, give five students a phone and ask them to find a promise, report a problem and share something. Where two or more get stuck, change the layout.

## 9. Build order

Building every feature before late January is not realistic with the time available. **Design the structure for all of them now, and build in layers.**

| Layer | When | Contents |
|---|---|---|
| 1. Launch | By mid or late January | Shell and navigation, season and feature switches, Home, Meet Hadilah with journal, Agenda with filters, interest quiz, Fix My Campus, Ask, follow and volunteer signup (once consent wording and data registration are settled), sharing, QR tracking, dashboard Inbox, Publish and Results basics |
| 2. Grow | February onward | Polls, trivia, ratings, opportunities, Share Kit, Events, volunteer tasks, Today screen |
| 3. Campaign | Before the official start, rules in hand | Match scoring, pledges, ambassadors, costs, endorsements, live sessions, vote buddy, People tools |
| 4. Vote and after | Dates confirmed | Vote Day, election day list, promise tracker, thank you state |

Database and permissions are designed in layer 1 to take the later features without rework.

## 10. Left out

Promise of the day, Luganda and Swahili page versions, message testing and the rumour watch log, matching her No and Skip picks.

## 11. To decide

1. Is pre-campaign activity permitted, and who can confirm it?
2. Does she approve the six places and three standouts?
3. Which real content will exist by launch: story, photos, first ideas, first three posts?
