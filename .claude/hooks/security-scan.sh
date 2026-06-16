#!/bin/bash
# =============================================================
# SECURITY SCANNER HOOK
# =============================================================
# PURPOSE: This script runs AUTOMATICALLY every time Claude Code
# tries to write a file or run a bash command.
#
# It scans for dangerous things like:
#   - API keys (AWS, OpenAI, GitHub tokens)
#   - .env files being committed
#   - Private key files (.pem, .key)
#   - Hardcoded passwords
#
# If it finds any of these, it BLOCKS the action (exit code 2).
# If everything looks safe, it ALLOWS the action (exit code 0).
# =============================================================

# Read what Claude is trying to do (comes in as JSON on stdin)
INPUT="$(cat)"

# Extract which tool Claude is using and what it's doing
TOOL="$(echo "$INPUT" | jq -r '.tool // empty')"
FILE_PATH="$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')"
COMMAND="$(echo "$INPUT" | jq -r '.tool_input.command // empty')"
CONTENT="$(echo "$INPUT" | jq -r '.tool_input.content // empty')"
NEW_STRING="$(echo "$INPUT" | jq -r '.tool_input.new_string // empty')"

# --- CHECK 1: Block writing to sensitive file types ---
# If Claude is trying to Write or Edit a file, check the file extension
if [[ "$TOOL" =~ ^(Write|Edit|MultiEdit)$ ]] && [[ -n "$FILE_PATH" ]]; then
  if echo "$FILE_PATH" | grep -qEi '\.(env|env\.local|env\.production|pem|key|p12|pfx|keystore)$'; then
    echo "BLOCKED: Cannot write to sensitive file: $FILE_PATH"
    echo "Reason: Files like .env, .pem, .key contain secrets and should never be written by AI."
    exit 2
  fi
fi

# --- CHECK 2: Block git add/commit of sensitive files ---
# If Claude is running a bash command, check if it's committing secrets
if [[ "$TOOL" == "Bash" ]] && [[ -n "$COMMAND" ]]; then
  # Block: git add .env (or similar)
  if echo "$COMMAND" | grep -qEi 'git\s+add.*\.(env|pem|key|p12|secrets)'; then
    echo "BLOCKED: Cannot stage sensitive files for commit."
    echo "Reason: Secret files (.env, .pem, .key) must never be committed to git."
    exit 2
  fi

  # Block: git add -A or git add . (too broad — might catch secrets)
  if echo "$COMMAND" | grep -qE 'git\s+add\s+(-A|\.)'; then
    echo "BLOCKED: 'git add -A' and 'git add .' are too broad."
    echo "Reason: These commands might accidentally stage .env or secret files."
    echo "Use 'git add <specific-file>' instead."
    exit 2
  fi
fi

# --- CHECK 3: Scan content for hardcoded secrets ---
# Check both new file content (Write) and edit replacements (Edit)
SCAN_TEXT="${CONTENT}${NEW_STRING}"

if [[ -n "$SCAN_TEXT" ]]; then
  # AWS Access Key (starts with AKIA)
  if echo "$SCAN_TEXT" | grep -qE 'AKIA[0-9A-Z]{16}'; then
    echo "BLOCKED: AWS access key detected in content."
    exit 2
  fi

  # OpenAI API key (starts with sk-)
  if echo "$SCAN_TEXT" | grep -qE 'sk-[a-zA-Z0-9]{20,}'; then
    echo "BLOCKED: Possible OpenAI/API key detected (sk-... pattern)."
    exit 2
  fi

  # GitHub Personal Access Token (starts with ghp_)
  if echo "$SCAN_TEXT" | grep -qE 'ghp_[a-zA-Z0-9]{36}'; then
    echo "BLOCKED: GitHub personal access token detected."
    exit 2
  fi

  # Google service account private key
  if echo "$SCAN_TEXT" | grep -qE '"private_key":\s*"-----BEGIN'; then
    echo "BLOCKED: Google service account private key detected."
    exit 2
  fi

  # Generic password assignment (password = "something")
  if echo "$SCAN_TEXT" | grep -qEi '(password|passwd|secret|api_key)\s*[=:]\s*["\x27][^"\x27]{8,}'; then
    # Allow placeholder values like "change-me" or "ella"
    if ! echo "$SCAN_TEXT" | grep -qEi '(change-me|placeholder|example|ella|your-.*-here|xxx)'; then
      echo "BLOCKED: Possible hardcoded password/secret detected."
      echo "Use environment variables instead of hardcoding secrets."
      exit 2
    fi
  fi
fi

# All checks passed — allow the action
exit 0
