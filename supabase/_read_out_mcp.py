"""Load MCP args for block N and write to stdout as JSON (UTF-8 bytes)."""
import json
import sys
from pathlib import Path

def main() -> None:
    n = int(sys.argv[1])
    path = Path(__file__).with_name(f"_out_mcp_{n}.json")
    sys.stdout.buffer.write(path.read_bytes())

if __name__ == "__main__":
    main()
