# Decisions
## Yours (answered 23 Dec)
| Question | Choice | What it gives up |
|---|---|---|
| Prepared material | Allowed by Arvind, as you confirmed | - |
| Two failed checks | Policy number and date of birth counted separately, one retry each | Longer calls, slightly more guesses |
| Lapsed policy, accident before the lapse | Transfer to a human; the agent does not judge cover | Some human time |
| Renewal call | Agent notes it and promises no time | The caller gets no firm commitment |

| Transfer (changed 23 Dec) | No real number is dialled. The agent says it is transferring the call and that the call will disconnect, then hangs up | **The caller reaches nobody.** The case asks for Bolna's Transfer Call tool (L103, L338). Say on the call page and in the deck that the handoff is simulated; a live line must use the real tool |

## Mine, change any you would not defend
| Choice | Why | Gave up | At 10,000 calls a day |
|---|---|---|---|
| Injury and dispute come before verification | L70 "at once"; no data is shared | The human starts without a verified caller | Same |
| Renewal request saved as a Bolna post-call field `renewal_callback_requested` | "I've noted it" must be true, and the API cannot store it | Someone must read the call record | Send it to the CRM |
| Ask the accident date on a lapsed policy | Otherwise a covered caller is turned away without knowing | One extra question | Same |
| Never retry `file_claim` | A retry could file twice | Some calls need a human | Ask Acko for a duplicate-safe API |
| Ownership checked in the prompt | The API returns any claim to anyone with the key | A prompt rule can fail | **Move the check into the API** |
| Simple agent, one prompt per language | Fastest to build and test | Hard-coded step control | Graph agent if steps get skipped |
| GPT-5.6 Terra; Sarvam speech in and out | GPT-4.1 mini failed to verify and retires 31 Dec; GPT-5.4 mini filed without consent and invented its evidence. Terra passed both cases | About $0.11 a minute against $0.06; measured on voice: 0.55 s median for model plus voice, about $0.10 a minute | Enforce the yes outside the model, then try a cheaper one |
| Filing tool must quote the read-back and the yes | Leaves evidence in the log for review | Not a hard lock: a weaker model faked it | A server that checks the transcript before filing |
| Backup models from other vendors | One vendor failing should not end the call | Configured, not seen taking over | Test failover |
| No server or database | The sandbox is the record; nothing in the case needs one | No reporting | Add monitoring and sampled call review |
| Call page on GitHub Pages | Uses only your own GitHub account | - | Acko's own phone line |
| Wait 1.2 seconds before replying (was 0.4) | Callers pause while reading out a policy number, and the agent cut in | Every reply is 0.8 s slower; Bolna has one setting for the whole call | A lower wait plus a keypad for the policy number |
| Hang-up tool first, closing words second | On a real call it said goodbye and stayed on the line | - | Same |
| Say back what was heard when a check fails | On a Hindi call the caller could not tell which detail was wrong | One longer sentence | Same |
