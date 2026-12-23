# Acko motor claim voice agent
A policy holder calls after an accident. The agent verifies them, registers a new claim after a clear yes, or gives the status of an existing one, in **English or Hindi**. Student project with test data, not Acko's real line.

**Try it:** https://sathishachilles.github.io/acko-motor-claim-voice-agent/ · **Agent ID:** `d5cc3de5-fc5d-445f-8459-15e6ff95c86b` · **Bolna version:** `final-2026-12-23` (git tag of the same name)

**Test caller:** policy POL-100101, born 22 May 1980 (new claim). POL-100102, born 3 September 1987 (claim status).

## Flow
```mermaid
flowchart TD
  A[Greeting] --> V[Policy number + date of birth]
  V -->|matches| R{New claim or status?}
  V -->|fails twice| H[Handoff line, then hang up]
  R -->|new, active policy| B[Read back all four details] -->|clear yes| F[file_claim once] --> N[Claim number + next step]
  B -->|correction or unclear| B
  R -->|new, lapsed policy| L[No claim filed. Accident after lapse: offer renewal call. Before: handoff]
  R -->|status| S[get_claim_status, own policy only]
  A -.->|injury or dispute, at any point| H
```

## Parts
| Part | Choice |
|---|---|
| Platform | Bolna, one prompt per language, switches mid-call |
| Speech | Sarvam, in and out |
| Model | GPT-5.6 Terra; reasons in `DECISIONS.md` |
| `verify_policy` | GET `/insurance/policies` |
| `get_claim_status` | GET `/insurance/claims`, by claim ID |
| `file_claim` | POST `/insurance/claims`, once, never retried after an unclear result |
| Handoff | Spoken line, then a hang-up rule. No tool, no number dialled |

## Files
- `agent/`: prompts (`prompt.en.md`, `prompt.hi.md`), `tools.json` (placeholders, no keys), `agent.json` (settings)
- `scripts/`: `provision.py` (push and read back), `report.py` (transcripts, latency, cost), `secret_scan.sh`
- `evals/`: `eval-set.md` (cases), `test-log.md` (results, failures and fixes)
- `docs/`: requirements, API notes, call design, business inputs, call page (`index.html`)
- `DECISIONS.md`: each choice, why, and what it gives up

## Push the agent
1. Put the sandbox URL and token, the Bolna key and the agent ID in `.env`. It is gitignored; never commit it.
2. Run `uv run --no-project python scripts/provision.py`. It updates the whole agent, then reads every field back.

## Known limits
- **The handoff is simulated and the caller reaches nobody.** The case asks for Bolna's Transfer Call tool; a live line must use it.
- **Consent is a prompt rule, not a lock.** An earlier model filed without a real yes and invented its evidence. The current one passed those cases, once each.
- **Claim ownership is a prompt rule.** The API returns any claim to anyone with the key; the check belongs in the API.
- **Voice is lightly tested: five calls.** Two filed a claim. A Hindi call failed the identity check on misheard or misspoken details, and background speech once switched the language. A claim filed in Hindi and the injury handoff are not yet proven by voice.
- Backup models are configured but have not been seen taking over.
- Renewal requests are meant to be saved in the call record; that was empty in chat. The field is filled in after voice calls, but a caller who asks for a renewal call has not been tried by voice.
