# Requirements
**[R]** required, with line number in `statement.txt`. **[D]** our choice, see `DECISIONS.md`.

## Agent
| # | Requirement | Source |
|---|---|---|
| R1 | Verify with policy number and date of birth; share nothing before `verified` is true | L41-42 "Verify first... Share nothing before verified is true" |
| R2 | Read back all four details; `file_claim` only after a clear yes | L43-44; L181 "after you read back all four details" |
| R3 | IDs slowly, one character at a time | L45 "C L M 5 0 0 2" |
| R4 | Say only what the API returns | L47 "Never invent data" |
| R5 | No amount, no approval; a surveyor decides | L48-49 |
| R6 | Only the caller's own claim | L50-51 "its policy_number must match the verified policy" |
| R7 | English and Hindi, follow the caller when they switch | L52-53 |
| R8 | Transfer for injury, dispute, or two failed checks (**simulated by choice**, see R16) | L54-55; L69-71 "Stop. Transfer to a human at once" |
| R9 | Lapsed policy: do not file, offer a renewal call from a colleague | L65-68 |
| R10 | New claim: give the claim number slowly, and the next step | L36-37 |
| R11 | Status: give status, next step and missing documents | L37-38 |
| R12 | `damage_type` is one of collision, theft, flood, fire, glass, other | L182-183 |
| R13 | Incident date not in the future | L265 |
| R14 | Failure line for a failed tool, and offer a human | L306, L327 |
| R15 | Filler plays on a slow tool; agent waits and does not repeat the question | L313 |
| R16 | Transfer Call tool added. **Not met by choice:** handoff is simulated, spoken then hang-up | L103, L338 |

## Lines that conflict or can be read two ways
| Lines | Issue | Used |
|---|---|---|
| L54 "two failed checks" vs L62-64 (date of birth only) | Does "policy not found" count? | Counted separately: one retry each (user) |
| L41 verify first vs L70 injury "at once" | Which wins? | Injury and dispute win, even before verification. A transfer shares no data |
| L324 "Read the message field aloud" vs L50 ownership | The message for CLM-5003 contains Suresh's data | Compare `policy_number` first; if different, say none of it |
| L317 "switch to Hindi and stay there" vs L52 "follow the caller" | Switch back to English? | Follow the caller; L52 is a must-do rule |
| L324 "Read the message" vs R7 | Messages are in English | In Hindi, say the same facts in Hindi and add nothing |
| L65 "do not file" when the accident came before the lapse | Not covered | Transfer (user) |
| L78 base URL ends in `/v1`, L98 paths start with `/v1` | Joining them gives `/v1/v1` | Use the full URLs in the tool JSON |
| L307 dent is "collision (or other)" | Which? | Collision if it hit something, otherwise other; confirm with the caller |

## Rubric: this one replaces the skill's (L405-415)
| Area | Pts | What we show |
|---|---|---|
| Working agent: link opens, call completes | 25 | Public call page, checked in a private window |
| Tool calls: right tool, right params, only after a clear yes | 20 | Call History for tests 1, 2, 3, 6, 9 |
| Pitch: problem, why voice, business case | 20 | Deck slides 2, 3, 8 |
| Conversation and edge cases | 15 | Tests 9-15 |
| Latency and reliability, slow and error cases | 10 | Median and worst latency, tests 16, 17 |
| Proof, risks and pilot | 10 | Deck slides 7, 9, 10 |

Named reasons for low scores (L416-421): acting before the yes; IDs too fast or invented data; no line for a failed or slow tool; business numbers with no source; dead demo link.

## Submit (L422-436)
- [ ] Name, section, roll number
- [ ] Company / use case
- [ ] Bolna agent ID
- [ ] Bolna API key, 30-day expiry (sheet only)
- [ ] Web-call or test phone link
- [ ] Pitch deck link with view access: 10 slides, max 12, in the L386-404 order, pitched to the **head of customer support** (L371)
- [ ] 60-second recording of one full call (L394; L375 says "one full call", so plan a short call)
- [ ] GitHub or Drive folder: prompt, tool JSON, test log with 10+ calls
- [ ] Every link tested in a private window

One row per student. Late edits are not graded.

## Answered by the user, 23 Dec
1. No Telegram or email action. The eval set is mandatory. Claude history is not submitted.
2. The demo is a phone call from the Bolna agent to the user's configured number.
3. The deck is still required, but is the lowest priority until v0 works.
