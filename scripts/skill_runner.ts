import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
