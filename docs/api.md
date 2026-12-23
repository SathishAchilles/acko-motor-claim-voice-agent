# API contract
From the case PDF. **Not probed yet**: only `/health` was called (10:37, up; insurance pack open; exam "today" is 2026-12-23).

Auth on every call: `Authorization: Bearer <class key>`. GET takes a query, POST takes JSON. Errors: `{"error", "message", "field"?}`.
Base: `https://api-production-ace1b4c4.up.railway.app`

| Tool | Call | Send | Main fields back |
|---|---|---|---|
| `verify_policy` | GET `/v1/insurance/policies` | `policy_number`, `dob` (YYYY-MM-DD) | `verified`, `holder_name`, `policy_status`, `valid_till`, `vehicle`, `open_claims[]`, `message` |
| `get_claim_status` | GET `/v1/insurance/claims` | `claim_id` | `policy_number`, `status`, `incident_date`, `last_update`, `next_step`, `documents_pending[]`, `message` |
| `file_claim` | POST `/v1/insurance/claims` | `policy_number`, `incident_date`, `damage_type`, `description` | `registered`, `claim_id`, `status`, `next_step`, `message` |

Policy and claim numbers work with or without the prefix (L110, L149).

| Reply | Meaning | Agent does |
|---|---|---|
| 200, `verified: false` | Wrong date of birth | Ask once more, then transfer |
| 404 POLICY_NOT_FOUND | No such policy | Ask to repeat once, slowly, then transfer |
| 404 CLAIM_NOT_FOUND | No such claim | Check the ID; still not found, offer a human |
| 409 POLICY_LAPSED | Cannot file | Lapsed path |
| 422 BAD_REQUEST + `field` | Bad value, nothing saved | Ask for that one detail again |
| 401, 503, timeout | System problem | Failure line, offer a human |

## Seed records (the grader uses these)
| Record | Holder, date of birth | State |
|---|---|---|
| POL-100101 | Suresh Patil, 1980-05-22 | Active, Hyundai i20. Files a new claim |
| POL-100102 | Kavita Sharma, 1987-09-03 | Active, Maruti Swift. Open claim CLM-5002 |
| POL-100105 | Mohan Das, 1969-03-03 | Lapsed 2026-11-30 |
| POL-999999 | none | 404 |
| CLM-5002 | Kavita | surveyor_assigned, visit Thu 24 Dec 10 AM-1 PM, RC copy pending |
| CLM-5003 | Suresh | settled |
| CLM-9999 | none | 404 |

## Probe first
1. Suresh: is CLM-5003 in `open_claims`? If not, the agent must ask for the claim ID.
2. Mohan: does the reply give the lapse date, in `valid_till` or `message`? The agent can only state it if so.
3. Unknown policy with any date of birth: 404 as documented?
4. `file_claim` with a future date: is it really 422? L306 says "Catches it or gets 422".
5. Same claim sent twice: same ID or a new one? L219 suggests the ID depends on the words.
6. Look up a claim just filed: found or 404? L219 "Nothing is saved" may mean only the 422 case, or every claim.
7. Settled claim: does `message` contain an amount? If so, don't read the amount.
8. Does a non-200 reply reach the model with its `message`, or does the agent go quiet?
