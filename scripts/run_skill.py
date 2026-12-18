#!/usr/bin/env python3
"""Python runner and input validator for llm-memory-episodic-semantic."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "186",
  "slug": "llm-memory-episodic-semantic",
  "title": "Long-Term Episodic and Semantic Memory Architecture for Agents",
  "description": "Designs persistent long-term memory for AI agents separating working memory, semantic user/domain facts, and episodic interaction history with conflict resolution, decay, and privacy controls.",
  "category": "AI, LLM & Agent Engineering",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Memory Scope",
      "detail": "User-level, organization-level, or agent-role-level isolation boundaries."
    },
    {
      "field": "Allowed Memory Categories",
      "detail": "Whitelisted fact types (preferences, environment, past resolutions) and forbidden types (secrets, payment data)."
    },
    {
      "field": "Retention & TTL Policy",
      "detail": "Expiration windows for episodic events vs. durable semantic facts."
    },
    {
      "field": "Storage Backend",
      "detail": "Relational/document store for structured facts plus vector/hybrid index for episodic recall."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Define Memory Schema and Isolation Keys",
      "actions": [
        "Model semantic memories as structured records (`memory_id`, `tenant_id`, `user_id`, `category`, `fact`, `confidence`, `updated_at`, `source_session_id`).",
        "Enforce mandatory `tenant_id` and `user_id` scoping on every read and write query."
      ]
    },
    {
      "stepTitle": "Build an Asynchronous Memory Extractor",
      "actions": [
        "Run a background extraction step on completed turns to identify durable facts or notable episode outcomes.",
        "Filter out PII, credentials, and one-off transient requests before persisting."
      ]
    },
    {
      "stepTitle": "Implement Consolidation and Conflict Resolution",
      "actions": [
        "Before inserting a new semantic memory, retrieve top similar existing memories for that user.",
        "Classify the relationship as `ADD` (new), `UPDATE` (supersedes old fact), `NOOP` (duplicate), or `DELETE` (user retracted)."
      ]
    },
    {
      "stepTitle": "Design Selective Memory Retrieval",
      "actions": [
        "At session start or turn start, inject high-priority semantic preferences deterministically and query episodic memory only when relevant to the current topic.",
        "Cap injected memories (for example, <= 10 items) and include timestamps so the agent weights recent facts properly."
      ]
    },
    {
      "stepTitle": "Expose Transparency and Deletion Controls",
      "actions": [
        "Provide APIs/UI for users to inspect, correct, and delete stored memories.",
        "Cascade deletions across both the primary database and vector index."
      ]
    }
  ],
  "rules": [
    "Recency-Relevance Scoring: `rank_score = alpha * semantic_similarity + (1 - alpha) * exp(-lambda * age_days)` to prevent stale episodes from overriding current preferences.",
    "Write-Gate Rule: Only persist memories that pass a durability check ('Will this still be true and useful next month?').",
    "Zero-Secret Rule: Run regex/secret scanning before memory persistence so API keys or passwords are never stored in long-term memory."
  ],
  "pitfalls": [
    "Dumping every past chat message into a vector DB and calling it 'memory', which retrieves noisy, outdated contradictions.",
    "Never updating or superseding old facts, causing the agent to remember both 'prefers Python' and 'switched to Go'.",
    "Blocking the user's real-time response while running heavy memory extraction and deduplication."
  ],
  "checklist": [
    "Semantic and episodic memory schemas with strict tenant/user isolation keys.",
    "Async memory extractor with PII/secret redaction filter.",
    "ADD/UPDATE/NOOP/DELETE consolidation pipeline.",
    "User memory inspection and cascade-deletion endpoints."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def export_markdown_report(payload: Dict[str, Any], out_path: Path) -> None:
    """Write a complete Markdown audit and checklist report to disk."""
    validation = validate_payload(payload)
    sections = [
        render_runbook(payload),
        "",
        "## Readiness Assessment",
        f"- Ready: {validation['ready']}",
        f"- Readiness Score: {validation['readinessPercent']}%",
        f"- Missing Fields: {', '.join(validation['missingFields']) or 'None'}",
        "",
        "## Key Rules & Guardrails",
    ]
    for rule in SKILL_SPEC["rules"]:
        sections.append(f"- {rule}")
    sections.append("")
    sections.append("## Common Pitfalls")
    for pitfall in SKILL_SPEC["pitfalls"]:
        sections.append(f"- {pitfall}")
    out_path.write_text("\n".join(sections) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
