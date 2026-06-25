"""Apply all remaining chunk payloads via Supabase Management API."""
from _apply_remaining_chunks import REMAINING, exec_sql, token, VERIFY  # type: ignore
import json
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
CHUNKS = BASE / "_chunks_all"

# Skip chunks already applied in this session
DONE = {
    "b2_c1.sql", "b2_c2.sql", "b2_c3.sql", "b2_c4.sql", "b2_c5.sql",
    "b2_c6.sql", "b2_c7.sql", "b2_c8.sql",
}


def main() -> int:
    tok = token()
    if not tok:
        print("NO_TOKEN")
        return 2
    todo = [n for n in REMAINING if n not in DONE]
    results = []
    for name in todo:
        sql = (CHUNKS / name).read_text(encoding="utf-8")
        exec_sql(tok, sql)
        results.append(name)
        print("ok", name)
    counts = exec_sql(tok, VERIFY)
    print("VERIFY", json.dumps(counts))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
