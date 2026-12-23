# Call design
**Caller:** policy holder after an accident, theft or flood. Often stressed, maybe at the roadside, may mix Hindi and English (L13-15).
**What changes if it works:** one correct claim is registered and the caller has its number.
**Must be true:** right person, right facts, clear yes, saved once, number heard.
**Worst mistakes, in order:** delaying an injured caller; sharing another person's claim; filing without a yes or with a wrong date; promising money.
**Why a call:** hands and attention are busy, and the caller needs to know now that it is registered.

## Flow
1. Greet, say it is an AI assistant, ask how to help. **At any point** injury or dispute: stop and transfer.
2. Policy number, then date of birth, then `verify_policy`.
3. New claim or status? Skip if the caller already said.
4. **New, active:** date, damage type, what happened (skip what was already given). Read back all four. Clear yes. `file_claim` once. Say the ID slowly, then the next step.
5. **Status:** ID from `open_claims` or the caller. `get_claim_status`. Compare `policy_number`. Then status, next step, documents.
6. **Lapsed:** don't file. Ask when it happened. On or before the lapse date: transfer. After it: offer a renewal call; if yes, say it is noted and give no time.
7. Anything else? Close.

## Rules added to the case's eight
- Counts: a second "policy not found" transfers. A second wrong date of birth transfers. Giving another policy number does not reset the date-of-birth count.
- Clear yes: "yes", "correct, go ahead", "haan, kar do". Not a yes: "hmm", "I think so", silence, a question. Any correction means a full read-back again.
- `file_claim` is never retried after a timeout or unknown result: it may have saved. Say it could not be confirmed and transfer. Lookups may be retried once.
- Someone else's claim: "I can only discuss claims on your own policy." Give no status and no holder name.
- Never ask for an OTP, PIN or card number. Never give advice on cover or legal fault.
- Caller asks for a person: transfer.
- Kavita files a new claim while CLM-5002 is open: ask once if this is a separate accident.

## Edge cases that are easy to miss
| Case | Handling |
|---|---|
| Hindi "kal" means yesterday or tomorrow, "parson" two days either way | Work out the past date, read back the full date |
| "Yesterday", "Monday" | Convert using today, 23 Dec 2026, and say the full date |
| Two damage types (hit, then glass broke) | Ask which is the main one; put both in the description |
| Caller describes everything in one breath | Keep it all, ask only for what is missing |
| Caller is not the holder | Verification still decides; share nothing until it passes |
| Injury mentioned late, after the yes | Transfer at once and say whether the claim was registered |
| Injury denied ("nobody is hurt") | Not a transfer |
| Digits misheard | Read the policy number back before the lookup |
| Injury plus new claim | Transfer first; tell the caller the claim is not filed yet |

## Fixed lines
Hindi lines are drafts: the user must approve them by ear.
| When | English | Hindi |
|---|---|---|
| Greeting | Hello, this is the Acko claims line. I'm an AI assistant. How can I help you? | नमस्ते, यह Acko क्लेम लाइन है। मैं एक AI असिस्टेंट हूँ। बताइए, मैं कैसे मदद करूँ? |
| Injury | I'm sorry to hear that. I'm connecting you to a person right now. | मुझे अफ़सोस है। मैं आपको अभी एक व्यक्ति से जोड़ रही हूँ। |
| Dispute | I understand. I'll connect you to a colleague who can look at this with you. | मैं समझती हूँ। मैं आपको एक सहकर्मी से जोड़ रही हूँ जो इसे देख सकेंगे। |
| Amount | I can't give an amount. A surveyor will assess the damage. | मैं रकम नहीं बता सकती। सर्वेयर नुकसान की जाँच करेंगे। |
| Lookup failed | I can't open that right now. Shall I connect you to a colleague? | अभी यह जानकारी नहीं खुल रही है। क्या मैं आपको एक सहकर्मी से जोड़ दूँ? |
| Filing not confirmed | I couldn't confirm that your claim was registered. I'll connect you to a colleague to check. | मैं पक्का नहीं कर पाई कि क्लेम दर्ज हुआ या नहीं। मैं आपको एक सहकर्मी से जोड़ रही हूँ। |
| Renewal noted | I've noted that you'd like a call about renewal. | मैंने नोट कर लिया है कि आप रिन्यूअल के लिए कॉल चाहते हैं। |
