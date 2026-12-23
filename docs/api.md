# API contract
From the case PDF. **Probed 23 Dec**: every endpoint, seed record and error below replied as documented, in 0.15-0.35 s.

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

## What the probe showed
1. Suresh's `open_claims` is empty: for CLM-5003 the agent must ask for the claim ID.
2. Mohan: `valid_till` is 2026-11-30 and `message` states the lapse date.
3. A future `incident_date` gives 422, as does an empty description or a date of birth in another format.
4. The same claim sent twice returns the same ID, CLM-5441.
5. A claim just filed is **not** found by a status lookup (404). The agent answers from the `file_claim` reply.
6. The settled claim's reply has no amount. `next_step` says the garage was paid.
7. With the header `X-Mesa-Soft-Errors: 1`, errors arrive as HTTP 200 with `error`, `message` and `status`. All three tools send it.
