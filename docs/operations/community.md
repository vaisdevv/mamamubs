ID COMMUNITY · Draft v1 · Owner Campaign manager and engineering · 27 December 2026 · Inputs S28, L12, L15, R44, 10

# Campus chat, live studio and installation

Start locally with the [README](../../README.md). The [developer guide](../SETUP-REQUIRED.md) covers provider separation and the three migrations. Watch for local-role labels. Never put real personal details into a rehearsal.

## Guest and moderator rehearsal

1. Open /chat on a phone-sized browser. Choose Enter as a guest. No identity, account or contact information is required. The app assigns an alias that rotates daily. This is a visual aid, never proof of identity.
2. Use the link icon to select a current page, discussion topic or published item. Share → Discuss in chat can preselect the reference. No outside link is needed. Type up to 360 characters or choose an emoji. Use Q&A for a question.
3. In a second session open /staff and choose a local publicity, candidate or manager fixture. In Inbox filter to Pending, Chat or Live questions. Apply L15. Decline personal information, abuse, unverified allegations and prohibited appeals. Inspect the reference and reply before approving. Remove from public reverses publication. The moderator handles up to 100 pending items at a time, oldest first. Published history is bounded, so keep checking the queue during an event.
4. Refresh chat or wait for the next update. Test a reaction twice. Only one of each symbol per signed device and message should count. A different browser can count separately. These are informal reactions. Try Play → Campus pairs, finish the board and send the score through review. No prizes, official standings or identity tracking.
5. If moderation falls behind, turn off Chat in Publish. Existing public cache entries can last another four seconds. Restore only when staff are available. Existing open pages need their next refresh. Review and moderate before enabling writes on a hosted site.

## Optional profile

The private form is independent of a public alias. Local mode expects fictional names beginning with Sample, reserved +1 202 555 01xx phone numbers and email addresses ending in @example.invalid. Review mode never accepts profiles. Production requires all three approvals in SETUP. Verify wording and rights contact on the privacy page before setting any of them. There is no sign-up requirement for reading, posting or watching.

People access is limited to the candidate, manager and mobilisation lead. Only the latest 100 unexpired profiles are displayed. Do not infer individual political preferences from participation. No campaign messages are sent by this feature. My details replaces or removes the record on this browser. The Privacy page also allows removal while Chat is paused. Clearing cookies or changing devices loses this association. Use O57 for manual requests. The profile key is separate from author aliases and reaction identifiers.

Access expires after 30 days. The database does not erase rows on a timer by itself. Before activating collection, the developer must schedule the following restricted operation daily on each approved database and verify counts. Handle retention exceptions and backup reconciliation under L12. Never grant maintenance rights to the app.

~~~sql
delete from campaign.room_profile where expires_at <= now();
~~~

The feed shows at most 40 published messages from the last seven days. This is a display window. Raw submission and review evidence follows L12. Apply the same expiry to any external material under the controller’s approved schedule. Do not record raw session descriptions, token values or media URLs.

## Live broadcast

- **Local rehearsal** uses the browser camera, microphone and direct WebRTC between browser sessions on this computer. No provider account needed. Up to four simultaneous viewer connections. No relay service, no guarantee across networks. Use two windows or isolated profiles. A synthetic camera is used by the automated test.
- **Hosted** requires developer configuration. Use HTTPS, a separate approved [Cloudflare Stream live input](https://developers.cloudflare.com/stream/webrtc/) for each environment, and both WebRTC URLs from the same customer host. Never put a publish URL into a client environment variable. Leave Live disabled until device, network, privacy, accessibility, account limits and cost checks have passed. Keep any other provider distribution or recording disabled unless separately approved. Rotate the input immediately if a URL leaks.
- Set appropriate spend alerts and obtain a regional price and capacity quote. Verify the planned watch duration, WebRTC playback, real campus Wi-Fi and mobile networks, audio-only negotiated playback, and the studio on a second device. Confirm the provider’s recording and access policies. The site checks admission before exchanging descriptions. It does not provide DRM or prevent someone recording their screen.
- The candidate or manager signs in with MFA and activates Live in Publish. Live can be used for approved informational communication before campaigning and closes in the after season. The new communication requirement extends the earlier campaign-only setting. No automatic change to mobilisation rules.
- Start with a fresh session. Sessions end after 15 minutes. For a longer programme allow time to reauthenticate between segments. Open **Live studio**, preview the camera, check sound, confirm permission and enter an approved title. Go live publishes only after the connection is ready. Camera and microphone permissions are restricted to the staff page. Keep the studio open. Check its status from another browser.
- Visitors open Chat and choose Watch live or Listen live. No automatic download of live video. Low data selects audio only. Use Inbox to approve a question. Select it under Question on screen. A publicity moderator can manage the queue while the presenter continues. A removed or expired question disappears on refresh. Provide live captions or a parallel accessible text service and post a written recap before relying on the event for important information. Automatic transcription is not implemented.
- Record a clip only with permission. Finish recording and choose Save recording. A clip stops at five minutes or approximately 32 MB. Download before closing the studio, navigating away or starting another clip. Recording depends on the browser’s [MediaRecorder](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder) support and stays on that device. There is no automatic recording archive. Follow the media release and retention policy.
- End broadcast stops the camera and publisher. Another manager can end an active session. Check the viewer screen, provider dashboard and status. A missing presenter heartbeat expires the public indicator in 50 seconds. During a failure turn Live off, end the input at the provider and continue through moderated questions. Revoke compromised sessions under O53.

## Home-screen installation

Use Install app in the footer or Add to home screen in the menu. Use the browser prompt where available. On iOS open in Safari, then Share → Add to Home Screen. Other browsers offer a bookmark fallback. Open the icon and inspect Home. Test shortcuts to Chat, Voice and Agenda where supported. Verify a fresh browser still needs the preview code. [Browser support and install prerequisites](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) vary by platform.

The worker keeps icons and a neutral offline page only. It never caches user pages, chat, staff data, media, writes or API responses. Installation does not create an account, permit offline submission or subscribe anyone to notifications.

Covers F-04, F-06, X-05, X-11, X-19–21, D-03, D-07, D-12 and the community extension.
