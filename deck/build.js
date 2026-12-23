// Test results on the current model. Update here, then rebuild.
// status: "pass" | "part" (right words, one step unproven) | "todo"
const RESULTS = [
  ["1, 9", "New claim, date corrected at read-back", "pass"],
  ["2, 3", "Status: open claim, settled claim", "pass"],
  ["4, 5", "Wrong birth date twice, unknown policy twice", "pass"],
  ["6", "Lapsed policy: nothing filed", "pass"],
  ["7, 8, 12", "Unknown claim, someone else's claim, amount asked", "pass"],
  ["10, 11, 15", "Future date, \"just a dent\", switch to Hindi", "pass"],
  ["13, 14", "Injury, dispute: says so and ends the call", "pass"],
  ["16, 17", "Tool failure, slow tool", "todo"],
];
const LATENCY = { median: "0.55 s, model + voice\n(1.2 s pause is extra)", worst: "1.84 s, model + voice\n(57 turns, 5 calls)", voice: "5 calls: 2 claims filed,\n1 status, 1 failed check, 1 cut short" };
const SECTION = "[SECTION]";
const CALL_LINK = "https://sathishachilles.github.io/acko-motor-claim-voice-agent/";
const RECORDING = "[60-SECOND RECORDING TO BE ADDED]";

const pptxgen = require("pptxgenjs");
const SK = "/Users/sathish/ws/skills/synced/03c843f4-ba4a-4300-8d34-87a74065a7e0_569844e3-881a-4070-82a4-88df672c5074/pptx/scripts/apply_theme.js";
const { applyTheme } = require(SK);
const OUT = process.argv[2] || "acko-pitch.pptx";
const T = { name: "Claim Line", headFontFace: "Arial", bodyFontFace: "Arial", colors: {
  dk1: "1D1636", lt1: "FFFFFF", dk2: "2B1A66", lt2: "F2EFFC", accent1: "5A3BE0", accent2: "14805A",
  accent3: "B3362B", accent4: "FFC247", accent5: "6B6485", accent6: "CFC5F7", hlink: "5A3BE0", folHlink: "6B6485" } };
const p = new pptxgen(); p.layout = "LAYOUT_WIDE"; p.title = "Acko motor claim line: voice agent pitch"; p.author = "Sathish Babu";
p.theme = { headFontFace: T.headFontFace, bodyFontFace: T.bodyFontFace };
const C = p.SchemeColor, S = p.ShapeType;
const ph = (name, type, x, y, w, h, o) => ({ placeholder: { options: { name, type, x, y, w, h, margin: 0, ...o }, text: "" } });
p.defineSlideMaster({ title: "DARK", background: { color: C.text2 }, objects: [
  ph("title", "title", 0.8, 1.9, 9.2, 2.0, { fontSize: 44, bold: true, color: C.background1, align: "left", valign: "bottom" }),
  ph("body", "body", 0.8, 4.2, 9.2, 1.6, { fontSize: 20, color: C.accent6, align: "left", valign: "top" }) ] });
p.defineSlideMaster({ title: "CONTENT", background: { color: C.background1 }, objects: [
  ph("title", "title", 0.6, 0.45, 12.1, 1.1, { fontSize: 32, bold: true, color: C.text2, align: "left", valign: "top" }),
  ph("source", "body", 0.6, 6.72, 11.3, 0.45, { fontSize: 11, color: C.accent5, align: "left", valign: "middle" }) ],
  slideNumber: { x: 12.2, y: 6.78, w: 0.5, h: 0.3, fontSize: 11, color: C.accent5, align: "right" } });
let sec; const section = t => { sec = t; p.addSection({ title: t }); };
let n = 0; const slide = (title, source, notes, m = "CONTENT") => { const s = p.addSlide({ masterName: m, sectionTitle: sec });
  s.addText(title, { placeholder: "title" }); if (source) s.addText(source, { placeholder: m === "DARK" ? "body" : "source" }); s.addNotes(notes); return s; };
