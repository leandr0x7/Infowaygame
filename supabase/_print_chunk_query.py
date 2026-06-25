"""Load chunk SQL from _mcp_payloads and print query for MCP (exact bytes)."""
import json
import sys
from pathlib import Path

def main() -> None:
    name = sys.argv[1]
    if not name.endswith(".json"):
        name = name.replace(".sql", "") + ".json"
    path = Path(__file__).resolve().parent / "_mcp_payloads" / name
    data = json.loads(path.read_text(encoding="utf-8"))
    sys.stdout.buffer.write(data["query"].encode("utf-8"))

if __name__ == "__main__":
    main()
