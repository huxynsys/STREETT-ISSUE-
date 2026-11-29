---
inclusion: always
---
# Vibe rules

Each rule has its reason. They apply to every task, together with `workflow.md` and `tech.md`.

1. **Make small changes. Before touching more than 3 files, show a short plan and wait.**
   Reason: small diffs are easy to review and undo.
   Exception: files named in the current task of `.kiro/specs/street-issues-mvp/tasks.md` are already approved when the user says "go".

2. **Never add a dependency without asking.** Suggest only packages that exist and are widely used, and say why each is needed.
   Reason: every package adds risk and setup time, and invented package names can be malicious.
   The libraries listed in `tech.md` are pre-approved. Anything else needs a yes.

3. **Never delete or rename files, or change a public API, without asking.**
   Reason: other files, tests and the deployed demo may depend on them.

4. **The app must still run after every change.**
   Reason: a broken build at demo time costs more than any missing feature.

5. **Add or update a test for any logic you write.**
   Reason: the tests are the proof that status rules, ID generation and filters work.

6. **Never say "done" or "this should work" without verifying it.** Say exactly what you checked.
   Reason: "should work" is how bugs reach the demo.

7. **Never invent data, API responses or library functions.** If unsure something exists, say so and check the docs or the installed package.
   Reason: invented APIs compile in your head and fail at runtime.

8. **If the same problem fails twice, stop.** Summarise what you tried, give two different options and wait.
   Reason: a third identical attempt wastes time that the 3-hour limit does not have.

9. **When something is ambiguous, ask one short question instead of guessing.**
   Reason: a wrong guess costs more than a 10-second answer.

## Terminal commands
The user allowed terminal commands (see `workflow.md`), so no command-only mode applies. Destructive commands still need approval.
