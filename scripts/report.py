"""Latency, cost and tool calls from real Bolna calls. Prints Markdown for NOTE.md and the test log.

    python3 report.py                      all calls of BOLNA_AGENT_ID in the last 7 days
    python3 report.py <execution_id> ...   only these calls
"""
import json, os, statistics as st, sys
from datetime import datetime, timedelta, timezone
from common import bolna, load_env, redact

load_env()
ids = sys.argv[1:]
if not ids:
    aid = os.environ.get("BOLNA_AGENT_ID") or sys.exit("BOLNA_AGENT_ID is missing in .env")
    now = datetime.now(timezone.utc); f = "%Y-%m-%dT%H:%M:%S"
    page = 1
    while True:
        r = bolna("GET", f"/v2/agent/{aid}/executions?page_size=50&page_number={page}&from={(now - timedelta(days=6, hours=23)).strftime(f)}&to={(now + timedelta(minutes=1)).strftime(f)}")
        ids += [x["id"] for x in r.get("data") or []]
        if not r.get("has_more"): break
        page += 1
hop = {"LLM first token": [], "TTS first audio": [], "LLM + TTS, same turn": []}
rows, cost, mins = [], 0.0, 0.0
for i in ids:
    d = bolna("GET", f"/executions/{i}")
    L = d.get("latency_data") or {}
    get = lambda k: {t["turn"]: t["time_to_first_token"] for t in (L.get(k) or {}).get("turns") or [] if t.get("time_to_first_token") and t["turn"] > 0}
    l, s = get("llm"), get("synthesizer")
    hop["LLM first token"] += l.values(); hop["TTS first audio"] += s.values()
    hop["LLM + TTS, same turn"] += [l[t] + s[t] for t in l if t in s]
    c, sec = d.get("total_cost") or 0, d.get("conversation_duration") or 0
    if sec: cost += c; mins += sec / 60
    tools = d.get("tool_call_logs") or []
    rows.append(f"| `{i}` | {d.get('status')} | {sec:.0f} s | {c:.2f} | {len(tools)} | {d.get('termination_reason') or ''} |")
    if len(sys.argv) > 1:
        print(f"\n### {i}\n{redact(d.get('transcript') or '')}\n\nTool calls: {json.dumps(redact(tools), ensure_ascii=False)[:3000]}")
print("\n| Hop | Median ms | Worst ms | Turns |\n|---|---|---|---|")
for k, v in hop.items():
    print(f"| {k} | {st.median(v):.0f} | {max(v):.0f} | {len(v)} |" if v else f"| {k} | - | - | 0 |")
print("\nNot included: the end-of-speech wait (endpointing, 500 ms by default) and tool time. State both beside this table.")
if mins:
    n = sum(1 for r in rows if "| 0 s |" not in r)
    print(f"\nCost: {cost:.2f} cents over {mins:.1f} min in {n} calls = {cost / n:.2f} cents per call, {cost / mins:.2f} cents per minute")
print("\n| Execution | Status | Length | Cost (cents) | Tool calls | Ended |\n|---|---|---|---|---|---|\n" + "\n".join(rows))
