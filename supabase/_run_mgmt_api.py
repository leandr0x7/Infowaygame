"""Apply all 7 seed blocks via Supabase Management API (fallback when MCP bridge unavailable)."""
import json
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

BASE = Path(__file__).resolve().parent
PROJECT = "erwpykvdhqckdmtfjizw"
SOURCES = [
    "_mcp_call_trilha1_ipd.json",
    "_mcp_call_trilha2_windows.json",
    "_mcp_call_trilha3_seguranca.json",
    "_mcp_call_trilha4_word.json",
    "_mcp_call_trilha5_excel.json",
    "_mcp_call_trilha6_ppt.json",
    "_mcp_call_trilha7_workspace.json",
]
VERIFY = """
SELECT
  (SELECT count(*) FROM trilhas WHERE ativo=true) AS trilhas,
  (SELECT count(*) FROM modulos) AS modulos,
  (SELECT count(*) FROM licoes) AS licoes,
  (SELECT count(*) FROM quizzes) AS quizzes,
  (SELECT count(*) FROM questoes) AS questoes,
  (SELECT count(*) FROM alternativas) AS alternativas;
""".strip()


def get_token() -> str:
    for key in ("SUPABASE_ACCESS_TOKEN", "SUPABASE_PAT", "SUPABASE_TOKEN"):
        val = __import__("os").environ.get(key)
        if val:
            return val.strip()
    # Try supabase CLI stored token (best-effort)
    try:
        out = subprocess.run(
            ["supabase", "projects", "list", "--output", "json"],
            capture_output=True,
            text=True,
            timeout=15,
            check=False,
        )
        if out.returncode == 0 and out.stdout.strip():
            return ""  # CLI works but no token exposed; caller must use MCP
    except Exception:
        pass
    return ""


def exec_sql(token: str, query: str) -> dict:
    url = f"https://api.supabase.com/v1/projects/{PROJECT}/database/query"
    body = json.dumps({"query": query}).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> None:
    token = get_token()
    if not token:
        print("NO_TOKEN", file=sys.stderr)
        sys.exit(2)
    results = []
    for i, src in enumerate(SOURCES, 1):
        payload = json.loads((BASE / src).read_text(encoding="utf-8"))
        name = src.replace("_mcp_call_", "").replace(".json", "")
        try:
            exec_sql(token, payload["query"])
            results.append({"block": i, "name": name, "status": "success"})
            print(f"block{i} ({name}): success")
        except urllib.error.HTTPError as e:
            err = e.read().decode("utf-8", errors="replace")
            results.append({"block": i, "name": name, "status": "error", "error": err[:500]})
            print(f"block{i} ({name}): error HTTP {e.code}")
            print(err[:500])
    try:
        counts = exec_sql(token, VERIFY)
        print("VERIFY", json.dumps(counts))
    except Exception as e:
        print("VERIFY_ERROR", e)
    (BASE / "_apply_results.json").write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
