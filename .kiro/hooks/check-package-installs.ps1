# PreToolUse hook: asks the user to confirm package installs and package runners.
# Input: JSON on stdin with tool_input.command. Output: an "ask" decision, or nothing to allow.
$raw = [Console]::In.ReadToEnd()
if (-not $raw) { exit 0 }
try { $j = $raw | ConvertFrom-Json } catch { exit 0 }
$c = [string]$j.tool_input.command

$install = '\b(npm|pnpm|yarn|pip|pip3|uv|poetry)\b.*\b(install|i|add|create|dlx)\b\s+\S'
$runner  = '\bnpx\b\s+(?!--no-install)\S'

if ($c -match $install -or $c -match $runner) {
  $reason = 'Package install or run detected. Before approving, confirm each package exists and is widely used (for example npm view <name>), and that it is listed in tech.md or approved by you.'
  @{ hookSpecificOutput = @{ permissionDecision = 'ask'; permissionDecisionReason = $reason } } | ConvertTo-Json -Compress -Depth 5
}
exit 0