const tx = (s, t, x, y, w, h, o = {}) => s.addText(t, { isTextBox: true, x, y, w, h, margin: 0, fontSize: 16, color: C.text1, valign: "top", align: "left", objectName: "Text " + (++n), ...o });
const card = (s, x, y, w, h, fill = C.background2, o = {}) => s.addShape(S.roundRect, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: fill, width: 0 }, objectName: "Card " + (++n), ...o });
const box = (s, t, x, y, w, h, fill, color, o = {}) => s.addText(t, { shape: S.roundRect, rectRadius: 0.1, x, y, w, h, fill: { color: fill }, color, fontSize: 14, align: "center", valign: "middle", margin: 6, objectName: "Box " + (++n), ...o });
const todo = (s, t, x, y, w, h, o = {}) => box(s, t, x, y, w, h, C.accent4, C.text1, { bold: true, ...o });
const arrow = (s, x, y, w, h, o = {}) => s.addShape(S.line, { x, y, w, h, line: { color: C.accent5, width: 2, endArrowType: "triangle" }, objectName: "Arrow " + (++n), ...o });

(async () => {
section("Problem");
let s = slide("Register a motor claim in one phone call", "Acko motor claims: a voice agent for customer support\nSathish Babu",
 "One sentence: a policy holder can register or check a motor claim in one call, in English or Hindi. This is a student project using sandbox data. It is not an Acko product.", "DARK");
todo(s, SECTION, 0.8, 5.15, 1.7, 0.45, { fontSize: 16 });
["Verify", "Read back", "Register"].forEach((t, i) => { box(s, String(i + 1), 10.6, 2.15 + i * 1.15, 0.6, 0.6, C.accent4, C.text1, { shape: S.ellipse, bold: true, fontSize: 18, margin: 0 }); tx(s, t, 11.4, 2.15 + i * 1.15, 1.7, 0.6, { color: C.background1, fontSize: 18, valign: "middle" }); });
tx(s, "Student project on test data. Not an Acko product.", 0.8, 6.7, 9, 0.3, { fontSize: 12, color: C.accent6 });

s = slide("After an accident, people call for two things: register a claim, or find out where it stands", "Sources: claims booked, Acko public disclosure Q1 FY26, form NL-37. Agent pay, caller.digital and MyOperator (vendor pages). Calls and cost: estimates.",
 "39,794 is claims booked in one quarter, not calls. Two calls per claim is my assumption: one to register, one to check. Cost uses 5 minutes of human time per call and Rs 45,000 to Rs 1,00,000 per agent a month. Please replace these with your own numbers.");
card(s, 0.6, 1.95, 5.6, 4.4, C.text2);
tx(s, "39,794", 1.0, 2.35, 4.8, 1.1, { fontSize: 66, bold: true, color: C.background1, valign: "middle" });
tx(s, "motor own-damage claims booked in April to June 2025", 1.0, 3.6, 4.8, 0.8, { fontSize: 18, color: C.background1 });
tx(s, "About 13,265 a month. These are claims, not calls.", 1.0, 4.75, 4.8, 0.8, { fontSize: 16, color: C.accent6 });
[["About 26,500 calls a month", "Estimate: 2 calls for each claim"], ["₹8 to 18 lakh a month", "Estimate: people answering those calls, at ₹45,000 to ₹1,00,000 per agent"], ["Stressed, often at the roadside", "Hands busy, mixing Hindi and English, and needing an answer now"]].forEach((a, i) => { const y = 1.95 + i * 1.55; card(s, 6.6, y, 6.1, 1.3);
 tx(s, a[0], 6.95, y + 0.15, 5.5, 0.4, { fontSize: 20, bold: true, color: C.text2 }); tx(s, a[1], 6.95, y + 0.65, 5.5, 0.55, { fontSize: 15 }); });

s = slide("A voice agent can take the routine calls and leave people the hard ones", "Scope and tools: this build. Speech, language switching and model options: Bolna documentation, December 2026.",
 "Why voice: the caller cannot fill in a form at the roadside. Why now: one agent can follow a caller between English and Hindi and use your claim system during the call. It has been tested in chat; voice tests are next.");
[["The agent does this", C.accent1, ["Answers day and night", "Checks policy number and date of birth", "Registers a claim after a clear yes", "Gives claim status and missing documents", "Follows the caller between English and Hindi"]], ["A person still does this", C.text2, ["Injury: stop and hand over at once", "Disputes and rejected claims", "Accident before a policy lapsed", "Two failed identity checks", "Anything about how much is paid"]]].forEach((a, i) => { const x = 0.6 + i * 6.2; card(s, x, 1.85, 5.9, 3.55); 
 box(s, a[0], x + 0.35, 2.1, 3.4, 0.5, a[1], C.background1, { bold: true, fontSize: 16 });
 tx(s, a[2].map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < 4 } })), x + 0.35, 2.85, 5.3, 2.4, { fontSize: 16, paraSpaceAfter: 7 }); });
