# Start Journey of Mimo Tuktuki Khadok

1. Open your existing Decodify_Starter repository in VS Code. Make sure this is the repository with your current working game, not a new empty project.
2. Extract this ZIP at the repository root (alongside package.json, src, etc.). Do not put it in public/. The archive adds KHADOK_START_HERE.md, docs/khadok/ and .khadok-references/. If an existing file would be replaced, compare it first and keep your changes. No root AGENTS.md or root .gitignore is overwritten.
3. Add `/.khadok-references/` to your existing root `.gitignore` without deleting existing rules. The bundled folder also includes its own ignore file. Run `git check-ignore -v -- .khadok-references/originals/characters/mimo_collage.webp` and `git ls-files -- .khadok-references/`. The first should show an ignore rule; the second should be empty. Do not commit raw references. If already tracked, stop and address it before publishing.
4. Run `git status` and protect existing work. Open Codex at the root and paste `docs/khadok/START_CODEX_PROMPT.md` in full, or ask Codex to read and execute it. It audits the actual project, then implements foundation and Level 1 only when the baseline gates pass. It must report blockers rather than silently rewrite your game.
5. Review the first playable slice before proceeding through the remaining prompts. No push or deployment is authorized.

The private references are included for local artistic use only. Do not share this entire archive publicly. Get consent before publishing recognizable likenesses and use fictionalized scenery. The package contains source references and specifications, not finished sprites, game code or final scene art.
