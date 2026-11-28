# Sending and monitoring
- [x] Stop false "request could not reach the server" alerts from page hand-offs and analytics calls; tests cover the 28 Nov alert.
- [x] Fix repeated historical MyBrada warnings; 15 tests pass, actual provider history has zero recent failures, and actual database deduplication finds the prior alert beyond 50 checks.
- [ ] Publish the monitoring fix to stop live repeat warnings (awaiting explicit publish request).
- [x] End-to-end send test; block undeliverable client addresses before/after sending (dead domain, provider-blocked address) and verify working address delivers.
- [x] Check all public pages, sitemap pages and outside links for broken links (none found).
- [x] In-app monitor emailing sales@nativedigital.co.za about errors, dead/rage clicks, failed actions, broken links, undelivered emails, failed checks and new versions; admin Monitor page.

# Modern drafting and proposals
- [x] Fix saved-proposal revisions losing the requested communication format; 15 tests pass, and a signed-in tone-only message revision generates without the missing-headings error, saves, and reads back after reopening. Preview build OK. Publishing remains required.
- [x] Correct proposal drafting to honour the requested communication format; ten tests pass and the exact supplied WhatsApp brief generates four paragraphs in the signed-in app, preserving meeting details and the editable brief without proposal headings. Preview build OK.
- [x] Verify requested GPT-6 drafting upgrade: catalog confirms GPT-6 Astra is the strongest available OpenAI option; raised shared document reasoning to high; seven tests pass and a real 592-word proposal preserves R4,000/month, R12,000 total and no VAT. Preview build OK.
- [x] Improve proposal depth using the supplied Brotherhood investment proposal as the quality reference; verified a real signed-in response with 2,956 words, financial tables, governance, NPC restrictions, risks and approval conditions, and six passing tests.
- [ ] Upgrade all AI output calls to a verified modern model and test actual responses.
- [ ] Add formatted proposal PDF preview, download and real email attachment delivery.
- [ ] Keep AI drafting available when editing saved proposals.
- [ ] Test proposal edit, preview, download and send with a signed-in account.
