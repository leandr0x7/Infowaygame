"""Apply one chunk via MCP payload file - prints chunk name for agent."""
import json
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
PAYLOADS = BASE / "_mcp_payloads"
OUT = BASE / "_current_chunk.json"

def main() -> None:
    name = sys.argv[1]
    if not name.endswith(".json"):
        name = name.replace(".sql", "") + ".json"
    src = PAYLOADS / name
    data = json.loads(src.read_text(encoding="utf-8"))
    OUT.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    print(data.get("chunk", name), len(data["query"]))

if __name__ == "__main__":
    main()
