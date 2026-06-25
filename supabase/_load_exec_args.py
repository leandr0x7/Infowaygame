import json
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("usage: _load_exec_args.py <1-7>")
    n = int(sys.argv[1])
    path = BASE / f"_exec_block{n}_args.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    sys.stdout.buffer.write(json.dumps(data, ensure_ascii=False).encode("utf-8"))


if __name__ == "__main__":
    main()
