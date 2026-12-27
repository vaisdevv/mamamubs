ID SETUP · Draft v1 · Owner Developer · 27 December 2026 · Inputs 08, 13, R49

# Developer-only setup

## Account controls

Use named accounts with MFA, two recovery custodians and environment-specific vault entries. Enable GitHub organisation 2FA. In Settings → Rules → Rulesets protect the default branch, require pull requests, one independent approval, dismiss stale approvals, resolve conversations, require the verify status check and block force pushes and deletions. Enable Dependabot and secret scanning with push protection where licensed. [Branch controls](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).

In Supabase Authentication disable signups, anonymous sign-in and unused providers. Require confirmed email, allow only exact redirect origins, enable authenticator enrolment and verification, limit JWT lifetime to 15 minutes and require aal2 in the application. Require account MFA separately for project members. Restrict SQL networking to trusted egress, enforce TLS, disable unused Data API exposure and enable point-in-time recovery meeting Q23. See [TOTP](https://supabase.com/docs/guides/auth/auth-mfa/totp) and [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

In Vercel Firewall use managed protections, deny methods outside GET, HEAD and POST for the app, rate limit POST /api/action per IP with a loose threshold of 600 per minute, log first to check campus effects, then challenge excess. Enable Attack Challenge Mode only during an incident. Apply spend notifications from P09. No additional CDN. Review [WAF controls](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting).
