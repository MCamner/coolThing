# coolThing — agent instructions

Retro browser experiments (`docs/`, GitHub Pages) and a local FastAPI backend
(`backend/app.py`, port 8001) for music tools and PromptImage.

## Skills

Repo skills live in `skills/<name>/SKILL.md`. [SKILLS.md](SKILLS.md) is the
index with ownership and when/when-not-to-use boundaries.

Both agents discover the same files through symlinks:

- Claude Code: `.claude/skills -> ../skills`
- Codex: `.agents/skills -> ../skills`

Edit skills only under `skills/`. Add new skills to the index in `SKILLS.md`.

## Local run

```bash
cd backend && .venv/bin/uvicorn app:app --port 8001
cd docs && python3 -m http.server 3000 --bind 127.0.0.1
```

## Tests and checks

Run from the repo root. The backend tests need FastAPI, so use the backend
venv; system `python3` fails at import.

```bash
backend/.venv/bin/python -m unittest discover -s tests
node --test tests/test_mega_tuner_pitch.js
./tools/typecheck.sh
./tools/smoke-prompt-image.sh
./tools/check-docs.sh
bash -n tools/*.sh release.sh
```

These are the steps CI runs (`.github/workflows/ci.yml`).
