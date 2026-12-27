ID COVER · Open record v1 · Owner Engineering · 27 December 2026 · Inputs 02, E40, R47

# Implementation coverage

Local describes a working path in this repository. Partial marks a subset. Gated means code exists but genuine inputs or permission are missing. Schema denotes a storage model only. Fake and Missing are unavailable as real services. Consult R47 for tested scope. No row certifies release.

|ID|Feature|State|Available|Limit|
|---|---|---|---|---|
|F-01|Home|Local|Identity, introductory artwork, one quiz action, concerns, approved items and join links.|No approved portrait.|
|F-02|Profile|Partial|Course, name, supplied motivations and journal.|Record, media and full biography await approval.|
|F-03|Agenda|Local|Listening topics and a separately gated commitment format.|No real proposed commitments supplied.|
|F-04|Fix My Campus|Local|Pending issue submission, topic, review, publication and unique reactions.|No verified badge workflow or automatic monthly report.|
|F-05|Quiz|Local|Ten prompts, swipe and button answers, browser result, optional anonymous send and gated answer comparison.|No approved answer key. No real match tested.|
|F-06|Ask Hadilah|Local|Question, privacy switch, moderated written reply and upvote.|No audio, video or notification delivery.|
|F-07|Frame|Partial|Opt-in local browser frame and PNG export.|No photo upload. No personalisation fields or device camera verification.|
|F-08|Calendar|Partial|Private invitation and conditional calendar, ICS download and review map demonstration.|Live map and confirmed RSVP unavailable.|
|F-09|Vote Day|Partial|Gated instructions, checklist, time remaining and tab-only acknowledgement.|No confirmed logistics or central self-reporting.|
|F-10|Ambassadors|Schema|Ambassador and referral data model.|No verified portal, leaderboard or certificates.|
|F-11|QR|Partial|Recognised lecture and canteen source links and opt-in counts.|No QR image generator or physical placement proof.|
|F-12|Sharing|Local|Copy link and user-driven WhatsApp sharing, display settings.|No approved channel or item-specific share images.|
|F-13|My Manifesto|Partial|Shareable topic filters and conditional audience filters.|No personalised three-item artwork.|
|F-14|Costs|Gated|Structured cost, payer and timing display.|No approved amounts.|
|X-01|Stories|Gated|Released quotes grouped by audience and expiry.|No submitted stories workflow.|
|X-02|Guild 101|Partial|Explainer with authority checks.|Institutional explanation needs source approval.|
|X-03|Tracker|Gated|Mandate and after-season checks on status display.|No semester editor or published evidence.|
|X-04|Myth vs fact|Gated|Adjacent correction in reviewed commitment data.|No combined corrections index.|
|X-05|Poll|Local|One informal three-topic poll, database uniqueness and aggregate counter.|Local demonstration only. No weekly rotation.|
|X-06|Ratings|Partial|Anonymous integer rating over selected topics.|No verified location catalogue.|
|X-07|Hall chat|Local|Visit requests share the private invitation queue.|No outbound scheduling.|
|X-08|Stickers|Missing|No deliverable.|Sticker assets need approval.|
|X-09|Print kit|Partial|Local browser print from the frame screen.|No approved downloadable poster set.|
|X-10|Endorsements|Gated|Consent reference and expiry scoped, filterable quotes.|No permission collection UI.|
|X-11|Debate|Partial|Structured events can list a debate.|Live playback is in Chat. No debate reminders.|
|X-12|Groups|Gated|Audience selector in commitments.|Awaiting approved groups.|
|X-13|Opportunities|Partial|Direct address, publishing and cross-links.|No automatic expiry check for posts.|
|X-14|Trivia|Local|Re-playable trivia example using supplied course.|No trivia library or scheduler.|
|X-15|Diary|Schema|Media registry.|No gallery or upload path.|
|X-16|Merch|Schema|Merch request table.|No request workflow or clearance.|
|X-17|Digest|Fake|Mail and SMS simulation ports.|No subscriptions or sends.|
|X-18|Buddy|Missing|Off.|No friend reminders or contacts.|
|X-19|Live hour|Local|In-app studio, viewer, moderated Q&A, audio only and device recording. Managed WHIP and WHEP adapter.|Hosted input, distribution and real devices unverified.|
|X-20|Accessibility|Local|Text, contrast, dark and low-data preferences.|Manual assistive technology testing outstanding.|
|X-21|Journal|Partial|Publish and withdraw short text posts.|No media playback or verified comments.|
|X-22|Optional sections|Partial|Private option and neutral thanks.|Private chat profiles are separate. No team profiles, club pages or voice notes.|
|D-01|Heatmap|Partial|Counts by topic.|No faculty, year or campus heatmap.|
|D-02|Sources|Local|Opt-in source counts.|No social-channel integrations.|
|D-03|Questions|Local|Queue and human responses.|Drafts live only in form state.|
|D-04|Election day|Schema|Self-report relation.|No election-day list.|
|D-05|Morning summary|Partial|On-screen pending summary.|No email scheduler.|
|D-06|Funnel|Partial|Optional start, completion and source counts.|No linked tracking funnel.|
|D-07|People|Partial|Authorised roster and consent-gated optional chat details.|No live contact collection verified or scheduled outreach.|
|D-08|Gap|Missing|Off.|No approved goal or gap calculation.|
|D-09|Tasks|Schema|Task relation.|No assignment UI.|
|D-10|Calendar|Partial|Journal authoring.|No scheduling interface.|
|D-11|Reports|Partial|Print-only aggregate view.|No downloadable report pipeline or raw exports.|
|D-12|Moderation|Partial|Roles, audit history, publication and moderation controls.|No role administration UI. Provision using SETUP.|
|D-13|Alerts|Partial|Queue threshold prompt.|No automated severity detection or real-time notification.|


## Community extension

|Surface|Available locally|Pending outside the repository|
|---|---|---|
|Chat|Optional guest entry, private details and erasure, moderation, Q&A, internal references, reactions, matching game|Consent approval, registration, operational moderation, scheduled data expiry|
|Studio|Camera and microphone preview, live controls, clip download, question selection, guarded viewer and audio-only option|Provider, long-session planning, device/network checks, captions|
|Installation|Manifest, icons, standalone mode, menu, native install handling and safe offline fallback|Actual OS and browser acceptance|

See [COMMUNITY](../operations/community.md) for instructions and [R47](test-report.md) for coverage limits.

Covers F-01–14, X-01–22, D-01–13.
