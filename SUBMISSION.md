# Submission checklist
From the case, L423-446. One row in the sheet; late edits are not graded.

| Field | State | Value or next step |
|---|---|---|
| Full name, section, roll number | **You** | Fill in the sheet |
| Company / use case | Done | Acko, motor claim voice agent |
| Bolna Agent ID | Done | `d5cc3de5-fc5d-445f-8459-15e6ff95c86b`, live version `final-2026-12-23` |
| Bolna API key, 30-day expiry | **You** | Paste in the sheet only. Check the expiry is 30 days |
| Web-call or test phone link | **Working** | https://sathishachilles.github.io/acko-motor-claim-voice-agent/ one full voice call completed on 23 Dec (run cb0d5007). Recheck in a private window before submitting |
| Pitch deck link, view access | **You** | Final file is `deck/acko-pitch.pptx`. Upload it and set view access |
| GitHub or Drive folder: prompt, tool JSON, test log | Done | https://github.com/SathishAchilles/acko-motor-claim-voice-agent |

| Rule | State |
|---|---|
| Your own agent and deck | You confirm |
| Test log with 10+ calls | Done: 5 voice calls and more than 20 chat runs. See `evals/test-log.md` |
| 60-second recording of one full call | **Replace.** The link on slide 4 opens, but plays the Hindi call that failed the identity check. Use a call where the claim is filed |
| Deck of 10 slides, maximum 12 | Done: 10 slides |
| Every link opens in a private window | Call page, repo and recording open without a login. Deck: check after upload |
| Key nowhere except the sheet | Run `bash scripts/secret_scan.sh` before every push |
| After submitting: no agent edits or key changes, wallet kept funded | Until scores are out |