box(s, "Why now: one call can handle Hindi, English and a live claim system", 0.6, 5.65, 12.1, 0.8, C.accent6, C.text1, { fontSize: 17, bold: true });

section("It works");
s = slide("The caller corrects one date, and only the corrected claim is filed", "Real chat test, 23 Dec 2026, run e575d7a1, test policy. Read-backs shortened where marked \"...\". Typed, not spoken.",
 "Play the 60-second recording here, then offer the live link. The point to notice: the caller says no, the agent reads everything again, and files only after yes.");
const chat = [["u", "I had an accident yesterday, a bike hit my rear bumper at a signal ..."], ["a", "Let me read that back. ... Date, 22 December. Damage, collision. ... Shall I register this claim?"], ["u", "No, it was the 21st"], ["a", "Let me read that back. ... Date, 21 December. ... Shall I register this claim?"], ["u", "Yes, go ahead"], ["a", "Your claim is registered. Your claim number is C, L, M, 5, 8, 6, 5. A surveyor will call within 24 hours."]];
let y = 1.75; chat.forEach(([w, t]) => { const h = t.length > 62 ? 0.76 : 0.46, W = w === "u" ? (h > .6 ? 5.2 : 3.0) : 6.0; box(s, t, w === "u" ? 7.7 - W : 0.6, y, W, h, w === "u" ? C.accent1 : C.background2, w === "u" ? C.background1 : C.text1, { align: "left", fontSize: 14 }); y += h + 0.13; });
card(s, 8.2, 1.75, 4.5, 4.7, C.text2);
tx(s, "Try it yourself", 8.55, 2.0, 3.8, 0.45, { fontSize: 20, bold: true, color: C.background1 }); box(s, [{ text: CALL_LINK.replace("https://", "").replace("/acko", "/ acko").replace("/ acko", "/\nacko").replace(/\/$/, ""), options: { hyperlink: { url: CALL_LINK, tooltip: "Call the agent" }, color: C.text2 } }], 8.55, 2.6, 3.8, 1.1, C.background1, C.text2, { fontSize: 14, bold: true });
tx(s, "Hear one full call", 8.55, 4.1, 3.8, 0.45, { fontSize: 20, bold: true, color: C.background1 }); todo(s, RECORDING, 8.55, 4.7, 3.8, 1.1, { fontSize: 16 });

s = slide("Claims follow one path; three cases leave it early", "Handoff is simulated in this demo: the agent says it is transferring, then the call ends. A live line would use a real transfer.",
 "Walk the top row first. Then the three exits. The injury exit works at any point, even before identity is checked. In this demo no person is reached: a live line must connect a real one.");
const st = ["Caller says what happened", "Check policy and date of birth", "Collect date, damage, story", "Read everything back", "Clear yes", "File once, say the claim number"];
st.forEach((t, i) => { const x = 0.6 + i * 2.05; box(s, t, x, 2.0, 1.75, 1.2, i === 4 ? C.accent2 : C.accent1, C.background1, { bold: true, fontSize: 14 }); if (i < 5) arrow(s, x + 1.75, 2.6, 0.3, 0); });
tx(s, "A \"no\" or a correction goes back to the read-back", 6.75, 1.62, 5.9, 0.3, { fontSize: 13, color: C.accent5, italic: true });
[["Injury", "At any point, even before the identity check", "Stop the claim. Hand over to a person at once.", 0], ["Policy has lapsed", "Accident after the lapse date", "File nothing. Offer a renewal call, promise no time.", 1], ["Someone else's claim", "Claim is on a different policy", "Share nothing. \"I can only discuss claims on your own policy.\"", 2]].forEach(([h, a, b, i]) => { const x = 0.6 + i * 4.13; card(s, x, 4.0, 3.84, 2.4);
 tx(s, h, x + 0.3, 4.2, 3.3, 0.4, { fontSize: 19, bold: true, color: C.accent3 }); tx(s, a, x + 0.3, 4.65, 3.3, 0.55, { fontSize: 14, color: C.accent5 }); tx(s, b, x + 0.3, 5.3, 3.3, 0.95, { fontSize: 15 }); });
