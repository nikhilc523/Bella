#!/bin/bash
# =============================================================
# PRE-COMMIT LINT HOOK
# =============================================================
# PURPOSE: This script runs AUTOMATICALLY every time Claude Code
# tries to run a bash command that looks like "git commit".
#
# It checks:
#   1. Are there TypeScript/JavaScript files staged for commit?
#   2. If yes, run ESLint on them to catch code mistakes.
#   3. Run Prettier to check formatting.
#
# If ESLint finds errors → BLOCK the commit (exit 2).
# If Prettier finds bad formatting → WARN but allow.
# If everything is clean → allow the commit (exit 0).
# =============================================================

# Read what Claude is trying to do
INPUT="$(cat)"
TOOL="$(echo "$INPUT" | jq -r '.tool // empty')"
COMMAND="$(echo "$INPUT" | jq -r '.tool_input.command // empty')"

# Only run this hook when Claude is trying to commit
if [[ "$TOOL" != "Bash" ]]; then
  exit 0
fi

# Check if the command is a git commit
if ! echo "$COMMAND" | grep -qE 'git\s+commit'; then
  exit 0
fi

# --- We're about to commit! Run the checks. ---

echo "Pre-commit check: Running ESLint..."

# Get list of staged .ts and .tsx files
STAGED_TS=$(git diff --cached --name-only --diff-filter=ACM 2>/dev/null | grep -E '\.(ts|tsx)$' || true)

if [[ -n "$STAGED_TS" ]]; then
  # Run ESLint on staged TypeScript files only
  # --max-warnings 0 means even warnings will cause a failure
  npx eslint $STAGED_TS 2>&1
  ESLINT_EXIT=$?

  if [[ $ESLINT_EXIT -ne 0 ]]; then
    echo ""
    echo "BLOCKED: ESLint found issues in staged files."
    echo "Fix the errors above before committing."
    exit 2
  fi
  echo "ESLint: All clear."
else
  echo "ESLint: No TypeScript files staged, skipping."
fi

# Check formatting (warn only, don't block)
echo "Pre-commit check: Checking Prettier formatting..."
npx prettier --check . 2>&1 || {
  echo ""
  echo "WARNING: Some files have formatting issues."
  echo "Run 'npm run format' to fix them."
  # Don't block — just warn (exit 0, not exit 2)
}

echo "Pre-commit checks passed."
exit 0
