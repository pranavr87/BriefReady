# BriefReady — Team Impedance

Codepulse Hackathon, Build-stage working MVP (29 December 2026). Evidence-first requirements preflight for freelancers and small teams. Input one request; inspect source-linked Confirmed, Unclear and Missing decisions; record actual client answers; edit/copy/download the draft and checklist; compare a revision; run a labelled test suite.

## Run locally
Requires Node.js 20.19+ or 22.12+.
```
npm ci
npm test
npm run dev
npm run build
```
The Vite development interface works in local rule-based mode. The hosted Worker exposes the live Gemini API. Deploy the Worker entry `dist/server/index.js` to a compatible hosting environment and provide `GEMINI_API_KEY` as a server-side secret. Optional `GEMINI_MODEL` overrides the default. Never place the key in a frontend bundle or commit it.

## Architecture and rationale
React 19 + Vite with custom responsive CSS (no UI template). The same pure JS analysis engine is executed locally or on the Worker. The deployed server uses HTTP fetch to Google Gemini's generateContent endpoint, structured JSON output, a 28-second timeout and graceful fallback. The platform asked for a JavaScript Worker rather than JVM server code; the initial plan's Java Spring Boot/Tailwind choices have been replaced for the build to enable an end-to-end deployed prototype with minimal dependencies. A provider-independent REST contract makes migration to Spring Boot possible.
- `POST /api/review`: JSON `{text,consent}`. Input limited to 10,000 characters; only explicit consent sends the request to Gemini. The response contains reviewed records, mode, provider model if applicable, and safe status messages. The private site uses a best-effort per-isolate 8 AI analyses/minute throttle, not distributed rate limiting. No database is required.
- `GET /api/health`: returns service state and whether a server secret is configured (never its value).
- `src/engine.js`: canonical decision fields, regex extraction, UTF-16 exact quote offsets, negation/modality/conflict handling, questions, checklist, diff and 60 labelled fixtures.
- `src/server.js`: optional Gemini extraction, server-side validation, local fallback.
- `src/main.jsx` and `src/style.css`: editable UI, case examples, readiness data visualisation, review provenance, client question priorities, revision comparison, test lab.

The model's candidate value must appear literally in a uniquely matching quote. Unsupported evidence is rejected. Model-only findings stay Unclear until a human records a client clarification. Local rule-based confirmed/excluded items preserve exact quotes. This is conservative, not comprehensive semantic validation. No hallucination-free or zero-defect claim is made. Readiness is settled decision count / applicable decisions, not confidence; explicit exclusions count as settled decisions, not deliverables. The build includes the planned separate ownership decision in the example, so its initial denominator is 10 rather than 9 in the original illustration.

## Test evidence
Run `npm test`: 60 labelled synthetic checks and additional invariant/API tests. The Test Lab executes the fixtures directly in the browser and can export the results. Synthetic cases were created specifically for the prototype; they do not represent actual user research or statistically valid accuracy estimates. Browser workflow was checked using a synthetic request, source confirmation, draft, and Scope DNA comparison. Team members should conduct real user testing and record actual contributions.

## Privacy and responsible design
Raw requests and drafts are kept only in the current browser page state by default. No server database or request-body logs are implemented. The user must opt in to send the request to Google; redact confidential data before opting in. Provider data handling depends on the Gemini API account/service. API key is managed as a hosted environment secret; never returned to the browser. User can manually correct extracted decisions while original quotes remain available. Keyboard controls, status text (not color alone), responsive layouts and visible focus states are provided. Revisions are in-session comparisons, not durable version history. Private site access is retained until the owner decides on judge access; public AI access would require stronger rate limiting and quota controls.

## Contribution & assistance disclosure
Team: Pranav Raj, Brahmatosh Mohanty, Shilpa Nayak, Ashwini Mishra. Proposed allocation in Round 1: backend/system integration; AI/validation; quality/research/release; frontend/UI respectively. This implementation was generated with significant ChatGPT assistance during the requested Build stage. These roles are planned; each member must report their actual work truthfully (commits, review, tests, demo). No completed interviews or independent human contributions are claimed. Third-party software: React, Vite, esbuild, Node.js, Google Gemini API (optional), Sites/Cloudflare Workers hosting. No pretrained datasets or external templates are bundled. Review dependency licensing in package-lock.json.

## Known limitations and roadmap
English-oriented deterministic extraction can miss complex context and unusual requirements. Gemini-only candidates are conservative and need confirmation. Manual draft edits are user-authored; regenerate explicitly to sync with updated evidence. Scope comparison checks current canonical records, not automatic cost calculation. No persistent accounts, multi-user approvals, or integrations. Next steps: collect user feedback, select three improvements based on evidence, improve multilingual extraction and context handling, independent testing, export PDF, and add durable opt-in revision history. Rotate any credential previously shared in conversation before external sharing.

## UI revision (Build stage)
Refined the responsive visual hierarchy, integrated the input/readiness surfaces, added a persistent light/dark appearance preference (only that setting is stored), an interactive evidence inspector with exact-text highlighting, group filtering, a formatted brief preview, explainable question priority breakdown, and a stacked visual scope comparison. Clarification dialog now traps focus, supports Escape, and restores focus on close. The existing extraction, validation, privacy and Gemini API contract are unchanged. Desktop browser checks covered theme switching, group filters, quote highlighting, recording a client clarification, brief preview and scope comparison. Automated engine and API fixture checks remain reproducible with `npm test`.
