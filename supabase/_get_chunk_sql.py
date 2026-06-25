"""Print SQL chunk content for MCP execute_sql (usage: python _get_chunk_sql.py b1_c2.sql)."""
import sys
from pathlib import Path

def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python _get_chunk_sql.py <filename under _chunks_all>")
    path = Path(__file__).resolve().parent / "_chunks_all" / sys.argv[1]
    sys.stdout.buffer.write(path.read_bytes())

if __name__ == "__main__":
    main()
