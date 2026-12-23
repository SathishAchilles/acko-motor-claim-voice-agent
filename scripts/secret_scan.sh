#!/bin/bash
# Run before every push. Checks tracked files, staged changes and all history for keys, using patterns and .env values.
set -u
[ -f .env ] && ! git check-ignore -q .env && { echo "STOP: .env is not gitignored"; exit 1; }
pat='(bn|sk|sa)-[A-Za-z0-9_-]{16,}|mesa-[a-z0-9]+-[A-Za-z0-9]{8,}|Bearer +[A-Za-z0-9._-]{16,}'
bad=0
hit() { echo "STOP: $1"; bad=1; }
git grep -qE "$pat" 2>/dev/null && { hit "key pattern in:"; git grep -lE "$pat"; }
git diff --cached | grep -qE "$pat" && hit "key pattern in staged changes"
git log --all -p 2>/dev/null | grep -qE "$pat" && hit "key pattern in git history"
if [ -f .env ]; then
  while IFS='=' read -r k v; do
    case "$k" in BOLNA_API_KEY|SANDBOX_TOKEN|TRANSFER_NUMBER) ;; *) continue;; esac
    v=$(printf '%s' "$v" | tr -d "\"'"); [ ${#v} -lt 8 ] && continue
    git grep -qF -- "$v" && hit "$k value is in a tracked file"
    git diff --cached | grep -qF -- "$v" && hit "$k value is staged"
    git log --all -p 2>/dev/null | grep -qF -- "$v" && hit "$k value is in git history"
  done < .env
fi
[ $bad = 0 ] && echo "No keys found"; exit $bad
