# Acko motor claim voice agent: start here
**Core:** a policy holder who has just had an accident can get a claim number, or hear where a claim stands, in one call, without waiting for a human or repeating themselves.

Mesa Voice AI final build, 23 Dec 2026. Submit by the end of the session (14:00). Built on Bolna, inbound, English and Hindi.
**Status:** API probed. v0 agent created in Bolna (`BOLNA_AGENT_ID` in `.env`), chat-tested; see `evals/test-log.md`. No voice call or transfer proven yet.
**Demo:** the Bolna agent calls the user's phone. No Telegram or email. Deck is the last job; the eval set is mandatory. Claude history is not submitted.

| File | Holds |
|---|---|
| `docs/statement.txt` | Full case text with line numbers, keys removed. Not committed |
| `docs/requirements.md` | Requirements with source lines, rubric, submission list, open questions |
| `docs/api.md` | API contract, seed records, things to probe |
| `docs/call-design.md` | Caller, flow, rules, edge cases, English and Hindi lines |
| `DECISIONS.md` | Choices, reasons, what was given up |
| `docs/business-inputs.md` | Sourced numbers for the pitch |
| `evals/eval-set.md` | 17 case tests plus 9 of ours |

## Build order (use the `mrs-voice-agent` skill, steps 4-8; prepared material is allowed)
1. Probe the API (`docs/api.md`, last section). Fix any wrong assumption here first.
2. Verify, then one true fact spoken.
3. File a claim after a clear yes. This is the core.
4. Claim status with the ownership check.
5. Transfer, tested on a phone call. The transfer number must be a different phone from the one being called.
6. Hindi, call page, deck, then the full test run.

## Differences from the skill's defaults
- Use this case's rubric, its 10-slide deck order and its 17 tests.
- English and Hindi only; remove `kn`.
- Three API tools plus Transfer Call. Remove `notify` and `post_handoff`: this API has neither.

## Safety
- Never print or commit a key. The class key is in the PDF and goes only in `.env`. Tool JSON in the repo uses `YOUR_CLASS_KEY`.
- Do not open the case PDF with Read or `cat`: it contains the key. Use `docs/statement.txt`.
- The 401 test uses a separate test copy, never the submitted agent.
- After submitting: no agent edits, key changes or empty wallet until scores are out.
