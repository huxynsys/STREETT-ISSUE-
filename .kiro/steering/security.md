---
inclusion: always
---
# Security rules

## Secrets
- Never hard-code API keys, passwords or tokens. Read them from environment variables.
  Reason: anything committed to a public GitHub repo (a hand-in requirement) is public for good.
- Never print secrets in logs, console output or error messages.
- `.env.local` is never committed. Only `.env.example` with dummy values is.
- Never use the Supabase `service_role` key in this app. Only the public anon key is allowed in browser code.
  Reason: the service_role key bypasses all database rules.

## Know what is public
- Every `VITE_` variable is bundled into the browser code and visible to anyone.
  So `VITE_ADMIN_PASSCODE` is only a UI gate, not real protection. Real protection is Supabase Auth plus Row Level Security (a planned next step).
- Never put a real secret in a `VITE_` variable.

## Input and database
- Validate all user input at the boundary: required fields, text length, category and status from the allowed lists, latitude and longitude ranges, file type (JPEG, PNG, WebP) and size (5 MB).
- Use the Supabase client methods (`.from().select().eq()`), which are parameterised. Never build SQL by joining strings.
- Render user text as plain text. Never use `dangerouslySetInnerHTML` on user content.
  Reason: titles and comments come from strangers.
- Never disable Row Level Security.

## Never without telling the user first
- Disabling or weakening authentication, Row Level Security, CORS or storage limits "just for testing".
- Widening a database policy or making a storage bucket writable beyond what `design.md` in the spec says.
If one of these is needed, say what, why and how to undo it, and wait for approval.

## Review
- Before each deploy, check that no secret is in git: `git log -p` search for the key names and `git status` for `.env*` files.
