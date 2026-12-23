# Acko motor claim voice agent: one page
Sathish Babu, Section A. 23 December 2026. Student project on test data, not an Acko product.

**In one call, in English or Hindi, a policy holder can register a motor claim or hear where an existing one stands.**

**Try it:** [call page](https://sathishachilles.github.io/acko-motor-claim-voice-agent/), policy digits 100101, born 22 May 1980 · **Agent ID:** `d5cc3de5-fc5d-445f-8459-15e6ff95c86b`

## Problem
Acko booked 39,794 motor own-damage claims in April to June 2025. At an estimated two calls per claim, that is about 26,500 calls a month, often from someone stressed at the roadside.

## How a call runs
1. **Verify** the policy number and date of birth. Nothing is shared before this passes.
2. **Collect** the date, the type of damage and what happened.
3. **Read back** all four details. A correction means a new read-back.
4. **File once**, only after a clear yes, then give the claim number and next step.

Injuries, disputes and two failed checks leave this path at once. The agent says it is transferring, then ends the call.

## Build
Bolna, with Sarvam for speech and GPT-5.6 Terra as the model. Three tools: `verify_policy`, `get_claim_status`, `file_claim`. Two cheaper models were dropped after failing identity or consent tests.

## Results
| Measure | Result |
|---|---|
| The case's 17 tests, in chat | 16 passed; the slow-tool test was not run |
| Voice calls | 5: two claims filed, one status call, one failed identity check in Hindi, one cut short |
| Model plus voice response | 0.55 s median, 1.84 s worst. The 1.2 s pause before replying, speech recognition and tool time are extra |
| Cost | About $0.10 a minute |

## Limits
- The transfer is simulated: no person is reached.
- Consent and claim ownership are prompt rules, not locks. Both should be enforced in software before launch.
- Not yet proven by voice: a claim filed in Hindi, and the injury handoff.
- On cost alone, it pays only where an agent costs more than about ₹75,000 a month (estimate).

## Ask
A four-week pilot. **Go** if 70% or more of verified callers finish without a person (proposed target). **Stop** if any claim is filed without a clear yes, or any data reaches the wrong person.

**Folder:** [prompts, tool JSON](https://github.com/SathishAchilles/acko-motor-claim-voice-agent/tree/main/agent) · [test log](https://github.com/SathishAchilles/acko-motor-claim-voice-agent/blob/main/evals/test-log.md) · [eval set](https://github.com/SathishAchilles/acko-motor-claim-voice-agent/blob/main/evals/eval-set.md)