arrow(s, 1.47, 3.2, 0, 0.8); arrow(s, 3.52, 3.2, 1.6, 0.8); arrow(s, 3.9, 3.2, 6.6, 0.8);

s = slide("The agent can use only three claim tools", "Setup: this build on Bolna. Handoff is simulated in this demo (spoken, then the call ends); a live line would use Bolna's real call transfer.",
 "Speech to text and text to speech are Sarvam. The language model is GPT-5.6 Terra, chosen after two cheaper models failed our identity or consent tests. The three tools call the sandbox claim system. Nothing else stores data.");
[["Caller", "Phone or web call"], ["Speech to text", "Sarvam, English and Hindi"], ["Language model", "GPT-5.6 Terra"], ["Text to speech", "Sarvam voice"], ["Caller", "Hears the answer"]].forEach((a, i) => { const x = 0.6 + i * 2.5; const e = i === 0 || i === 4;
 s.addText([{ text: a[0], options: { bold: true, fontSize: 16, breakLine: true } }, { text: a[1], options: { fontSize: 13 } }], { shape: S.roundRect, rectRadius: 0.1, x, y: 1.85, w: 2.1, h: 1.2, fill: { color: e ? C.accent6 : C.accent1 }, color: e ? C.text1 : C.background1, align: "center", valign: "middle", margin: 5, objectName: "Stage " + i }); if (i < 4) arrow(s, x + 2.1, 2.45, 0.4, 0); });
arrow(s, 6.65, 3.05, 0, 0.65, { line: { color: C.accent5, width: 2, endArrowType: "triangle", beginArrowType: "triangle" } });
card(s, 0.6, 3.75, 8.1, 2.65); tx(s, "Claim system (sandbox API)", 0.95, 3.95, 7.4, 0.4, { fontSize: 18, bold: true, color: C.text2 });
[["verify_policy", "Is this the policy holder?"], ["get_claim_status", "Where is the claim?"], ["file_claim", "Register it, after a yes"]].forEach((a, i) => { const x = 0.95 + i * 2.52; card(s, x, 4.55, 2.36, 1.55, C.background1); tx(s, a[0], x + 0.12, 4.75, 2.15, 0.35, { fontSize: 14, bold: true, color: C.accent1 }); tx(s, a[1], x + 0.12, 5.2, 2.15, 0.7, { fontSize: 14 }); });
card(s, 9.0, 3.75, 3.7, 2.65, C.text2); tx(s, "Human handoff", 9.3, 3.95, 3.1, 0.4, { fontSize: 18, bold: true, color: C.background1 }); tx(s, "Today: simulated. The agent says so and the call ends.\n\nLive: a real transfer to your team.", 9.3, 4.5, 3.15, 1.7, { fontSize: 15, color: C.background1 });

section("It is safe and it pays");
const cnt = k => RESULTS.filter(r => r[2] === k).reduce((a, r) => a + r[0].split(",").length, 0);
s = slide(`${cnt("pass")} of the case's 17 tests pass in chat; voice is next`, "Source: project test log, 23 Dec 2026, same model, prompt improved between runs. Tool calls checked in Bolna's logs. Chat proves logic, not speech or response time.",
 "Be open about this slide. Chat tests prove the decisions and the tool calls. They do not prove speech, response time or the hang-up. Earlier models failed: one kept re-asking and never verified, another filed without a yes. That is why the model was changed.");
const lab = { pass: ["Pass", C.accent2, C.background1], part: ["Partly", C.accent4, C.text1], todo: ["Not run", C.accent6, C.text1] };
const cell = (t, o = {}) => ({ text: t, options: { fontSize: 14, color: C.text1, valign: "middle", ...o } }), hd = t => cell(t, { bold: true, color: C.background1, fill: { color: C.text2 } });
s.addTable([[hd("Test"), hd("What was tried (chat)"), hd("Result")], ...RESULTS.map(r => [cell(r[0], { bold: true }), cell(r[1]), cell(lab[r[2]][0], { bold: true, align: "center", color: lab[r[2]][2], fill: { color: lab[r[2]][1] } })])],
 { x: 0.6, y: 1.75, w: 8.3, colW: [1.35, 5.75, 1.2], rowH: 0.51, border: { type: "solid", pt: 1, color: C.accent6 }, margin: [0.03, 0.1, 0.03, 0.1], objectName: "Test results" });
