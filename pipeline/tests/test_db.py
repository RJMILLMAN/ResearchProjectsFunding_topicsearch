import os

import pytest

from rpf import db

POOLED = "postgresql://u:secret@ep-x-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require"
DIRECT = "postgresql://u:secret@ep-x.eu-central-1.aws.neon.tech/neondb?sslmode=require"


@pytest.fixture(autouse=True)
def isolated_env(monkeypatch, tmp_path):
    """Aucun fichier .env réel ni variable héritée."""
    monkeypatch.delenv(db.POOLED_VAR, raising=False)
    monkeypatch.delenv(db.DIRECT_VAR, raising=False)
    monkeypatch.setattr(db, "REPO_ROOT", tmp_path)
    return tmp_path


def test_redact_hides_credentials():
    out = db.redact(f'connection to "{DIRECT}" failed')
    assert "secret" not in out
    assert "postgresql://***" in out


def test_pipeline_prefers_direct(monkeypatch):
    monkeypatch.setenv(db.POOLED_VAR, POOLED)
    monkeypatch.setenv(db.DIRECT_VAR, DIRECT)
    assert db.database_url() == DIRECT
    assert db.database_url(pooled=True) == POOLED


def test_direct_falls_back_to_pooled_var(monkeypatch):
    monkeypatch.setenv(db.POOLED_VAR, POOLED)
    assert db.database_url() == POOLED


def test_missing_url_message_has_no_secret():
    with pytest.raises(RuntimeError, match="neon env pull") as exc:
        db.database_url()
    assert "postgresql://" not in str(exc.value)


def test_env_local_is_read_without_overriding(monkeypatch, isolated_env):
    (isolated_env / ".env.local").write_text(f'# Neon\n{db.DIRECT_VAR}="{DIRECT}"\n')
    (isolated_env / ".env").write_text(f"{db.POOLED_VAR}={POOLED}\n")
    monkeypatch.setenv(db.POOLED_VAR, "postgresql://deja-defini")
    db.load_env_files()
    assert os.environ[db.DIRECT_VAR] == DIRECT
    assert os.environ[db.POOLED_VAR] == "postgresql://deja-defini"
