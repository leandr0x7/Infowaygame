#!/usr/bin/env python3
"""Push seed_atividades_apostila.sql to Supabase via REST (service role)."""
from __future__ import annotations

import os
import re
import sys
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parents[1]


def load_env() -> tuple[str, str]:
    env_path = ROOT / ".env.local"
    if not env_path.exists():
        raise SystemExit(".env.local não encontrado")
    vals: dict[str, str] = {}
    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        vals[k.strip()] = v.strip().strip('"').strip("'")
    url = vals.get("NEXT_PUBLIC_SUPABASE_URL") or vals.get("SUPABASE_URL")
    key = vals.get("SUPABASE_SERVICE_ROLE_KEY") or vals.get("SUPABASE_SECRET_KEY")
    if not url or not key:
        raise SystemExit("NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY necessários")
    return url, key


def main() -> int:
    seed = ROOT / "supabase" / "seed_atividades_apostila.sql"
    lines = [
        l
        for l in seed.read_text(encoding="utf-8").splitlines()
        if l.strip() and not l.strip().startswith("--")
    ]
    sql = (
        "DELETE FROM atividade_respostas;\n"
        "DELETE FROM atividade_questoes;\n"
        "DELETE FROM atividades;\n"
        + "\n".join(lines)
    )

    url, key = load_env()
    rpc_url = f"{url.rstrip('/')}/rest/v1/rpc/exec_sql"
    # Fallback: use pg meta if exec_sql missing — use SQL via PostgREST not available.
    # Use Supabase Management API via /database/query if available in newer CLI only.
    # Simplest: POST to SQL editor endpoint doesn't exist. Use psycopg2 if DATABASE_URL set.

    db_url = os.environ.get("DATABASE_URL") or os.environ.get("SUPABASE_DB_URL")
    if db_url:
        try:
            import psycopg2
        except ImportError:
            print("Instale psycopg2: pip install psycopg2-binary", file=sys.stderr)
            return 1
        conn = psycopg2.connect(db_url)
        conn.autocommit = True
        with conn.cursor() as cur:
            cur.execute(sql)
        conn.close()
        print("Seed aplicado via DATABASE_URL")
        return 0

    # Try Supabase SQL HTTP API (project-specific, may not work)
    print(
        "Defina DATABASE_URL no .env.local (connection string do Supabase) "
        "ou rode o SQL manualmente no dashboard.",
        file=sys.stderr,
    )
    print(f"Arquivo: {seed}")
    print(f"Statements: {len(re.findall(';', sql))}")
    return 1


if __name__ == "__main__":
    sys.exit(main())
