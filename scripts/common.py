"""Shared helpers: Bolna key lookup, HTTP, .env loading, redaction. Never prints a secret."""
import json, os, re, sys, urllib.error, urllib.request
from pathlib import Path

API = os.environ.get("BOLNA_API_BASE", "https://api.bolna.ai").rstrip("/")
SECRET_KEYS = re.compile(r"api_token|authorization|api[_-]?key|secret|password|call_transfer_number", re.I)
SECRET_TEXT = [
    (re.compile(r"\bBearer\s+(?!\$\{|PASTE|REDACTED|<)[A-Za-z0-9._\-]{6,}"), "Bearer REDACTED"),
    (re.compile(r"\b(?:bn|sk|sa)-[A-Za-z0-9_\-]{12,}"), "REDACTED_KEY"),
    (re.compile(r"\bmesa-[a-z0-9]+-[A-Za-z0-9]{8,}"), "REDACTED_SANDBOX_KEY"),
]

def load_env(path=".env"):
    """Load KEY=value lines into os.environ without overriding what is already set."""
    p = Path(path)
    if p.exists():
        for line in p.read_text().splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                v = v.strip().strip("'\"")
                if v:
                    os.environ.setdefault(k.strip(), v)

def redact_text(s):
    for rx, sub in SECRET_TEXT:
        s = rx.sub(sub, s)
    for name in ("SANDBOX_TOKEN", "BOLNA_API_KEY", "TRANSFER_NUMBER"):
        v = os.environ.get(name, "")
        if len(v) >= 6:
            s = s.replace(v, f"REDACTED_{name}")
    return s

def redact(o):
    if isinstance(o, dict):
        return {k: ("REDACTED" if SECRET_KEYS.search(k) and isinstance(v, str) and v else redact(v)) for k, v in o.items()}
    if isinstance(o, list):
        return [redact(x) for x in o]
    return redact_text(o) if isinstance(o, str) else o

def bolna_key():
    """BOLNA_API_KEY (env or .env), then the Bolna MCP entry in the Claude config files."""
    if os.environ.get("BOLNA_API_KEY"):
        return os.environ["BOLNA_API_KEY"].removeprefix("Bearer ").strip()
    home = Path.home()
    cfg = os.environ.get("CLAUDE_CONFIG_DIR")
    for p in [home / ".mrs4-mcp.json", *( [Path(cfg) / ".claude.json"] if cfg else []), home / "ws/.claude.json", home / ".claude.json"]:
        try:
            h = json.loads(p.read_text())["mcpServers"]["bolna"]["headers"]["Authorization"]
        except (OSError, KeyError, TypeError, ValueError):
            continue
        if h:
            print(f"Bolna key: found in {p}", file=sys.stderr)
            return h.removeprefix("Bearer ").strip()
    sys.exit("No Bolna key. Put BOLNA_API_KEY=... in .env (the user does this, not Claude).")

def http(method, url, body=None, headers=None, timeout=30):
    data = json.dumps(body).encode() if body is not None else None
    h = {"Content-Type": "application/json", "User-Agent": "mrs-voice-agent/1.0", **(headers or {})}
    req = urllib.request.Request(url, data=data, headers=h, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            code, raw = r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        code, raw = e.code, e.read().decode()
    except (urllib.error.URLError, TimeoutError) as e:
        return 0, {"error": str(e)}
    try:
        return code, json.loads(raw) if raw else {}
    except ValueError:
        return code, {"raw": raw[:500]}

_KEY = None
def bolna(method, path, body=None, ok=(200, 201, 202)):
    global _KEY
    _KEY = _KEY or bolna_key()
    code, out = http(method, API + path, body, {"Authorization": f"Bearer {_KEY}"}, 60)
    if code not in ok:
        sys.exit(f"Bolna {method} {path}: {code} {redact_text(json.dumps(out, ensure_ascii=False))[:900]}")
    return out
