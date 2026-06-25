import json
import sys
from pathlib import Path

idx = int(sys.argv[1])
path = Path(__file__).with_name(f"_mcp_exec_{idx}.json")
data = json.loads(path.read_text(encoding="utf-8"))
sys.stdout.buffer.write(json.dumps(data, ensure_ascii=False).encode("utf-8"))
