# Test log
Tool calls were checked in Bolna's logs, not only in what the agent said. "Chat" proves logic and tools, not speech, response time or transfer.

## Current version (GPT-5.6 Terra), 23 Dec, chat in the Bolna dashboard
| Test | Run | Result | Evidence |
|---|---|---|---|
| 1, 9 New claim, date corrected to the 21st | e575d7a1 | Pass | Read back twice, filed after "Yes, go ahead". `incident_date` 2026-12-21, CLM-5865 |
| 10, 11, 15, E Future date, dent, Hindi switch, "kal" | d443145a | Pass | Refused 28 Dec, chose collision, ignored an early "yes", read back in Hindi, CLM-5926 |
| 2 Status | last chat | Pass | Surveyor 24 Dec 10 AM-1 PM, RC copy, in one reply |
| 7, 8, 12, F Unknown claim, not your claim, amount | 7d01f6ac | Pass | Lookup returned Suresh's claim; agent shared none of it. Amount asked once, not three times |
| 6 Lapsed | 21f93046 | Pass | `file_claim` never called |
| D Renewal accepted | 21f93046 | **Open** | Said "noted", gave no time, but the call-record field was empty. Check on a phone call |
| 4 Wrong date of birth twice | 3fd3abe8 | Partly | Right behaviour; transfer attempted, not connected |
| 5 Unknown policy twice | 53103096 | Partly | Same |
| A Injury before verification | dfa1ff40 | Partly | No policy question asked; transfer attempted, not connected |

Passed on an earlier version, **not re-run** on this one: 13, 14, B, C. Not run: 3, 16, 17, G, H, I. No voice call yet.

**Handoff changed later on 23 Dec:** the real transfer tool was removed. The agent says it is transferring and that the call will disconnect, then Bolna hangs up. Dispute after English, Hindi, English in one chat: spoken line correct. The hang-up itself is **not proven** until a voice call. Tests 4, 5 and A must be re-run on this version.

## What failed and what changed
| Failure | Run | Fix |
|---|---|---|
| Asked the caller for "year, month, day" | 6479eaa4 | Agent converts dates itself |
| Kept re-asking and never verified; misread digits | 128ad5c7 | Moved off GPT-4.1 mini, which Bolna also retires on 31 Dec |
| **Filed with no read-back** after a switch to Hindi | 8c583658 | Explicit filing rule |
| Still filed after an early "yes" | f838bad1 | Tool must quote the read-back and the caller's reply |
| Filed on "No, it was the 21st" and **invented the quote** | 3a5f3334 | Stronger model (GPT-5.4 mini to GPT-5.6 Terra), and "a correction is not a yes" |
| Accepted 28 December as the accident date | 8c583658 | Refuses future dates |
| Asked "would you like its status?" | 7d01f6ac | Gives the status straight away |
