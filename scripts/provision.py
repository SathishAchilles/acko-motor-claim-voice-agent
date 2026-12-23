"""Create or update the Bolna agent from agent/ and prove what was saved. Secrets are added only here.

    python3 provision.py --check      build and validate locally, no network
    python3 provision.py              create (no BOLNA_AGENT_ID in .env) or full update (PUT)
    python3 provision.py --show       read the live agent back, redacted
    python3 provision.py --widget-key <hostname> [var1,var2]   make the public pk_ key for the call page

Files: agent/agent.json, agent/tools.json, agent/prompt.<lang>.md. ${NAME} in tools.json is read from .env.
"""
import json, os, re, sys
from pathlib import Path
from common import bolna, load_env, redact

A = Path("agent")
# Sarvam speaks first; Azure is the backup so one vendor outage does not silence the agent.
VOICES = {
    "en": (("Aparna (Companion)", "aparna_en_companion"), "Neerja"),
    "hi": (("Aparna (Customer)", "aparna_hi_customer"), "Kavya"),
    "kn": (("Chaitra (Conversation)", "chaitra_kn_conversation"), "Sapna"),
    "ta": (("Gokul (Narration)", "gokul_ta_narration"), "Pallavi"),
}

def tts(lang, spec):
    (name, vid), backup = VOICES.get(lang, ((None, None), None))
    v = (spec.get("voices") or {}).get(lang) or {"voice": name, "voice_id": vid}
    if not v.get("voice_id"):
        sys.exit(f"No default voice for '{lang}'. Find one with the Bolna list_voices tool and set voices.{lang} in agent.json")
    out = {"provider": "sarvam", "provider_config": {"model": "bulbul:v4-flash", **v}}
    if backup and spec.get("fallbacks", True):
        out["fallbacks"] = [{"provider": "azuretts", "provider_config": {"model": "neural", "voice": backup, "language": f"{lang}-IN"}}]
    return out

def fill(text):
    miss = []
    def sub(m):
        v = os.environ.get(m[1], "")
        if not v:
            miss.append(m[1])
        return json.dumps(v)[1:-1]
    out = re.sub(r"\$\{(\w+)\}", sub, text)
    return out, sorted(set(miss))

def build(strict=True):
    spec = json.loads((A / "agent.json").read_text())
    langs = spec["languages"]
    prompts = {l: (A / f"prompt.{l}.md").read_text().strip() for l in langs}
    raw, missing = fill(json.dumps({"tools": json.loads((A / "tools.json").read_text())["tools"]}, ensure_ascii=False))
    if missing and strict:
        sys.exit(f"Missing in .env: {', '.join(missing)}. The user fills these in.")
    tools = json.loads(raw)["tools"]
    problems = []
    for l, p in prompts.items():
        if re.search(r"<[a-zA-Z][^>\n]{2,}>|TODO", p):
            problems.append(f"prompt.{l}.md still has a placeholder")
        problems += [f"prompt.{l}.md never mentions {t['name']}" for t in tools if t["name"] not in p]
    defs, params, names = [], {}, set()
    for t in tools:
        n, v = t["name"], t["value"]
        if n in names: problems.append(f"{n}: duplicate name")
        names.add(n)
        if not t.get("pre_call_message"): problems.append(f"{n}: no filler line (pre_call_message)")
        elif isinstance(t["pre_call_message"], dict) and set(langs) - set(t["pre_call_message"]):
            problems.append(f"{n}: filler line missing for {sorted(set(langs) - set(t['pre_call_message']))}")
        if t["key"] == "custom_task":
            if v["method"] not in ("GET", "POST"): problems.append(f"{n}: Bolna supports GET and POST only")
            used = set(re.findall(r"%\((\w+)\)", json.dumps(v)))
            props = set(t["parameters"].get("properties", {}))
            if used != props - set(t.get("evidence_only", [])): problems.append(f"{n}: parameters {sorted(props)} do not match param {sorted(used)}")
            if v["method"] == "POST": v.setdefault("headers", {}).setdefault("Content-Type", "application/json")
        elif t["key"] == "transfer_call":
            num = v["param"].get("call_transfer_number", "")
            if strict and not re.fullmatch(r"\+[1-9]\d{7,14}", num): problems.append(f"{n}: TRANSFER_NUMBER must look like +91XXXXXXXXXX")
        defs.append({k: t[k] for k in ("name", "key", "description", "parameters", "pre_call_message") if k in t})
        params[n] = v
    if problems:
        sys.exit("Fix before pushing:\n- " + "\n- ".join(problems))
    main = spec.get("active_language", langs[0])
    fb = spec.get("fallbacks", True)
    stt = {"provider": "sarvam", "model": "saaras:v4", "language": main, "stream": True, "encoding": "linear16",
           "sampling_rate": 16000, "endpointing": spec.get("endpointing", 500), "task": "transcribe"}
    if spec.get("keywords"): stt["keywords"] = spec["keywords"]
    if fb: stt["fallbacks"] = [{"provider": "deepgram", "model": "nova-3"}]
    llm = {"provider": "openai", "family": "openai", "model": spec.get("model", "gpt-4.1-mini"), "max_tokens": 150,
           "temperature": 0.2, "agent_flow_type": "streaming", "request_json": False, **spec.get("llm", {})}
    if fb: llm["fallbacks"] = [{"provider": "azure", "model": spec.get("fallback_model", f"azure/{llm['model']}")}]
    main_tts = {**tts(main, spec), "stream": True, "caching": True, "buffer_size": 200, "audio_format": "wav"}
    main_tts["provider_config"] = {**main_tts["provider_config"], "language": f"{main}-IN"}
    cfg = {"input": {"format": "wav", "provider": "default"}, "output": {"format": "wav", "provider": "default"},
           "llm_agent": {"agent_type": "simple_llm_agent", "agent_flow_type": "streaming", "llm_config": llm},
           "synthesizer": main_tts, "transcriber": stt, "api_tools": {"tools": defs, "tools_params": params}}
    if len(langs) > 1:
        cfg["multilingual_config"] = {"enabled": True, "active_language": main,
            "language_switch_trigger": "requested_or_auto_detected",
            "languages": {l: {"system_prompt": prompts[l], "welcome_message": spec["welcome"][l],
                              "handoff_message": spec["handoff"][l], "transcriber": {"language": l},
                              "synthesizer": tts(l, spec)} for l in langs}}
    task = {"optimize_latency": True, "incremental_delay": 400, "hangup_after_silence": 20, "call_terminate": 480,
            "number_of_words_for_interruption": 2, "interruption_backoff_period": 100, "check_if_user_online": True,
            "trigger_user_online_message_after": 10, "check_user_online_message": "Hello, are you still there?",
            "voicemail": False, "ambient_noise": False, "backchanneling": False, "use_fillers": False, **spec.get("task_config", {})}
    return {"agent_config": {"agent_name": spec["name"], "agent_type": "other", "agent_welcome_message": spec["welcome"][main],
                             "tasks": [{"task_type": "conversation", "toolchain": {"execution": "parallel",
                                        "pipelines": [["transcriber", "llm", "synthesizer"]]}, "task_config": task, "tools_config": cfg}]},
            "agent_prompts": {"task_1": {"system_prompt": prompts[main]}}}

