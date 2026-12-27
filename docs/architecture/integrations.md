ID A29 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs 04, P09

# Integrations (SMS, email, WhatsApp, video, analytics)

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Wrap providers in replaceable ports. Local SMS and email acknowledge simulations only. Production delivery requires verified identity, purpose-specific permission, send ledger, per-recipient and daily spend caps, suppression and a tested unsubscribe path. Do not silently fall back to another channel.

WhatsApp is a user-initiated link to a public URL. No group upload, scraped address or automatic send. Live video needs a provider allowlist, captions, audio option, no autoplay, moderation and a notice if offline. Keep the question queue independent. See A32 for analytics and P09 for delivery costs.

Covers F-07, F-12, X-17, X-19.
