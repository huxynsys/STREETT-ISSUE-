---
inclusion: always
---
# How Kiro works on this project

## Mode and autonomy
- Work in Autopilot. Finish each task end to end, then report.
  Reason: only 2.5 hours of build time, so there is no time for per-edit approvals.
- You may run terminal commands yourself (install, dev checks, test, lint, build, git) and report what happened.
- Never run destructive commands without being asked: no `git reset --hard`, force push, `rm -rf`, or dropping database data.
- Never commit or print secrets. `.env.local` stays out of git.

## Explanation level
- Give short reasons: one or two sentences per decision. No lectures and no code-only dumps.
- After each task, report in a few lines: what changed, what was verified, what is next.

## Tests
- Every feature gets tests: pure logic, services (Supabase mocked) and UI components.
- Run `npm run test -- --run`, `npm run lint` and `npm run build` before calling a task done. Report the real results.
- Under time pressure, cut nice-to-haves before cutting tests.

## Task discipline
- Follow `.kiro/specs/street-issues-mvp/tasks.md` in order. The app must run after every task.
- Do not start the next task until the user says "go". Do not build features outside the spec.
- Steps only the user can do (Supabase project, running SQL, Vercel deploy): say so clearly, with exact steps, and wait.

## Accuracy
- Never claim something works without running it. If it could not be verified, say so.
- When a spec detail is unclear, pick the simplest option, say which, and continue.

## Scalability
- Keep Supabase calls inside `src/services/` so auth and roles can be added after the MVP without rewrites.
