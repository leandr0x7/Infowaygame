"""Apply seed blocks by printing MCP args paths for agent-side execute_sql calls."""
import json
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent

def load_block(n: int) -> dict[str, str]:
    return json.loads((BASE / f"_out_mcp_{n}.json").read_bytes().decode("utf-8"))

def main() -> None:
    n = int(sys.argv[1])
    data = load_block(n)
    print(json.dumps({"block": n, "project_id": data["project_id"], "query_len": len(data["query"])}))

if __name__ == "__main__":
    main()