def diff(want, got, path=""):
    """Everything we sent must come back; extra defaults from Bolna are fine."""
    if isinstance(want, dict):
        if not isinstance(got, dict): return [path]
        return [p for k, v in want.items() for p in diff(v, got.get(k), f"{path}.{k}")]
    if isinstance(want, list):
        if not isinstance(got, list) or len(want) != len(got): return [path]
        return [p for i, v in enumerate(want) for p in diff(v, got[i], f"{path}[{i}]")]
    return [] if want == got or (path.endswith(".param") and str(want) == str(got)) else [path]

def verify(aid, body):
    got = bolna("GET", f"/v2/agent/{aid}")
    bad = diff(body["agent_config"]["tasks"][0], (got.get("tasks") or [{}])[0], "task")
    if got.get("agent_prompts", {}).get("task_1", {}).get("system_prompt", "").strip() != body["agent_prompts"]["task_1"]["system_prompt"]:
        bad.append("main prompt")
    return bad

def set_env(k, v):
    p = Path(".env"); t = p.read_text() if p.exists() else ""
    t = re.sub(rf"(?m)^{k}=.*$", f"{k}={v}", t) if re.search(rf"(?m)^{k}=", t) else t.rstrip("\n") + f"\n{k}={v}\n"
    p.write_text(t.lstrip("\n"))

def main():
    load_env()
    arg = sys.argv[1:] or [""]
    if arg[0] == "--check":
        build(strict=False); return print("Local checks passed")
    aid = os.environ.get("BOLNA_AGENT_ID", "")
    if arg[0] == "--show":
        if not aid: sys.exit("BOLNA_AGENT_ID is empty in .env. Create the agent first.")
        return print(json.dumps(redact(bolna("GET", f"/v2/agent/{aid}")), indent=1, ensure_ascii=False))
    if arg[0] == "--widget-key":
        r = bolna("POST", "/web-call/public-keys", {"name": "call-page", "allowed_domains": [arg[1], "localhost"],
            "allowed_variables": arg[2].split(",") if len(arg) > 2 else [], "per_ip_minute_limit": 10, "per_ip_day_limit": 100, "max_call_seconds": 600})
        return print("public key (safe in the page):", r["key"])
    body = build()
    if aid:
        bolna("PUT", f"/v2/agent/{aid}", body); print("updated", aid)
    else:
        aid = bolna("POST", "/v2/agent", body)["agent_id"]; set_env("BOLNA_AGENT_ID", aid); print("created", aid)
    bad = verify(aid, body)
    if bad:
        sys.exit("Saved, but these fields did not come back as sent:\n- " + "\n- ".join(bad[:20]))
    print("Read back: every field matches")

if __name__ == "__main__":
    main()
