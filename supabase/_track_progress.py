"""Apply blocks 2-7 via MCP chunk files; prints progress file for agent."""
from __future__ import annotations

import json
from pathlib import Path

BASE = Path(__file__).resolve().parent
MANIFEST = BASE / "_chunks_manifest.json"
CHUNKS = BASE / "_chunks_all"
PROGRESS = BASE / "_apply_progress.json"


def main() -> None:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    # block 1 chunks 0-5 done
    done = list(range(6))
    remaining = [i for i in range(len(manifest)) if i not in done]
    PROGRESS.write_text(
        json.dumps({"done_indices": done, "remaining_indices": remaining, "total": len(manifest)}, indent=2),
        encoding="utf-8",
    )
    print("remaining", len(remaining))


if __name__ == "__main__":
    main()
