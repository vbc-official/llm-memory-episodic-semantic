#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="186"
SKILL_SLUG="llm-memory-episodic-semantic"
REPO_URL="https://github.com/vbc-official/llm-memory-episodic-semantic.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Memory Scope" "User-level, organization-level, or agent-role-level isolation boundaries."
  printf '  - %s: %s\n' "Allowed Memory Categories" "Whitelisted fact types (preferences, environment, past resolutions) and forbidden types (secrets, payment data)."
  printf '  - %s: %s\n' "Retention & TTL Policy" "Expiration windows for episodic events vs. durable semantic facts."
  printf '  - %s: %s\n' "Storage Backend" "Relational/document store for structured facts plus vector/hybrid index for episodic recall."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Semantic and episodic memory schemas with strict tenant/user isolation keys."
  printf '%s\n' "2. [ ] Async memory extractor with PII/secret redaction filter."
  printf '%s\n' "3. [ ] ADD/UPDATE/NOOP/DELETE consolidation pipeline."
  printf '%s\n' "4. [ ] User memory inspection and cascade-deletion endpoints."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