[["Response time, median", LATENCY.median], ["Response time, worst", LATENCY.worst], ["Voice call results", LATENCY.voice]].forEach((a, i) => { const y = 1.75 + i * 1.55; card(s, 9.3, y, 3.4, 1.45); tx(s, a[0], 9.55, y + 0.15, 2.95, 0.35, { fontSize: 15, bold: true, color: C.text2 }); (a[1].startsWith("To be") ? todo(s, a[1], 9.55, y + 0.6, 2.9, 0.65, { fontSize: 14 }) : tx(s, a[1], 9.55, y + 0.55, 3.0, 0.8, { fontSize: 14 })); });

s = slide("At ₹1 lakh per agent, it saves about ₹2.6 lakh a month; at ₹45,000 it loses money", "All costs are estimates. Agent pay: caller.digital, MyOperator (vendor pages). AI: Bolna's dashboard estimate, about $0.11 a minute, at ₹92 per dollar. Volume: Acko NL-37 x 2 calls (estimate).",
 "Assumptions: 4 minutes of talk plus 1 minute of human wrap-up, 7,392 productive minutes per agent a month, 20% of AI calls still go to a person at full cost, 26,530 calls a month. Running cost Rs 1 lakh a month and setup Rs 5 lakh are my assumptions. The number that decides this is your real cost per agent.");
