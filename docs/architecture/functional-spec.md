ID 02 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs 01, 03, S28

# Functional specification with acceptance criteria

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Cases below describe intended behaviour, including later work. Each inherits the state contract. Empty lists explain what is missing, while Home hides empty sections. Loading disables repeat submit and signals busy. Errors preserve input and give retry. Offline readers retain rendered content. Never claim success without acknowledgement. For abuse refuse excess requests, keep pending text hidden and allow retry after the window. On denial hide privileged fields and return no records. Apply 07 field constraints, S28 access and A32 event rules to every row.

|Case|Place|Action and expected result|
|---|---|---|
|F-01|Home|Open on mobile. Show identity, quiz and three topics. Suppress unpublished blocks.|
|F-02|Meet|Read course and year. No unlicensed photo or inferred achievement appears.|
|F-03|Agenda|Open one topic and return by its URL. No firm promises appear in January.|
|F-04|Voice|Enter a topic and issue. A second device sees it only after moderation. A second vote on the same device leaves the total unchanged.|
|F-05|Quiz|Answer ten prompts by button or swipe. Show interests, never a match before campaign. Require an approved answer key for later scoring.|
|F-06|Voice|Submit anonymously. Reject public disclosure of a private item. Publish only a human-approved reply.|
|F-07|Join|Load a local JPEG, choose frame and save. Network trace contains no photo.|
|F-08|Events|Choose a stop, save a valid calendar entry and request a visit. Duplicate RSVP has one effect.|
|F-09|Events|Require verified place and time. Check readiness and record a self-report without any ballot preference.|
|F-10|Join|After verification obtain an opaque referral link. Repeated opens cannot award duplicate credit.|
|F-11|Home|Open a known source link on any hub. Show its greeting. Unknown codes yield no attribution.|
|F-12|All|Share an item by link. The recipient gets its public address without a session or tracking parameters.|
|F-13|Agenda|Filter by concern. Share and reopen the same selection. Later filters return up to three applicable promises.|
|F-14|Agenda|Expand a cost only after approval. Show source, payer, range and timing together.|
|X-01|Meet|Filter student stories and immediately hide a withdrawn release.|
|X-02|Agenda|Open the explainer. Do not infer university powers from a proposal.|
|X-03|Agenda|After a confirmed mandate show the newest semester state with evidence and keep prior states.|
|X-04|Agenda|Link an approved correction to its evidence and adjacent idea. No automatic rebuttal.|
|X-05|Voice|Choose once. Display informal totals and reject another answer on the same device.|
|X-06|Voice|Choose a location and a whole rating from one to five. Reject six.|
|X-07|Events|Request a class or hostel visit once using the invitation form. Keep the message private.|
|X-08|Join|Download neutral artwork before campaign. No vote text appears.|
|X-09|Join|Print an approved sheet with navigation hidden. Revoke superseded artwork.|
|X-10|Meet|Require permission and season approval. Withdrawal removes the endorsement from all views.|
|X-11|Events|Show an approved session once. Stream outage leaves the text queue usable.|
|X-12|Agenda|Open a group filter by URL without creating a profile.|
|X-13|Voice|Open the board directly. Expired and unverified items disappear.|
|X-14|Voice|Answer by keyboard. Reveal the reviewed explanation and allow replay.|
|X-15|Meet|Filter images by post. Hide unlicensed faces and provide alternative text.|
|X-16|Join|Reject requests before clearance. Never take money.|
|X-17|Meet|Opt in separately and withdraw. A later send excludes the withdrawn record.|
|X-18|Join|Only after pledging, select up to two reminders. No friend details are accepted.|
|X-19|Voice|Open a scheduled live session with captions or audio. Ask uses the existing queue.|
|X-20|All|Change text size, contrast, theme and data settings. Navigate and check persistence.|
|X-21|Meet|Publish a short entry. Show the two most recent on Home. Hold comments pending review.|
|X-22|Home|After polling show a neutral thank you regardless of outcome. Require separate decisions for team, voice notes and clubs.|
|D-01|Today|Group accepted reports by topic. Suppress identifying small segments.|
|D-02|Results|Count a consented source event. Ignore unrecognised locations.|
|D-03|Inbox|Review pending questions and approve a written response. Drafts remain hidden.|
|D-04|People|Filter to pledged supporters lacking a self-report. Never infer a vote.|
|D-05|Today|Summarise pending counts without contact data. A repeat run sends no duplicate.|
|D-06|Results|Compare aggregate starts and completions. Zero starts produces no percentage.|
|D-07|People|Check that only authorised roles can view contact records and only consented recipients can receive outreach.|
|D-08|People|Require a confirmed target before displaying any gap. Do not use the capacity target.|
|D-09|People|Assign one task and confirm that completion cannot be counted twice.|
|D-10|Publish|Review scheduled items in East Africa Time. Nothing appears before release.|
|D-11|Results|Print aggregate results. No raw messages or contact columns appear.|
|D-12|Publish|Reject an item and verify exclusion. Only owner or manager can switch season. Audit the change.|
|D-13|Today|Flag complaint spikes for review. Never reply automatically.|

Covers F-01–14, X-01–22, D-01–13.
