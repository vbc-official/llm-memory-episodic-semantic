#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