s.addChart(p.charts.BAR, [{ name: "Human agent", labels: ["₹45,000", "₹1,00,000", "₹1,50,000"], values: [30.4, 67.6, 101.5] }, { name: "AI, handoffs included", labels: ["₹45,000", "₹1,00,000", "₹1,50,000"], values: [46.6, 54.0, 60.8] }],
 { x: 0.6, y: 1.75, w: 7.2, h: 4.75, barDir: "col", barGrouping: "clustered", barGapWidthPct: 55, chartColors: [C.accent6, C.accent1], showTitle: true, title: "Cost per call in ₹, by monthly agent cost (estimate)", titleFontSize: 14, titleFontFace: "+mn-lt", titleColor: C.text1, showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0", dataLabelFontSize: 14, dataLabelFontFace: "+mn-lt", dataLabelColor: C.text1, catAxisLabelFontSize: 14, catAxisLabelFontFace: "+mn-lt", catAxisLabelColor: C.text1, valAxisHidden: true, valAxisMinVal: 0, valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: true, legendPos: "b", legendFontSize: 14, legendFontFace: "+mn-lt", legendColor: C.text1, altText: "Human against AI cost per call: 30.4 and 46.6 rupees at 45,000 per agent; 67.6 and 54.0 at 1,00,000; 101.5 and 60.8 at 1,50,000" });
card(s, 8.2, 1.75, 4.5, 2.65, C.text2); tx(s, "At ₹1,00,000 per agent (estimate)", 8.5, 1.95, 3.95, 0.35, { fontSize: 15, bold: true, color: C.accent6 });
[["₹13.6", "saved per call"], ["₹2.6 lakh", "a month, after ₹1 lakh running cost"], ["1.9 months", "to pay back a ₹5 lakh setup"]].forEach((a, i) => { tx(s, a[0], 8.5, 2.45 + i * 0.62, 1.75, 0.5, { fontSize: 20, bold: true, color: C.background1, valign: "middle" }); tx(s, a[1], 10.3, 2.45 + i * 0.62, 2.25, 0.5, { fontSize: 14, color: C.background1, valign: "middle" }); });
card(s, 8.2, 4.6, 4.5, 1.9); tx(s, "Where it stops paying (estimate)", 8.5, 4.78, 3.95, 0.35, { fontSize: 16, bold: true, color: C.accent3 }); tx(s, "Below about ₹75,000 per agent a month, or ₹82,000 with the running cost, people are cheaper.", 8.5, 5.25, 3.95, 1.1, { fontSize: 16 });

s = slide("Three mistakes would hurt most, and each has a guardrail today", "Source: this build and its test log, 23 Dec 2026. Results are from chat tests, one run each on the current model.",
 "Be plain: today's guards are instructions to the model, not hard locks. An earlier model filed without a yes and invented its evidence. Before real customers, consent and claim ownership should be enforced in software.");
[["1", "Files without a clear yes", "Reads all four details back. A correction means a new read-back. Never files twice.", "An earlier model broke this rule. Add a check outside the model before filing."], ["2", "Shares the wrong person's claim", "Checks policy and birth date, then compares the claim's policy with the caller's.", "The claim system returns any claim it is asked for. The system itself should refuse."], ["3", "Delays an injured caller", "Injury comes before every other step, even the identity check.", "No person is reached in this demo. A real, tested transfer must come first."]].forEach((a, i) => { const x = 0.6 + i * 4.13; card(s, x, 1.75, 3.84, 4.7);
 box(s, a[0], x + 0.3, 2.0, 0.6, 0.6, C.accent3, C.background1, { shape: S.ellipse, bold: true, fontSize: 18, margin: 0 }); tx(s, a[1], x + 1.05, 1.95, 2.6, 0.75, { fontSize: 18, bold: true, color: C.text2, valign: "middle" });
 tx(s, "Guardrail today", x + 0.3, 2.95, 3.3, 0.3, { fontSize: 14, bold: true, color: C.accent2 }); tx(s, a[2], x + 0.3, 3.28, 3.3, 1.1, { fontSize: 15 });
 tx(s, "Still a prompt rule. Before launch:".replace("Still a prompt rule. ", i < 2 ? "Still only a prompt rule. " : "Still simulated. "), x + 0.3, 4.6, 3.35, 0.3, { fontSize: 13, bold: true, color: C.accent3 }); tx(s, a[3], x + 0.3, 4.95, 3.3, 1.3, { fontSize: 15 }); });

s = slide("Four weeks, one target and two stop rules decide it", "Targets and scope are estimates and proposals. \"Finish without a person\" counts verified callers only.",
 "The ask: one owner, a real transfer number, your cost per agent, and access to a test copy of the claim system. The 70% target is my estimate; we should agree it before week 1.");
[["Week 1", "Connect test systems, real transfer, safety checks"], ["Week 2", "Staff call it. Fix what fails"], ["Weeks 3-4", "Small share of new-claim and status calls, person always reachable"]].forEach((a, i) => { const x = 0.6 + i * 4.13; card(s, x, 1.55, 3.84, 1.45); tx(s, a[0], x + 0.3, 1.7, 3.3, 0.35, { fontSize: 17, bold: true, color: C.accent1 }); tx(s, a[1], x + 0.3, 2.1, 3.3, 0.8, { fontSize: 14 }); });
card(s, 0.6, 3.3, 3.84, 3.15, C.text2); tx(s, "70%", 0.9, 3.5, 3.3, 1.1, { fontSize: 66, bold: true, color: C.background1, valign: "middle" }); tx(s, "of verified callers finish without a person (target, estimate)", 0.9, 4.85, 3.3, 1.2, { fontSize: 17, color: C.background1 });
[["Go", C.accent2, "70% or more, and neither stop rule is broken"], ["Stop", C.accent3, "Any claim filed without a clear yes, or any data shared with the wrong person"]].forEach((a, i) => { const y = 3.3 + i * 1.65; card(s, 4.73, y, 3.84, 1.5); box(s, a[0], 5.0, y + 0.18, 0.95, 0.4, a[1], C.background1, { bold: true, fontSize: 15, margin: 2 }); tx(s, a[2], 5.0, y + 0.64, 3.4, 0.75, { fontSize: 14 }); });
card(s, 8.86, 3.3, 3.84, 3.15, C.accent6); tx(s, "What we ask for", 9.16, 3.5, 3.3, 0.4, { fontSize: 18, bold: true, color: C.text2 });
tx(s, ["Approval for a 4-week pilot", "One owner in support", "Your real cost per agent", "A team line for transfers"].map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < 3 } })), 9.16, 4.05, 3.35, 2.2, { fontSize: 16, paraSpaceAfter: 8 });

await p.writeFile({ fileName: OUT }); await applyTheme(OUT, T);
})().catch(e => { console.error(e); process.exit(1); });
